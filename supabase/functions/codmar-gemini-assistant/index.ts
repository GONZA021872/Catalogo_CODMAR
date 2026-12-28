import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const pageSchema = {
  type: "OBJECT",
  properties: {
    answer: { type: "STRING", description: "Breve explicación en español de lo que se preparó." },
    page: {
      type: "OBJECT",
      properties: {
        activity: { type: "STRING", description: "Actividad o giro comercial propuesto." },
        description: { type: "STRING", description: "Descripción breve para la portada." },
        about: { type: "STRING", description: "Texto institucional para la sección Quiénes somos." },
        services: { type: "ARRAY", items: { type: "STRING" }, description: "Lista de servicios propuestos, sin inventar capacidades no indicadas." },
        benefits: { type: "ARRAY", items: { type: "STRING" }, description: "Beneficios generales y prudentes para los clientes." },
        ctaTitle: { type: "STRING", description: "Título breve para invitar al contacto." },
        ctaText: { type: "STRING", description: "Texto breve de invitación a contactar." },
        coverId: { type: "STRING", enum: ["1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20"], description: "Identificador de la portada más adecuada de la galería CODMAR, expresado como texto del 1 al 20." },
        coverReason: { type: "STRING", description: "Razón breve para recomendar esta portada." },
        pageId: { type: "STRING", enum: ["inicio","nosotros","servicios","contactanos"], description: "Identificador de la página que se está editando." },
        pageTitle: { type: "STRING", description: "Título de la página activa." },
        navigation: { type: "ARRAY", items: { type: "STRING" }, description: "Etiquetas del menú global compartido." },
        sections: { type: "ARRAY", items: { type: "OBJECT", properties: { id: { type: "STRING" }, title: { type: "STRING" }, body: { type: "STRING" }, items: { type: "ARRAY", items: { type: "STRING" } } }, required: ["id","title","body","items"] }, description: "Secciones de la página activa." },
        formFields: { type: "ARRAY", items: { type: "OBJECT", properties: { name: { type: "STRING" }, label: { type: "STRING" }, type: { type: "STRING", enum: ["text","textarea","email","tel","url","number","date"] }, placeholder: { type: "STRING" }, required: { type: "BOOLEAN" } }, required: ["name","label","type","placeholder","required"] }, description: "Campos adicionales dinámicos para el formulario de la página activa." }
      },
      required: ["activity", "description", "about", "services", "benefits", "ctaTitle", "ctaText", "coverId", "coverReason"]
    }
  },
  required: ["answer", "page"]
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Método no permitido." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Se requiere una sesión iniciada en CODMAR." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
    const allowedUsersRaw = Deno.env.get("CODMAR_GEMINI_ALLOWED_USER_IDS") ?? "";

    if (!supabaseUrl || !supabaseAnonKey || !geminiApiKey) {
      return jsonResponse({ error: "La función no tiene toda su configuración segura." }, 503);
    }

    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { "Authorization": authorization, "apikey": supabaseAnonKey },
    });
    if (!authResponse.ok) return jsonResponse({ error: "La sesión no es válida o ya venció." }, 401);

    const authUser = await authResponse.json();
    const userId = authUser?.id;
    if (typeof userId !== "string") return jsonResponse({ error: "No fue posible validar la cuenta." }, 401);

    const allowedUsers = allowedUsersRaw.split(",").map((id) => id.trim()).filter(Boolean);
    if (!allowedUsers.includes(userId)) {
      return jsonResponse({
        error: "El asistente de IA aún no está habilitado para esta cuenta.",
        code: "AI_ACCESS_NOT_ENABLED",
      }, 403);
    }

    const body = await req.json();
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) return jsonResponse({ error: "Escribe una instrucción para el asistente." }, 400);
    if (prompt.length > 8000) return jsonResponse({ error: "La instrucción supera el límite de 8,000 caracteres." }, 413);

    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": geminiApiKey },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 2500,
            responseMimeType: "application/json",
            responseSchema: pageSchema,
          },
        }),
      },
    );

    const geminiData = await geminiResponse.json();
    if (!geminiResponse.ok) {
      console.error("Gemini API error:", geminiResponse.status, geminiData?.error?.status ?? "unknown");
      return jsonResponse({ error: "El proveedor de IA no pudo procesar la solicitud.", providerStatus: geminiResponse.status }, 502);
    }

    const generatedText = geminiData?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("").trim();
    if (!generatedText) return jsonResponse({ error: "La IA no devolvió contenido." }, 502);

    let generated;
    try {
      generated = JSON.parse(generatedText);
    } catch {
      console.error("Gemini returned invalid JSON.");
      return jsonResponse({ error: "La IA devolvió contenido con formato no válido. Intenta nuevamente." }, 502);
    }

    const page = generated?.page;
    if (!generated?.answer || !page || !Array.isArray(page.services) || !Array.isArray(page.benefits) || !(typeof page.coverId === "string" && /^[1-9]$|^1[0-9]$|^20$/.test(page.coverId))) {
      return jsonResponse({ error: "La IA no generó una estructura de página completa." }, 502);
    }

    return jsonResponse({
      answer: String(generated.answer),
      page: {
        activity: String(page.activity ?? ""),
        description: String(page.description ?? ""),
        about: String(page.about ?? ""),
        services: page.services.slice(0, 8).map((item: unknown) => String(item)),
        benefits: page.benefits.slice(0, 6).map((item: unknown) => String(item)),
        ctaTitle: String(page.ctaTitle ?? ""),
        ctaText: String(page.ctaText ?? ""),
        coverId: Number(page.coverId),
        coverReason: String(page.coverReason ?? ""),
        pageId: String(page.pageId ?? ""),
        pageTitle: String(page.pageTitle ?? ""),
        navigation: Array.isArray(page.navigation) ? page.navigation.slice(0, 10).map((item: unknown) => String(item)) : [],
        sections: Array.isArray(page.sections) ? page.sections.slice(0, 16).map((item: any, index: number) => ({ id: String(item?.id ?? `seccion-${index + 1}`), title: String(item?.title ?? "Sección"), body: String(item?.body ?? ""), items: Array.isArray(item?.items) ? item.items.slice(0, 12).map((value: unknown) => String(value)) : [] })) : [],
        formFields: Array.isArray(page.formFields) ? page.formFields.slice(0, 16).map((item: any, index: number) => ({ name: String(item?.name ?? `campo_${index + 1}`).slice(0, 60), label: String(item?.label ?? "Dato adicional").slice(0, 100), type: ["text","textarea","email","tel","url","number","date"].includes(item?.type) ? item.type : "text", placeholder: String(item?.placeholder ?? "").slice(0, 160), required: Boolean(item?.required) })) : [],
      },
    });
  } catch (error) {
    console.error("codmar-gemini-assistant error:", error);
    return jsonResponse({ error: "Ocurrió un error interno al procesar la solicitud." }, 500);
  }
});