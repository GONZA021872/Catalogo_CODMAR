/* ================================================= */
/*                 CONEXIÓN SUPABASE                 */
/* ================================================= */

const SUPABASE_URL =
    "https://lkajqjiiqatleydroibw.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_tfOFSgp4Rq8Q6WKSWhstaA_VsdxHk9D";

// URL canónica del sitio publicado como proyecto de GitHub Pages.
const CODMAR_URL =
    new URL("/Catalogo_CODMAR/", window.location.origin).toString();

const clienteSupabase =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY,
        {
            global: {
                // Evitar que el navegador reutilice una configuración antigua de Supabase.
                fetch: (input, init = {}) =>
                    fetch(input, { ...init, cache: "no-store" })
            }
        }
    );


/* ================================================= */
/*              INICIO DE LA APLICACIÓN              */
/* ================================================= */

function limpiarBorradoresConstructor() {
    try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i += 1) {
            const key = localStorage.key(i);
            if (key && ((key.startsWith("codmar_pagina_") && key.endsWith("_v2")) || key === "polaris_mexico_pagina_v1")) keys.push(key);
        }
        keys.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
        console.warn("No se pudieron limpiar los borradores del constructor:", error);
    }
}

document.addEventListener("DOMContentLoaded", async function () {

    /* ================================================= */
    /*              SESIÓN DEL USUARIO                   */
    /* ================================================= */

    const pantallaLogin =
        document.getElementById("pantalla-login");

    // Declarar la pantalla de registro antes de evaluar los parámetros de la URL.
    const pantallaRegistro =
        document.getElementById("pantalla-registro");

    const paginaInicio =
        document.getElementById("pagina-inicio");

    const pantallaBienvenidaLogin =
        document.getElementById("pantalla-bienvenida-login");

    const botonEntrarCuenta =
        document.getElementById("boton-entrar-cuenta");

    if (botonEntrarCuenta) {
        botonEntrarCuenta.addEventListener("click", function () {
            window.location.href = "creador.html";
        });
    }


    
/* OJOS PARA MOSTRAR U OCULTAR LAS DOS CONTRASEÑAS DEL REGISTRO */
(function () {
    const ojoCerrado = `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="M4 4 20 20"/></svg>`;
    const ojoAbierto = `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>`;

    [
        ["registro-password", "mostrar-registro-password"],
        ["registro-confirmar-password", "mostrar-registro-confirmar-password"]
    ].forEach(function (ids) {
        const campo = document.getElementById(ids[0]);
        const boton = document.getElementById(ids[1]);
        if (!campo || !boton) return;

        function actualizar() {
            const visible = campo.type === "text";
            boton.innerHTML = visible ? ojoAbierto : ojoCerrado;
            boton.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña");
            boton.title = visible ? "Ocultar contraseña" : "Mostrar contraseña";
        }

        campo.type = "password";
        actualizar();
        boton.addEventListener("click", function (evento) {
            evento.preventDefault();
            campo.type = campo.type === "password" ? "text" : "password";
            actualizar();
        });
    });
})();

/* ================================================= */
/*        MOSTRAR U OCULTAR CONTRASEÑA               */
/* ================================================= */

const campoPassword = document.getElementById("login-password");
const botonMostrarPassword = document.getElementById("mostrar-password");

if (campoPassword && botonMostrarPassword) {

    const iconoOjoCerrado = `
        <svg viewBox="0 0 24 24"
             width="23" height="23"
             fill="none"
             stroke="currentColor"
             stroke-width="1.8"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
            <circle cx="12" cy="12" r="3"/>
            <path d="M4 4 20 20"/>
        </svg>`;

    const iconoOjoAbierto = `
        <svg viewBox="0 0 24 24"
             width="23" height="23"
             fill="none"
             stroke="currentColor"
             stroke-width="1.8"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
            <circle cx="12" cy="12" r="3"/>
        </svg>`;

    function actualizarOjo() {
        const visible = campoPassword.type === "text";

        botonMostrarPassword.innerHTML =
            visible ? iconoOjoAbierto : iconoOjoCerrado;

        botonMostrarPassword.setAttribute(
            "aria-label",
            visible ? "Ocultar contraseña" : "Mostrar contraseña"
        );

        botonMostrarPassword.title =
            visible ? "Ocultar contraseña" : "Mostrar contraseña";
    }

    // Estado inicial
    campoPassword.type = "password";
     actualizarOjo();

    // Mostrar u ocultar contraseña
    botonMostrarPassword.onclick = function (evento) {
        evento.preventDefault();

        campoPassword.type =
            campoPassword.type === "password" ? "text" : "password";

        actualizarOjo();
    };
}


    // Mantener la vista de Administración fuera de pantalla mientras se
    // valida la sesión y se prepara la interfaz completa.
    pantallaLogin.style.setProperty("display", "none", "important");
    paginaInicio.style.setProperty("display", "none", "important");

    let modoRecuperacion = false;

   
    // Detectar la recuperación antes de decidir qué pantalla mostrar.
    let { data: { session }, error: errorSesion } =
        await clienteSupabase.auth.getSession();

    if (errorSesion) {
        console.error("Error al obtener la sesión:", errorSesion);
    }

    // Supabase devuelve al usuario aquí después de validar el enlace de registro.
    // El tipo puede llegar en la consulta o en el fragmento de la URL.
    const parametrosConfirmacion = new URLSearchParams(window.location.search);
    const fragmentoConfirmacion = new URLSearchParams(
        window.location.hash.startsWith("#")
            ? window.location.hash.slice(1)
            : window.location.hash
    );
    const tipoConfirmacion =
        parametrosConfirmacion.get("type") ||
        fragmentoConfirmacion.get("type");
    const codigoConfirmacion = parametrosConfirmacion.get("code");
    const errorConfirmacion =
        parametrosConfirmacion.get("error_description") ||
        fragmentoConfirmacion.get("error_description") ||
        parametrosConfirmacion.get("error");

    const correoConfirmadoEnEsteRetorno =
        !errorConfirmacion && (
            tipoConfirmacion === "signup" ||
            (Boolean(codigoConfirmacion) &&
                Boolean(session?.user?.email_confirmed_at))
        );

    function mostrarResultadoConfirmacionCorreo(esCorrecto, detalleError) {
        const anterior = document.getElementById("resultado-confirmacion-codmar");
        if (anterior) anterior.remove();

        const panel = document.createElement("main");
        panel.id = "resultado-confirmacion-codmar";
        panel.setAttribute("role", "status");
        panel.setAttribute("aria-live", "polite");
        panel.style.cssText = [
            "position:fixed", "inset:0", "z-index:99999",
            "display:flex", "align-items:center", "justify-content:center",
            "padding:24px", "box-sizing:border-box",
            "background:#f3f6fa", "font-family:Arial,sans-serif"
        ].join(";");

        const tarjeta = document.createElement("section");
        tarjeta.style.cssText = [
            "width:min(100%,460px)", "padding:36px 28px",
            "box-sizing:border-box", "background:#fff",
            "border-radius:18px", "box-shadow:0 12px 40px rgba(15,35,65,.14)",
            "text-align:center", "color:#172b4d"
        ].join(";");

        const marca = document.createElement("div");
        marca.textContent = "CODMAR";
        marca.style.cssText = "font-size:22px;font-weight:800;letter-spacing:3px;color:#17365d;margin-bottom:24px";

        const titulo = document.createElement("h1");
        titulo.textContent = esCorrecto
            ? "¡Correo confirmado!"
            : "No se pudo confirmar el correo";
        titulo.style.cssText = "font-size:25px;line-height:1.25;margin:0 0 14px";

        const mensaje = document.createElement("p");
        mensaje.textContent = esCorrecto
            ? "Tu dirección de correo electrónico fue verificada correctamente. Ya puedes continuar a CODMAR."
            : (detalleError
                ? "El enlace no pudo validarse o ya venció. Solicita un nuevo correo de confirmación e inténtalo otra vez."
                : "No pudimos validar el enlace. Solicita un nuevo correo de confirmación.");
        mensaje.style.cssText = "font-size:16px;line-height:1.6;color:#526176;margin:0 0 26px";

        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = "VOLVER A CODMAR";
        boton.style.cssText = [
            "width:100%", "min-height:48px", "border:0",
            "border-radius:9px", "background:#17365d",
            "color:#fff", "font-size:14px", "font-weight:700",
            "letter-spacing:.4px", "cursor:pointer"
        ].join(";");

        boton.addEventListener("click", async function () {
            boton.disabled = true;
            if (esCorrecto) {
                const { error: errorCerrarSesion } =
                    await clienteSupabase.auth.signOut();
                if (errorCerrarSesion) {
                    console.error("No se pudo cerrar la sesión de confirmación:", errorCerrarSesion);
                }
            }
            window.location.replace(esCorrecto ? CODMAR_URL + "disenos.html" : CODMAR_URL + "index.html?registro=1");
        });

        tarjeta.append(marca, titulo, mensaje, boton);
        panel.appendChild(tarjeta);
        document.body.appendChild(panel);
    }

    if (correoConfirmadoEnEsteRetorno) {
        // Después de confirmar el correo, llevar directamente a la selección de inicio.
        window.location.replace(CODMAR_URL + "disenos.html");
        return;
    } else if (errorConfirmacion) {
        mostrarResultadoConfirmacionCorreo(false, errorConfirmacion);
    }

    const parametrosAcceso = new URLSearchParams(window.location.search);
    const negocioSlugAcceso = parametrosAcceso.get("negocio");
    let sesionValidaParaNegocio = true;

    if (negocioSlugAcceso) {
        const { data: identidadAcceso, error: errorIdentidadAcceso } =
            await clienteSupabase
                .from("configuracion_tienda_codmar_publica")
                .select("nombre_comercial, negocio_slug")
                .eq("negocio_slug", negocioSlugAcceso)
                .maybeSingle();

        if (errorIdentidadAcceso) {
            console.error("No se pudo identificar el negocio de este acceso:", errorIdentidadAcceso);
        }

        if (identidadAcceso) {
            const nombreAcceso = (identidadAcceso.nombre_comercial || "").trim() || "CODMAR";
            const tituloLogin = document.getElementById("nombre-plataforma-login");
            const tituloRegistro = document.getElementById("nombre-plataforma-registro");
            if (tituloLogin) tituloLogin.textContent = nombreAcceso;
            if (tituloRegistro) tituloRegistro.textContent = nombreAcceso;
            const tituloRecuperacion = document.getElementById("nombre-plataforma-recuperacion");
            if (tituloRecuperacion) tituloRecuperacion.textContent = nombreAcceso;
            document.title = nombreAcceso + " | Acceso";
        }

        if (session) {
            const { data: usuarioAcceso } = await clienteSupabase
                .from("usuarios")
                .select("cliente_id")
                .eq("auth_user_id", session.user.id)
                .maybeSingle();

            const { data: clienteAcceso } = usuarioAcceso
                ? await clienteSupabase
                    .from("clientes")
                    .select("slug")
                    .eq("id", usuarioAcceso.cliente_id)
                    .maybeSingle()
                : { data: null };

            if (!clienteAcceso || clienteAcceso.slug !== negocioSlugAcceso) {
                sesionValidaParaNegocio = false;
                await clienteSupabase.auth.signOut();
                // La sesión ajena se cierra sin mostrar avisos en la pantalla de acceso.
                const avisoAcceso = document.getElementById("mensaje-login");
                if (avisoAcceso) avisoAcceso.textContent = "";
            }
        }
    }

    // Comprobar si la URL contiene información del enlace de recuperación.
    const hashActual = window.location.hash;
    const parametrosActuales = new URLSearchParams(
        window.location.search
    );

    const esRecuperacion =
        hashActual.includes("type=recovery") ||
        parametrosActuales.get("type") === "recovery";

    if (esRecuperacion) {
        modoRecuperacion = true;
    }

    // Escuchar el evento de recuperación de Supabase.
    clienteSupabase.auth.onAuthStateChange(function (evento, sesionEvento) {
        if (evento === "PASSWORD_RECOVERY") {
            modoRecuperacion = true;
            mostrarFormularioNuevaPassword();
        }
    });

    function mostrarFormularioNuevaPassword() {
    const pantallaRecuperacion =
        document.getElementById("pantalla-recuperacion");

    const formularioRecuperacion =
        document.getElementById("formulario-recuperacion");

    const formularioNuevaPassword =
        document.getElementById("formulario-nueva-password");

    const pantallaRegistro =
        document.getElementById("pantalla-registro");

    pantallaLogin.style.setProperty("display", "none", "important");

    if (pantallaRegistro) {
        pantallaRegistro.style.setProperty("display", "none", "important");
    }

    paginaInicio.style.setProperty("display", "none", "important");

    if (pantallaRecuperacion) {
        pantallaRecuperacion.hidden = false;
        pantallaRecuperacion.style.setProperty(
            "display", "flex", "important"
        );
    }

    if (formularioRecuperacion) {
        formularioRecuperacion.hidden = true;
    }

    if (formularioNuevaPassword) {
        formularioNuevaPassword.hidden = false;
    }
}

    const parametrosPantalla = new URLSearchParams(window.location.search);
    const abrirRegistroDirecto = parametrosPantalla.get("registro") === "1";
    if (modoRecuperacion) {
        mostrarFormularioNuevaPassword();
    } else if (abrirRegistroDirecto) {
        pantallaBienvenidaLogin.style.setProperty("display", "none", "important");
        pantallaLogin.style.setProperty("display", "none", "important");
        paginaInicio.style.setProperty("display", "none", "important");
        if (pantallaRegistro) {
            pantallaRegistro.style.setProperty("display", "flex", "important");
        }
    } else {
        // Cada entrada a index.html comienza en el acceso, aunque el navegador
        // conserve la sesión de una visita anterior. Después del acceso válido,
        // el botón de inicio dirige directamente al selector de diseños.
        if (session) {
            const { error: errorCerrarSesionAcceso } =
                await clienteSupabase.auth.signOut();
            if (errorCerrarSesionAcceso) {
                console.error("No se pudo cerrar la sesión anterior al volver al inicio:", errorCerrarSesionAcceso);
            }
            session = null;
        }
        pantallaBienvenidaLogin.style.setProperty("display", "none", "important");
        paginaInicio.style.setProperty("display", "none", "important");
        pantallaLogin.style.setProperty("display", "flex", "important");
    }

    // Conservar el botón original y su contador; la vista de Administración
    // lo coloca en la fila superior junto a los demás controles.
    const botonPedidosRecibidos = document.getElementById("boton-pedidos-recibidos");
    const accesosPedidosPendientes = document.getElementById("accesos-pedidos-pendientes");
    if (session && sesionValidaParaNegocio && accesosPedidosPendientes && botonPedidosRecibidos) {
        window.__codmarBotonPedidosRecibidos = botonPedidosRecibidos;
        accesosPedidosPendientes.hidden = true;
        botonPedidosRecibidos.classList.add("modo-activo");
        botonPedidosRecibidos.style.cssText = "";
    }
   
          
         
    
  

    /* ================================================= */
    /*                  BOTÓN SALIR                      */
    /* ================================================= */

    const botonSalir =
        document.getElementById("boton-salir");

    if (botonSalir) {
        botonSalir.addEventListener("click", async () => {

            const { error } =
                await clienteSupabase.auth.signOut();

            if (error) {
                console.error(
                    "Error al cerrar sesión:",
                    error
                );

                alert(
                    "No se pudo cerrar la sesión. Intenta nuevamente."
                );

                return;
            }

            limpiarBorradoresConstructor();

            paginaInicio.style.setProperty(
                "display", "none", "important"
            );

            pantallaLogin.style.setProperty("display", "none", "important");
            pantallaBienvenidaLogin.style.setProperty("display", "flex", "important");

              campoPassword.type = "password";
              actualizarOjo();
            console.log("Sesión cerrada correctamente.");
        });
    }


    /* ================================================= */
    /*                INICIO DE SESIÓN                   */
    /* ================================================= */

    const botonLogin =
        document.getElementById("boton-login");

    const loginEmail =
        document.getElementById("login-email");

    const loginPassword =
        document.getElementById("login-password");

    const mensajeLogin =
        document.getElementById("mensaje-login");

    // Reenviar la confirmación sin crear otra cuenta ni solicitar la contraseña.
    const botonReenviarConfirmacion = document.getElementById("boton-reenviar-confirmacion");

    if (botonReenviarConfirmacion && loginEmail && mensajeLogin) {
        botonReenviarConfirmacion.addEventListener("click", async function () {
            const email = loginEmail.value.trim();

            mensajeLogin.textContent = "";

            if (!email || !loginEmail.checkValidity()) {
                mensajeLogin.textContent = "Escribe primero el correo electrónico con el que te registraste.";
                loginEmail.focus();
                return;
            }

            botonReenviarConfirmacion.disabled = true;
            botonReenviarConfirmacion.textContent = "ENVIANDO...";

            try {
                const { error } = await clienteSupabase.auth.resend({
                    type: "signup",
                    email: email,
                    options: { emailRedirectTo: CODMAR_URL + "disenos.html" }
                });

                if (error) {
                    console.error("No se pudo reenviar la confirmación:", error);
                    mensajeLogin.textContent =
                        error.message.toLowerCase().includes("rate limit")
                            ? "Espera un minuto antes de solicitar otro correo de confirmación."
                            : "No se pudo reenviar el correo. Verifica la dirección e inténtalo más tarde.";
                    return;
                }

                mensajeLogin.textContent =
                    "Solicitud enviada. Revisa la bandeja de entrada y el correo no deseado. Si solicitas otro, utiliza siempre el mensaje más reciente.";
            } catch (error) {
                console.error("Error inesperado al reenviar la confirmación:", error);
                mensajeLogin.textContent = "Ocurrió un error al reenviar el correo. Inténtalo más tarde.";
            } finally {
                botonReenviarConfirmacion.disabled = false;
                botonReenviarConfirmacion.textContent = "REENVIAR CORREO DE CONFIRMACIÓN";
            }
        });
    }

    if (botonLogin) {
        botonLogin.addEventListener("click", async function () {

            const email = loginEmail.value.trim();
            const password = loginPassword.value;

            mensajeLogin.textContent = "";
            botonLogin.disabled = true;

            try {
                // Primero comprobar la contraseña exactamente como fue escrita.
                let resultadoAcceso =
                    await clienteSupabase.auth.signInWithPassword({
                        email: email,
                        password: password
                    });

                // Si el teclado agregó espacios al inicio o al final,
                // permitir un segundo intento sin esos espacios.
                // La contraseña guardada en Supabase nunca se modifica.
                if (resultadoAcceso.error && password !== password.trim()) {
                    resultadoAcceso =
                        await clienteSupabase.auth.signInWithPassword({
                            email: email,
                            password: password.trim()
                        });
                }

                const { data, error } = resultadoAcceso;

                if (error) {
                    console.error(
                        "Error al iniciar sesión:",
                        error
                    );

                    mensajeLogin.textContent =
                        "No se pudo validar el acceso. Verifica el correo y la contraseña e inténtalo nuevamente.";

                    return;
                }

                if (data.session) {
                    // Si el acceso se inició desde un editor protegido, regresar a esa ruta.
                    try { sessionStorage.setItem("codmar_reiniciar_editor", "1"); } catch (error) {}
                    const destinoEditor = new URLSearchParams(window.location.search).get("return");
                    if (destinoEditor && /^(editor-ia\.html|editor-sitio\.html)(\?|#|$)/.test(destinoEditor)) {
                        window.location.replace(CODMAR_URL + destinoEditor);
                    } else {
                        // Evitar recargar index.html, que siempre vuelve a pedir acceso.
                        window.location.replace(CODMAR_URL + "disenos.html");
                    }
                    return;
                }

            } catch (error) {
                console.error(
                    "Error inesperado al iniciar sesión:",
                    error
                );

                mensajeLogin.textContent =
                    "No fue posible iniciar sesión. Inténtalo nuevamente.";

            } finally {
                botonLogin.disabled = false;
            }
        });
    }


/* ================================================= */
/*          RECUPERACIÓN DE CONTRASEÑA               */
/* ================================================= */

const botonMostrarRecuperacion =
    document.getElementById("boton-mostrar-recuperacion");

const pantallaRecuperacion =
    document.getElementById("pantalla-recuperacion");

const formularioRecuperacion =
    document.getElementById("formulario-recuperacion");

const correoRecuperacion =
    document.getElementById("correo-recuperacion");

const botonEnviarRecuperacion =
    document.getElementById("boton-enviar-recuperacion");

const botonCancelarRecuperacion =
    document.getElementById("boton-cancelar-recuperacion");

const mensajeRecuperacion =
    document.getElementById("mensaje-recuperacion");

const formularioNuevaPassword =
    document.getElementById("formulario-nueva-password");

const nuevaPassword =
    document.getElementById("nueva-password");

const confirmarNuevaPassword =
    document.getElementById("confirmar-nueva-password");

const botonGuardarNuevaPassword =
    document.getElementById("boton-guardar-nueva-password");

const mensajeNuevaPassword =
    document.getElementById("mensaje-nueva-password");


/* ABRIR VENTANA DE RECUPERACIÓN */

if (botonMostrarRecuperacion && pantallaRecuperacion) {
    botonMostrarRecuperacion.addEventListener("click", async function () {

        const parametrosVistaRecuperacion = new URLSearchParams(window.location.search);
        const slugVistaRecuperacion = parametrosVistaRecuperacion.get("negocio");
        if (slugVistaRecuperacion) {
            const { data: identidadVistaRecuperacion } = await clienteSupabase
                .from("configuracion_tienda_codmar_publica")
                .select("nombre_comercial")
                .eq("negocio_slug", slugVistaRecuperacion)
                .maybeSingle();

            if (identidadVistaRecuperacion?.nombre_comercial) {
                const tituloRecuperacion = document.getElementById("nombre-plataforma-recuperacion");
                tituloRecuperacion.textContent = identidadVistaRecuperacion.nombre_comercial;
                document.title = identidadVistaRecuperacion.nombre_comercial + " | Recuperar cuenta";
            }
        }

        pantallaLogin.style.setProperty("display", "none", "important");

        pantallaRecuperacion.hidden = false;
        pantallaRecuperacion.style.setProperty("display", "flex", "important");

        if (formularioRecuperacion) {
            formularioRecuperacion.reset();
        }

        if (formularioNuevaPassword) {
            formularioNuevaPassword.hidden = true;
        }

        mensajeRecuperacion.textContent = "";
        mensajeLogin.textContent = "";
    });
}


/* VOLVER AL ACCESO */

if (botonCancelarRecuperacion && pantallaRecuperacion) {
    botonCancelarRecuperacion.addEventListener("click", function () {

        pantallaRecuperacion.style.setProperty("display", "none", "important");
        pantallaRecuperacion.hidden = true;

        pantallaLogin.style.setProperty("display", "flex", "important");

        mensajeRecuperacion.textContent = "";
    });
}


/* ENVIAR ENLACE DE RECUPERACIÓN */

if (botonEnviarRecuperacion && correoRecuperacion) {
    botonEnviarRecuperacion.addEventListener("click", async function () {

        const email = correoRecuperacion.value.trim();

        mensajeRecuperacion.textContent = "";

        if (!email || !correoRecuperacion.checkValidity()) {
            mensajeRecuperacion.textContent =
                "Escribe un correo electrónico válido.";
            correoRecuperacion.focus();
            return;
        }

        botonEnviarRecuperacion.disabled = true;

        try {
            const parametrosRecuperacion = new URLSearchParams(window.location.search);
            const negocioSlugRecuperacion = parametrosRecuperacion.get("negocio");

            if (negocioSlugRecuperacion) {
                const { data: identidadRecuperacion, error: errorIdentidadRecuperacion } =
                    await clienteSupabase
                        .from("configuracion_tienda_codmar_publica")
                        .select("nombre_comercial")
                        .eq("negocio_slug", negocioSlugRecuperacion)
                        .maybeSingle();

                if (!errorIdentidadRecuperacion && identidadRecuperacion?.nombre_comercial) {
                    const tituloRecuperacion = document.getElementById("nombre-plataforma-recuperacion");
                    if (tituloRecuperacion) {
                        tituloRecuperacion.textContent = identidadRecuperacion.nombre_comercial;
                    }
                    document.title = identidadRecuperacion.nombre_comercial + " | Recuperar cuenta";
                }
            }

            const destinoRecuperacion =
                "https://gonza021872.github.io/Catalogo_CODMAR/" +
                (negocioSlugRecuperacion
                    ? "?negocio=" + encodeURIComponent(negocioSlugRecuperacion)
                    : "");

            const { error } =
                await clienteSupabase.auth.resetPasswordForEmail(email, {
                    redirectTo: destinoRecuperacion
                });

            if (error) {
                console.error("Error al solicitar recuperación:", error);

                mensajeRecuperacion.textContent =
                    "No se pudo enviar el correo: " + error.message;
                return;
            }

            mensajeRecuperacion.textContent =
                "Si la cuenta existe, recibirás un correo con las instrucciones de recuperación.";

        } catch (error) {
            console.error("Error inesperado en recuperación:", error);

            mensajeRecuperacion.textContent =
                "Ocurrió un error al solicitar la recuperación.";

        } finally {
            botonEnviarRecuperacion.disabled = false;
        }
    });
}



if (botonGuardarNuevaPassword) {
    botonGuardarNuevaPassword.addEventListener("click", async function () {
        mensajeNuevaPassword.textContent = "";

        if (nuevaPassword.value.length < 6) {
            mensajeNuevaPassword.textContent =
                "La contraseña debe tener al menos 6 caracteres.";
            return;
        }

        if (nuevaPassword.value !== confirmarNuevaPassword.value) {
            mensajeNuevaPassword.textContent =
                "Las contraseñas no coinciden.";
            return;
        }

        botonGuardarNuevaPassword.disabled = true;

        try {
            const { error } =
                await clienteSupabase.auth.updateUser({
                    password: nuevaPassword.value
                });

            if (error) {
                console.error("Error al cambiar contraseña:", error);
                mensajeNuevaPassword.textContent =
                    "No se pudo cambiar la contraseña: " + error.message;
                return;
            }

            mensajeNuevaPassword.textContent =
                "Contraseña actualizada. Ya puedes iniciar sesión.";

            nuevaPassword.value = "";
            confirmarNuevaPassword.value = "";

           formularioNuevaPassword.hidden = true;
           pantallaRecuperacion.style.setProperty("display", "none", "important");
           pantallaRecuperacion.hidden = true;

            await clienteSupabase.auth.signOut();

            pantallaLogin.style.setProperty("display", "none", "important");
            pantallaBienvenidaLogin.style.setProperty("display", "flex", "important");
            paginaInicio.style.setProperty("display", "none", "important");

        } catch (error) {
            console.error("Error inesperado al cambiar contraseña:", error);
            mensajeNuevaPassword.textContent =
                "Ocurrió un error al cambiar la contraseña.";
        } finally {
            botonGuardarNuevaPassword.disabled = false;
        }
    });
}


    

/* ================================================= */
/*          REGISTRO DE NUEVO NEGOCIO                */
/* ================================================= */

const botonIrRegistro =
    document.getElementById("boton-ir-registro");

const formularioRegistro =
    document.getElementById("formulario-registro");

const botonCancelarRegistro =
    document.getElementById("boton-cancelar-registro");


const botonRegistrarNegocio =
    document.getElementById("boton-registrar-negocio");

const registroNombreComercial =
    document.getElementById("registro-nombre-comercial");

const registroEmail =
    document.getElementById("registro-email");

const registroPassword =
    document.getElementById("registro-password");

    const registroConfirmarPassword =
    document.getElementById("registro-confirmar-password");

const mensajeRegistro =
    document.getElementById("mensaje-registro");



/* ========================================= */
/*   NAVEGACIÓN ENTRE ACCESO Y REGISTRO      */
/* ========================================= */

if (
    botonIrRegistro &&
    pantallaLogin &&
    pantallaRegistro &&
    mensajeRegistro
) {
    botonIrRegistro.addEventListener("click", function () {
        pantallaLogin.style.display = "none";
        pantallaRegistro.style.display = "flex";
        mensajeRegistro.textContent = "";
    });
}

if (
    botonCancelarRegistro &&
    pantallaLogin &&
    pantallaRegistro &&
    mensajeRegistro
) {
    botonCancelarRegistro.addEventListener("click", function () {
        pantallaRegistro.style.display = "none";
        pantallaLogin.style.display = "flex";
        mensajeRegistro.textContent = "";
    });
}


if (
    botonRegistrarNegocio &&
    registroNombreComercial &&
    registroEmail &&
    registroPassword &&
    registroConfirmarPassword &&
    mensajeRegistro
) {


    botonRegistrarNegocio.addEventListener(
        "click",
        async function () {

            const nombreNegocio =
                registroNombreComercial.value.trim();

            const emailNuevo =
                registroEmail.value.trim();

            const passwordNuevo =
                registroPassword.value;

                const confirmarPassword =
                registroConfirmarPassword.value;

            mensajeRegistro.textContent = "";

            if (!nombreNegocio || !emailNuevo || !passwordNuevo) {
                mensajeRegistro.textContent =
                    "Completa todos los campos.";
                return;
            }
            if (passwordNuevo !== confirmarPassword) {
              mensajeRegistro.textContent =
           "Las contraseñas no coinciden.";
             return;
            }
            


            if (!registroEmail.checkValidity()) {
                mensajeRegistro.textContent =
                    "Introduce un correo electrónico válido.";
                return;
            }

            if (passwordNuevo.length < 6) {
                mensajeRegistro.textContent =
                    "La contraseña debe tener al menos 6 caracteres.";
                return;
            }

            botonRegistrarNegocio.disabled = true;

            try {
                const { data, error } =
                    await clienteSupabase.auth.signUp({
                        email: emailNuevo,
                        password: passwordNuevo,
                        options: {
                            // Regresar a la aplicación CODMAR después de confirmar el correo.
                            emailRedirectTo: CODMAR_URL + "disenos.html",
                            data: {
                                nombre_comercial: nombreNegocio
                            }
                        }
                    });


                    
                if (error) {
                    console.error(
                        "Error al registrar negocio:",
                        error
                    );

                    mensajeRegistro.textContent =
                        "No se pudo crear la cuenta: " +
                        error.message;

                    return;
                }

                // Después de crear la cuenta, el siguiente paso es iniciar sesión.
                // Si Supabase abrió una sesión automáticamente, se cierra para solicitar
                // el acceso explícito con el correo y la contraseña recién registrados.
                if (data.session) {
                    const { error: errorCerrarSesionRegistro } =
                        await clienteSupabase.auth.signOut();

                    if (errorCerrarSesionRegistro) {
                        console.error(
                            "La cuenta se creó, pero no se pudo cerrar la sesión automática:",
                            errorCerrarSesionRegistro
                        );
                        mensajeRegistro.textContent =
                            "La cuenta se creó, pero no se pudo preparar el inicio de sesión. " +
                            "Vuelve al acceso e inicia sesión con tus datos.";
                        return;
                    }

                    mensajeLogin.textContent =
                        "Tu cuenta se creó correctamente. Ahora inicia sesión.";
                } else {
                    mensajeLogin.textContent =
                        "Tu registro fue recibido. Confirma tu correo electrónico si Supabase lo solicita y después inicia sesión.";
                }

                pantallaRegistro.style.setProperty("display", "none", "important");
                pantallaLogin.style.setProperty("display", "flex", "important");
                paginaInicio.style.setProperty("display", "none", "important");
                registroPassword.value = "";
                registroConfirmarPassword.value = "";

            } catch (error) {
                console.error(
                    "Error inesperado en el registro:",
                    error
                );

                mensajeRegistro.textContent =
                    "Ocurrió un error al registrar el negocio.";

            } finally {
                botonRegistrarNegocio.disabled = false;
            }
        }
    );
}



    /* ================================================= */
    /*       DETENER CARGA SI NO HAY SESIÓN              */
    /* ================================================= */

    if (!session || !sesionValidaParaNegocio) {
        return;
    }


    /* ================================================= */
    /*       IDENTIFICAR DISPOSITIVO INICIAL             */
    /* ================================================= */

    const esMovil =
        window.matchMedia("(max-width: 768px)").matches;


    /* ================================================= */
    /*                ELEMENTOS DEL MENÚ                 */
    /* ================================================= */

    const botonMenu =
        document.getElementById("boton-menu");

    const panelMenu =
        document.getElementById("panel-menu");

    const opcionesMenu =
        document.querySelectorAll(".opcion-menu");

    const opcionInicio =
        document.querySelector(".opcion-menu");


    /* ================================================= */
    /*                   FORMULARIOS                     */
    /* ================================================= */

    const formularioInicio =
        document.getElementById("formulario-inicio");

    const formularioCabecera =
        document.getElementById("formulario-cabecera");

    const formularioNombreComercial =
        document.getElementById("formulario-nombre-comercial");

    const formularioLogotipo =
        document.getElementById("formulario-logotipo");

    const formularioCarrito =
        document.getElementById("formulario-carrito");

    const formularioBuscador =
        document.getElementById("formulario-buscador");


    /* ================================================= */
    /*           BOTONES DE CONFIGURACIÓN                */
    /* ================================================= */

    const botonNombreComercial =
        document.getElementById("boton-nombre-comercial");

    const botonConfigurarCarrito =
        document.getElementById("boton-configurar-carrito");

    const botonConfigurarBuscador =
        document.getElementById("boton-configurar-buscador");

    const aceptarBuscador =
        document.getElementById("aceptar-buscador");

    const aceptarCarrito =
        document.getElementById("aceptar-carrito");

    const aceptarNombreComercial =
        document.getElementById("aceptar-nombre-comercial");

    const botonConfigurarLogotipo =
        document.getElementById("boton-configurar-logotipo");

    const aceptarLogotipo =
        document.getElementById("aceptar-logotipo");

    const aceptarInicio =
        document.getElementById("aceptar-inicio");

    const aceptarCabecera =
        document.getElementById("aceptar-cabecera");

     /* ================================================= */
/*           ACEPTAR CONFIGURACIÓN CABECERA           */
/* ================================================= */

aceptarCabecera.addEventListener("click", function () {

    formularioCabecera.classList.remove(
        "formulario-abierto"
    );

});


   
    /* ================================================= */
    /*              CONFIGURACIÓN GENERAL               */
    /* ================================================= */

    const colorFranjas =
        document.getElementById("color-franjas");

    const colorBotonMenu =
        document.getElementById("color-boton-menu");

    const colorTextoMenu =
        document.getElementById("color-texto-menu");

    const colorPanelMenu =
        document.getElementById("color-panel-menu");






    /* ================================================= */
    /*                      CARRITO                      */
    /* ================================================= */

    const mostrarCarrito =
        document.getElementById("mostrar-carrito");

    const botonCarrito =
        document.querySelector(".boton-carrito");


     
    /* ================================================= */
    /*                 NOMBRE COMERCIAL                  */
    /* ================================================= */

    const mostrarNombreComercial =
        document.getElementById("mostrar-nombre-comercial");

    const nombreComercial =
        document.getElementById("nombre-comercial");

    const fuenteNombreComercial =
        document.getElementById("fuente-nombre-comercial");

    const tamanoNombreComercial =
        document.getElementById("tamano-nombre-comercial");

    const colorNombreComercial =
        document.getElementById("color-nombre-comercial");


    /* ================================================= */
    /*                     BUSCADOR                      */
    /* ================================================= */

    const mostrarBuscador =
        document.getElementById("mostrar-buscador");

    const buscador =
        document.getElementById("buscador");

    const botonBusqueda =
        document.getElementById("boton-busqueda");


    /* ================================================= */
    /*              CONFIGURACIÓN DEL BUSCADOR           */
    /* ================================================= */

    const flechaBuscadorArriba =
        document.getElementById("flecha-buscador-arriba");

    const flechaBuscadorIzquierda =
        document.getElementById("flecha-buscador-izquierda");

    const flechaBuscadorDerecha =
        document.getElementById("flecha-buscador-derecha");

    const flechaBuscadorAbajo =
        document.getElementById("flecha-buscador-abajo");

    const centroBuscador =
        document.getElementById("centro-buscador");

    const reducirBuscador =
        document.getElementById("reducir-buscador");

    const agrandarBuscador =
        document.getElementById("agrandar-buscador");


    /* ================================================= */
    /*                     LOGOTIPO                      */
    /* ================================================= */

    const archivoLogotipo =
        document.getElementById("archivo-logotipo");

    const vistaLogotipo =
        document.getElementById("vista-logotipo");

    const botonLogotipo =
        document.getElementById("boton-logotipo");

    const mostrarLogotipo =
        document.getElementById("mostrar-logotipo");

    
/* ================================================= */
/*                FLECHAS DEL LOGOTIPO               */
/* ================================================= */

const flechaLogotipoIzquierda =
    document.getElementById("flecha-logotipo-izquierda");

const flechaLogotipoDerecha =
    document.getElementById("flecha-logotipo-derecha");

const flechaLogotipoArriba =
    document.getElementById("flecha-logotipo-arriba");

const flechaLogotipoAbajo =
    document.getElementById("flecha-logotipo-abajo");

   

    /* ================================================= */
    /*            FLECHAS DEL NOMBRE COMERCIAL           */
    /* ================================================= */

    const flechaNombreComercialIzquierda =
        document.getElementById("flecha-nombre-comercial-izquierda");

    const flechaNombreComercialDerecha =
        document.getElementById("flecha-nombre-comercial-derecha");

    const flechaNombreComercialArriba =
        document.getElementById("flecha-nombre-comercial-arriba");

    const flechaNombreComercialAbajo =
        document.getElementById("flecha-nombre-comercial-abajo");


    /* ================================================= */
    /*               CONFIGURACIÓN DEL CARRITO           */
    /* ================================================= */

    const tipoBolsita =
        document.getElementById("tipo-bolsita");

    const tipoCarrito =
        document.getElementById("tipo-carrito");


    /* ================================================= */
    /*          FLECHAS DE POSICIÓN DEL CARRITO          */
    /* ================================================= */

    const flechaCarritoIzquierda =
        document.getElementById("flecha-carrito-izquierda");

    const flechaCarritoDerecha =
        document.getElementById("flecha-carrito-derecha");

    const flechaCarritoArriba =
        document.getElementById("flecha-carrito-arriba");

    const flechaCarritoAbajo =
        document.getElementById("flecha-carrito-abajo");


    /* ================================================= */
    /*                FRANJAS PRINCIPALES                */
    /* ================================================= */

    const franjaSuperior =
        document.querySelector(".barra-inicio-superior");

    const franjaInferior =
        document.querySelector(".barra-inicio-inferior");


    /* ================================================= */
    /*            VARIABLES DE FUNCIONAMIENTO            */
    /* ================================================= */

    let ajusteLogotipo = 0;

   // Posición horizontal del logotipo.
   let ajusteLogotipoEscritorio = 0;
   let ajusteLogotipoMovil = 0;

  // Posición vertical del logotipo.
    let ajusteLogotipoYEscritorio = 0;
    let ajusteLogotipoYMovil = 0;

    let ajusteNombreComercialX = 0;
    let ajusteNombreComercialY = 0;

    let tamanoNombreComercialEscritorio = "20px";
    let tamanoNombreComercialMovil = "20px";

    let ajusteNombreComercialXEscritorio = 0;
    let ajusteNombreComercialYEscritorio = 0;

    let ajusteNombreComercialXMovil = 0;
    let ajusteNombreComercialYMovil = 0;

    let nombreComercialEscritorio = "";
    let nombreComercialMovil = "";

    let tipoCarritoSeleccionado = "bolsita";


    // Posición del carrito en computadora.
    let ajusteCarritoXEscritorio = 0;
    let ajusteCarritoYEscritorio = 0;

    // Posición del carrito en celular.
    let ajusteCarritoXMovil = 0;
    let ajusteCarritoYMovil = 0;

    // Posición activa del carrito.
    let ajusteCarritoX = 0;
    let ajusteCarritoY = 0;

    
/* ================================================= */
/*              VARIABLES DEL BUSCADOR               */
/* ================================================= */

let ajusteBuscadorX = 0;

let ajusteBuscadorY = 0;

let anchoBuscadorSeleccionado = 150;

let altoBuscadorSeleccionado = 25;

    

    /* ================================================= */
    /*             VARIABLES DE LOS INTERVALOS           */
    /* ================================================= */

    let intervaloLogotipo = null;
    let intervaloCarrito = null;
    let intervaloBuscador = null;


    /* ================================================= */
    /*          ACTUALIZAR VARIABLES CSS                 */
    /* ================================================= */

    function actualizarVariableCSS(variable, valor) {
        document.documentElement.style.setProperty(
            variable,
            valor
        );
    }

    // Aplicar el color guardado directamente a las dos franjas.
    // Así ningún color predeterminado del CSS puede sustituirlo al recargar.
    function aplicarColorFranjasEnEncabezados(color) {
        if (!color) return;

        actualizarVariableCSS("--color-franjas", color);

        document.querySelectorAll(
            ".barra-inicio-superior, .barra-inicio-inferior"
        ).forEach(function (franja) {
            franja.style.setProperty(
                "background-color",
                color,
                "important"
            );
        });
    }


    /* ================================================= */
    /*                LOGOTIPO: POSICIÓN                 */
    /* ================================================= */

   
function aplicarAjusteLogotipo() {

    const esMovilActual =
        window.matchMedia("(max-width: 768px)").matches;

    const ajusteXActual = esMovilActual
        ? ajusteLogotipoMovil
        : ajusteLogotipoEscritorio;

    const ajusteYActual = esMovilActual
        ? ajusteLogotipoYMovil
        : ajusteLogotipoYEscritorio;

    actualizarVariableCSS(
        "--ajuste-logotipo-x",
        `${ajusteXActual}px`
    );

    actualizarVariableCSS(
        "--ajuste-logotipo-y",
        `${ajusteYActual}px`
    );
}


function moverLogotipo(direccionX, direccionY = 0) {

    const esMovilActual =
        window.matchMedia("(max-width: 768px)").matches;

    if (esMovilActual) {
        ajusteLogotipoMovil += direccionX * 10;
        ajusteLogotipoYMovil += direccionY * 10;
    } else {
        ajusteLogotipoEscritorio += direccionX * 10;
        ajusteLogotipoYEscritorio += direccionY * 10;
    }

    aplicarAjusteLogotipo();
}


function iniciarMovimientoLogotipo(direccionX, direccionY = 0) {

    detenerMovimientoLogotipo();

    moverLogotipo(direccionX, direccionY);

    intervaloLogotipo = setInterval(function () {
        moverLogotipo(direccionX, direccionY);
    }, 80);
}


function detenerMovimientoLogotipo() {

    if (intervaloLogotipo !== null) {
        clearInterval(intervaloLogotipo);
        intervaloLogotipo = null;
    }
}

  

    /* ================================================= */
    /*          IDENTIFICAR CLIENTE DEL USUARIO          */
    /* ================================================= */

    const {
        data: usuarioCliente,
        error: errorUsuarioCliente
    } = await clienteSupabase
        .from("usuarios")
        .select("cliente_id")
        .eq("auth_user_id", session.user.id)
        .maybeSingle();


    if (errorUsuarioCliente) {
        console.error(
            "Error al obtener cliente del usuario:",
            errorUsuarioCliente
        );
    }


    if (!usuarioCliente) {
        console.error(
            "El usuario no tiene un cliente asignado."
        );

        return;
    }


    const clienteId = usuarioCliente.cliente_id;

    const { data: datosNegocioActual, error: errorDatosNegocio } = await clienteSupabase
        .from("clientes")
        .select("slug,nombre_comercial")
        .eq("id", clienteId)
        .maybeSingle();

    if (errorDatosNegocio) {
        console.error("No se pudo cargar la identidad del negocio:", errorDatosNegocio);
    }

    // El ejemplo de categoría es exclusivo de CODMAR.
    // Los demás negocios conservan el campo vacío para escribir su propio giro.
    const campoNombreCategoria = document.getElementById("nombre-categoria");
    const nombreNegocioNormalizado = (datosNegocioActual?.nombre_comercial || "")
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const slugNegocioNormalizado = (datosNegocioActual?.slug || "").toLowerCase();

    const esNegocioCodmar = nombreNegocioNormalizado === "codmar" ||
        slugNegocioNormalizado.startsWith("codmar");

    if (campoNombreCategoria) {
        campoNombreCategoria.placeholder = esNegocioCodmar ? "Ej. Medicamentos" : "";
    }

    // PEDIDOS: notificación de pagos confirmados por Mercado Pago.
    const botonPedidosPorCobrar = document.getElementById("boton-pedidos-por-cobrar");
    const contadorPedidosRecibidos = document.getElementById("contador-pedidos-recibidos");
    const contadorPedidosPorCobrar = document.getElementById("contador-pedidos-por-cobrar");

    const ventanaPedidos = document.createElement("div");
    ventanaPedidos.id = "ventana-pedidos-codmar";
    ventanaPedidos.className = "ventana-pedidos-codmar";
    ventanaPedidos.hidden = true;
    ventanaPedidos.innerHTML = `
        <div class="contenido-ventana-pedidos">
            <div class="encabezado-ventana-pedidos">
                <h2 id="titulo-ventana-pedidos">Pedidos recibidos</h2>
                <button type="button" id="cerrar-ventana-pedidos" aria-label="Cerrar">×</button>
            </div>
            <div id="contenido-lista-pedidos" class="contenido-lista-pedidos">
                <p>Cargando pedidos...</p>
            </div>
            <div class="acciones-ventana-pedidos" style="display:flex;justify-content:center">
                <button type="button" id="actualizar-lista-pedidos" style="width:100%;max-width:320px">ACTUALIZAR PEDIDOS</button>
            </div>
        </div>
    `;
    document.body.appendChild(ventanaPedidos);

    const tituloVentanaPedidos = ventanaPedidos.querySelector("#titulo-ventana-pedidos");
    const contenidoListaPedidos = ventanaPedidos.querySelector("#contenido-lista-pedidos");
    const cerrarVentanaPedidos = ventanaPedidos.querySelector("#cerrar-ventana-pedidos");
    const actualizarListaPedidos = ventanaPedidos.querySelector("#actualizar-lista-pedidos");

    function crearElementoPedido(etiqueta, texto, clase) {
        const elemento = document.createElement(etiqueta);
        if (clase) elemento.className = clase;
        elemento.textContent = texto;
        return elemento;
    }

    async function consultarPedidosRecibidos(mostrarLista = false) {
        try {
            const { data: sesionPedidos } = await clienteSupabase.auth.getSession();
            const tokenPedidos = sesionPedidos?.session?.access_token;
            if (!tokenPedidos) throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");

            const { data, error } = await clienteSupabase.functions.invoke(
                "codmar-mercadopago",
                {
                    body: { action: "admin_orders" },
                    headers: { Authorization: "Bearer " + tokenPedidos }
                }
            );
            if (error) throw error;
            if (data?.error) throw new Error(data.error);

            const cantidadPendiente = Number(data?.unread_count || 0);
            if (contadorPedidosRecibidos) {
                contadorPedidosRecibidos.textContent = String(cantidadPendiente);
                contadorPedidosRecibidos.hidden = cantidadPendiente < 1;
            }

            if (mostrarLista) {
                const pedidos = data?.orders || [];
                const idsProductos = [...new Set(pedidos.flatMap(p =>
                    (Array.isArray(p.items) ? p.items : [])
                        .map(item => Number(item.id))
                        .filter(id => Number.isInteger(id) && id > 0)
                ))];
                let distribuidoresPorId = {};
                if (idsProductos.length) {
                    const { data: productosPedido, error: errorProductosPedido } = await clienteSupabase
                        .from("catalogo_codmar")
                        .select("id, distribuidor")
                        .in("id", idsProductos);
                    if (errorProductosPedido) {
                        console.warn("No se pudieron consultar los distribuidores de los pedidos:", errorProductosPedido);
                    } else {
                        distribuidoresPorId = Object.fromEntries(
                            (productosPedido || []).map(producto => [Number(producto.id), producto.distribuidor || ""])
                        );
                    }
                }
                pedidos.forEach(pedido => {
                    (Array.isArray(pedido.items) ? pedido.items : []).forEach(articulo => {
                        articulo.distribuidor = distribuidoresPorId[Number(articulo.id)] || "";
                    });
                });
                dibujarListaPedidosRecibidos(pedidos);
            }
            return data;
        } catch (error) {
            console.error("Error al consultar pedidos recibidos:", error);
            if (mostrarLista) {
                contenidoListaPedidos.replaceChildren(
                    crearElementoPedido("p", error.message || "No se pudieron cargar los pedidos.")
                );
            }
            return null;
        }
    }

    function dibujarListaPedidosRecibidos(pedidos) {
        contenidoListaPedidos.replaceChildren();
        if (!pedidos.length) {
            contenidoListaPedidos.appendChild(
                crearElementoPedido("p", "Todavía no hay pedidos recibidos pendientes de revisión.")
            );
            return;
        }

        pedidos.forEach((pedido) => {
            const tarjeta = document.createElement("article");
            tarjeta.className = "tarjeta-pedido-recibido";

            const encabezado = document.createElement("div");
            encabezado.className = "encabezado-tarjeta-pedido";
            encabezado.appendChild(crearElementoPedido(
                "strong",
                "Pedido " + String(pedido.external_reference || pedido.id).slice(-8).toUpperCase()
            ));
            encabezado.appendChild(crearElementoPedido(
                "span",
                new Date(pedido.created_at).toLocaleString("es-MX")
            ));
            tarjeta.appendChild(encabezado);

            const listaArticulos = document.createElement("ul");
            (Array.isArray(pedido.items) ? pedido.items : []).forEach((articulo) => {
                const cantidad = Number(articulo.quantity || 0);
                const nombre = String(articulo.title || "Producto");
                const precioLinea = Number(articulo.subtotal || 0);
                const fila = document.createElement("li");
                fila.className = "articulo-pedido-interno";

                const detalle = crearElementoPedido(
                    "span",
                    cantidad + " × " + nombre + " · " +
                    precioLinea.toLocaleString("es-MX", { style: "currency", currency: "MXN" })
                );
                fila.appendChild(detalle);

                const selectorDistribuidor = document.createElement("select");
                selectorDistribuidor.className = "selector-distribuidor-pedido";
                selectorDistribuidor.setAttribute("aria-label", "Distribuidor de " + nombre);
                [
                    ["", "Seleccionar proveedor"],
                    ["Albatros", "Albatros"],
                    ["La Fragua", "La Fragua"],
                    ["VICMA", "VICMA"]
                ].forEach(([valor, etiqueta]) => {
                    const opcion = document.createElement("option");
                    opcion.value = valor;
                    opcion.textContent = etiqueta;
                    selectorDistribuidor.appendChild(opcion);
                });
                selectorDistribuidor.value = articulo.distribuidor || "";
                selectorDistribuidor.disabled = !Number.isInteger(Number(articulo.id)) || Number(articulo.id) <= 0;
                selectorDistribuidor.addEventListener("change", async () => {
                    const distribuidorNuevo = selectorDistribuidor.value;
                    const distribuidorAnterior = articulo.distribuidor || "";
                    selectorDistribuidor.disabled = true;
                    try {
                        let actualizacion = clienteSupabase
                            .from("catalogo_codmar")
                            .update({ distribuidor: distribuidorNuevo || null })
                            .eq("id", Number(articulo.id));
                        if (typeof clienteId !== "undefined" && clienteId) {
                            actualizacion = actualizacion.eq("cliente_id", clienteId);
                        }
                        const { data: productoActualizado, error: errorActualizacion } =
                            await actualizacion.select("id").maybeSingle();
                        if (errorActualizacion) throw errorActualizacion;
                        if (!productoActualizado) throw new Error("No se pudo guardar el proveedor de este producto.");
                        articulo.distribuidor = distribuidorNuevo;
                    } catch (error) {
                        selectorDistribuidor.value = distribuidorAnterior;
                        alert(error.message || "No se pudo guardar el distribuidor.");
                    } finally {
                        selectorDistribuidor.disabled = false;
                    }
                });
                fila.appendChild(selectorDistribuidor);
                listaArticulos.appendChild(fila);
            });
            tarjeta.appendChild(listaArticulos);

            const crearBotonImpresion = (texto, formato) => {
                const boton = crearElementoPedido("button", texto);
                boton.type = "button";
                boton.className = "boton-imprimir-pedido";
                boton.addEventListener("click", () => {
                    const ventanaImpresion = window.open("", "_blank", "width=520,height=760");
                    if (!ventanaImpresion) {
                        alert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes para este sitio.");
                        return;
                    }

                    const escapar = valor => String(valor ?? "").replace(/[&<>"']/g, caracter => ({
                        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
                    }[caracter]));
                    const moneda = valor => Number(valor || 0).toLocaleString("es-MX", {
                        style: "currency", currency: "MXN"
                    });
                    const fechaPedido = new Date(pedido.created_at).toLocaleDateString("es-MX");
                    const numeroPedido = String(pedido.external_reference || pedido.id).slice(-8).toUpperCase();
                    const renglones = (Array.isArray(pedido.items) ? pedido.items : []).map(articulo => {
                        const cantidad = Number(articulo.quantity || 0);
                        const nombre = escapar(articulo.title || "Producto");
                        const subtotal = Number(articulo.subtotal || 0);
                        const unitario = Number(articulo.unit_price ?? (cantidad ? subtotal / cantidad : subtotal));
                        return formato === "carta"
                            ? "<tr><td class='cantidad'>" + cantidad + "</td><td class='producto'>" + nombre +
                              "</td><td class='numero'>" + escapar(moneda(unitario)) + "</td><td class='numero'>" +
                              escapar(moneda(subtotal)) + "</td></tr>"
                            : "<div class='fila-producto'><div class='nombre-ticket'>" + nombre +
                              "</div><div class='cantidad-ticket'>" + cantidad +
                              "</div><div class='unitario-ticket'>" + escapar(moneda(unitario)) +
                              "</div><div class='importe-ticket'>" + escapar(moneda(subtotal)) + "</div></div>";
                    }).join("");

                    const contenidoCarta = "<main class='hoja'><header><h1>CODMAR</h1>" +
                        "<p>Pedido: " + escapar(numeroPedido) + "</p><p>Fecha: " + escapar(fechaPedido) +
                        "</p></header><table><thead><tr><th>Cantidad</th><th>Medicamento</th>" +
                        "<th>Precio unitario</th><th>Importe</th></tr></thead><tbody>" + renglones +
                        "</tbody></table><div class='total'><span>TOTAL</span><strong>" +
                        escapar(moneda(pedido.total_amount)) + "</strong></div>" +
                        "<section class='entrega'><strong>Entrega estimada</strong><br>Por confirmar</section></main>";

                    const contenidoTermico = "<main class='ticket'><header><h1>CODMAR</h1>" +
                        "<p>Pedido: " + escapar(numeroPedido) + "</p><p>Fecha: " + escapar(fechaPedido) +
                        "</p></header><section class='productos'><div class='encabezado-columnas'>" +
                        "<span>CANT.</span><span>PRODUCTO</span><span>P.UNIT.</span><span>IMPORTE</span>" +
                        "</div>" + renglones + "</section><div class='total'><span>TOTAL</span><strong>" +
                        escapar(moneda(pedido.total_amount)) + "</strong></div>" +
                        "<section class='entrega'><strong>Entrega estimada</strong><br>Por confirmar</section></main>";

                    const estilosCarta = "@page{size:letter portrait;margin:14mm}*{box-sizing:border-box}" +
                        "body{margin:0;color:#17232d;font:14px Arial,sans-serif}.hoja{width:100%}" +
                        "header{text-align:center;border-bottom:2px solid #1d7773;padding:0 0 16px;margin-bottom:24px}" +
                        "h1{font-size:38px;letter-spacing:3px;margin:0 0 12px;color:#145b59;font-weight:900}" +
                        "header p{margin:4px;font-size:13px}table{width:100%;border-collapse:collapse}" +
                        "th{background:#edf4f3;text-align:left;padding:11px 8px;font-size:12px}" +
                        "td{padding:12px 8px;border-bottom:1px solid #d9e1e0;vertical-align:top}" +
                        ".cantidad{text-align:center;width:12%;font-weight:700}.numero{text-align:right;white-space:nowrap}" +
                        ".producto{width:42%}.total{display:flex;justify-content:flex-end;gap:35px;align-items:center;" +
                        "margin:28px 0 0;padding:16px 8px;border-top:2px solid #1d7773;font-size:18px}" +
                        ".total strong{font-size:22px}.entrega{margin-top:38px;padding:14px;border:1px solid #cbd9d7;" +
                        "border-radius:8px;text-align:center;line-height:1.6}";

                    const estilosTermico = "@page{size:80mm auto;margin:0}*{box-sizing:border-box}" +
                        "html,body{width:80mm;margin:0;padding:0;color:#111;font:11px Arial,sans-serif}" +
                        ".ticket{width:80mm;padding:3mm 2mm 4mm}header{text-align:center;border-bottom:1px dashed #333;" +
                        "padding-bottom:8px;margin-bottom:7px}h1{font-size:23px;letter-spacing:1.5px;margin:0 0 6px;" +
                        "font-weight:900}header p{margin:3px 0;font-size:10px}.productos{width:100%}" +
                        ".encabezado-columnas,.fila-producto{display:grid;grid-template-columns:7mm minmax(0,1fr) 12mm 14mm;" +
                        "column-gap:0;align-items:start;width:100%}.encabezado-columnas{font-size:8px;font-weight:700;" +
                        "border-bottom:1px solid #111;padding:4px 0;text-align:center;white-space:nowrap}" +
                        ".fila-producto{font-size:10px;padding:5px 0;border-bottom:1px dashed #aaa;row-gap:2px}" +
                        ".nombre-ticket{grid-column:1/-1;grid-row:1;text-align:left;font-size:10px;font-weight:700;" +
                        "line-height:1.25;overflow-wrap:anywhere;padding-bottom:1px}.cantidad-ticket{grid-column:1;grid-row:2;" +
                        "text-align:center;font-weight:700;font-size:9.5px}.unitario-ticket{grid-column:3;grid-row:2;" +
                        "text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;font-size:9px}" +
                        ".importe-ticket{grid-column:4;grid-row:2;text-align:right;white-space:nowrap;" +
                        "font-variant-numeric:tabular-nums;font-size:9px;font-weight:700}.total{display:flex;justify-content:space-between;gap:5px;" +
                        "padding:10px 0;border-top:1px solid #111;font-size:13px;font-weight:700}" +
                        ".entrega{text-align:center;border-top:1px dashed #333;padding-top:8px;line-height:1.5;font-size:10px}";

                    ventanaImpresion.document.open();
                    ventanaImpresion.document.write("<!doctype html><html lang='es'><head><meta charset='utf-8'>" +
                        "<meta name='viewport' content='width=device-width, initial-scale=1'><title>CODMAR " +
                        escapar(numeroPedido) + "</title><style>" +
                        (formato === "carta" ? estilosCarta : estilosTermico) +
                        "</style></head><body>" + (formato === "carta" ? contenidoCarta : contenidoTermico) +
                        "</body></html>");
                    ventanaImpresion.document.close();
                    ventanaImpresion.focus();
                    setTimeout(() => {
                        try {
                            ventanaImpresion.print();
                        } catch (error) {
                            console.error("No se pudo abrir el diálogo de impresión:", error);
                            alert("No se pudo abrir la impresión. Intenta nuevamente desde el botón.");
                        }
                    }, 600);
                });
                return boton;
            };

            const accionesImpresion = crearElementoPedido("div", "");
            accionesImpresion.className = "acciones-impresion-pedido";
            accionesImpresion.appendChild(crearBotonImpresion("IMPRIMIR HOJA CARTA", "carta"));
            accionesImpresion.appendChild(crearBotonImpresion("IMPRIMIR TICKET 80 MM", "termico"));
            tarjeta.appendChild(accionesImpresion);

            tarjeta.appendChild(crearElementoPedido(
                "p",
                (pedido.mp_status === "whatsapp" ? "Total del pedido: " : "Total pagado: ") + Number(pedido.total_amount || 0).toLocaleString(
                    "es-MX", { style: "currency", currency: "MXN" }
                ),
                "total-pedido-recibido"
            ));
            if (pedido.payer_email) {
                tarjeta.appendChild(crearElementoPedido("p", "Correo: " + pedido.payer_email));
            }
            tarjeta.appendChild(crearElementoPedido(
                "p",
                pedido.mp_status === "whatsapp" ? "Estado: RECIBIDO POR WHATSAPP · PENDIENTE DE CONFIRMACIÓN" : "Estado: PAGADO Y CONFIRMADO",
                "estado-pedido-confirmado"
            ));

            if (pedido.mp_status === "whatsapp" && !pedido.venta_id) {
                const botonConfirmarPedido = crearElementoPedido("button", "CONFIRMAR PEDIDO Y DESCONTAR INVENTARIO");
                botonConfirmarPedido.type = "button";
                botonConfirmarPedido.addEventListener("click", async () => {
                    botonConfirmarPedido.disabled = true;
                    botonConfirmarPedido.textContent = "CONFIRMANDO...";
                    try {
                        const { data: sesionActual } = await clienteSupabase.auth.getSession();
                        const tokenActual = sesionActual?.session?.access_token;
                        const { data, error } = await clienteSupabase.functions.invoke(
                            "codmar-mercadopago",
                            {
                                body: {
                                    action: "admin_confirm_whatsapp_order",
                                    order_id: pedido.id
                                },
                                headers: { Authorization: "Bearer " + tokenActual }
                            }
                        );
                        if (error) throw error;
                        if (data?.error) throw new Error(data.error);
                        await consultarPedidosRecibidos(true);
                    } catch (error) {
                        console.error("No se pudo confirmar el pedido de WhatsApp:", error);
                        botonConfirmarPedido.disabled = false;
                        botonConfirmarPedido.textContent = "CONFIRMAR PEDIDO Y DESCONTAR INVENTARIO";
                        alert(error.message || "No se pudo confirmar el pedido ni descontar el inventario.");
                    }
                });
                tarjeta.appendChild(botonConfirmarPedido);
            } else if (pedido.mp_status === "whatsapp" && pedido.venta_id) {
                tarjeta.appendChild(crearElementoPedido("p", "Pedido confirmado y descontado del inventario", "pedido-revisado"));
            }

            if (!pedido.admin_revisado_at) {
                const botonRevisado = crearElementoPedido("button", "MARCAR COMO REVISADO");
                botonRevisado.type = "button";
                botonRevisado.addEventListener("click", async () => {
                    botonRevisado.disabled = true;
                    try {
                        const { data: sesionActual } = await clienteSupabase.auth.getSession();
                        const tokenActual = sesionActual?.session?.access_token;
                        const { data, error } = await clienteSupabase.functions.invoke(
                            "codmar-mercadopago",
                            {
                                body: {
                                    action: "admin_mark_order_reviewed",
                                    order_id: pedido.id
                                },
                                headers: { Authorization: "Bearer " + tokenActual }
                            }
                        );
                        if (error) throw error;
                        if (data?.error) throw new Error(data.error);
                        await consultarPedidosRecibidos(true);
                    } catch (error) {
                        console.error("No se pudo marcar el pedido:", error);
                        botonRevisado.disabled = false;
                        alert(error.message || "No se pudo actualizar el pedido.");
                    }
                });
                tarjeta.appendChild(botonRevisado);
            } else {
                tarjeta.appendChild(crearElementoPedido("p", "Revisado", "pedido-revisado"));
            }

            contenidoListaPedidos.appendChild(tarjeta);
        });
    }

    function abrirVentanaPedidosRecibidos() {
        document.getElementById("panel-menu")?.classList.remove("menu-abierto");
        tituloVentanaPedidos.textContent = "Pedidos recibidos";
        ventanaPedidos.hidden = false;
        contenidoListaPedidos.replaceChildren(crearElementoPedido("p", "Cargando pedidos..."));
        consultarPedidosRecibidos(true);
    }

    async function consultarPedidosPorCobrar(mostrarLista = false) {
        try {
            const { data: sesionPedidos } = await clienteSupabase.auth.getSession();
            const tokenPedidos = sesionPedidos?.session?.access_token;
            if (!tokenPedidos) throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
            const { data, error } = await clienteSupabase.functions.invoke(
                "codmar-mercadopago",
                {
                    body: { action: "admin_cash_orders" },
                    headers: { Authorization: "Bearer " + tokenPedidos }
                }
            );
            if (error) throw error;
            if (data?.error) throw new Error(data.error);
            const cantidadPendiente = Number(data?.unread_count || 0);
            if (contadorPedidosPorCobrar) {
                contadorPedidosPorCobrar.textContent = String(cantidadPendiente);
                contadorPedidosPorCobrar.hidden = cantidadPendiente < 1;
            }
            if (mostrarLista) dibujarListaPedidosPorCobrar(data?.orders || []);
            return data;
        } catch (error) {
            console.error("Error al consultar pedidos por cobrar:", error);
            if (mostrarLista) contenidoListaPedidos.replaceChildren(
                crearElementoPedido("p", error.message || "No se pudieron cargar los pedidos por cobrar.")
            );
            return null;
        }
    }

    function dibujarListaPedidosPorCobrar(pedidos) {
        contenidoListaPedidos.replaceChildren();
        if (!pedidos.length) {
            contenidoListaPedidos.appendChild(
                crearElementoPedido("p", "No hay pedidos pendientes de cobro.")
            );
            return;
        }
        pedidos.forEach((pedido) => {
            const tarjeta = document.createElement("article");
            tarjeta.className = "tarjeta-pedido-recibido";
            const encabezado = document.createElement("div");
            encabezado.className = "encabezado-tarjeta-pedido";
            encabezado.appendChild(crearElementoPedido(
                "strong",
                "Pedido " + String(pedido.external_reference || pedido.id).slice(-8).toUpperCase()
            ));
            encabezado.appendChild(crearElementoPedido("span", new Date(pedido.created_at).toLocaleString("es-MX")));
            tarjeta.appendChild(encabezado);
            tarjeta.appendChild(crearElementoPedido("p", "Cliente: " + String(pedido.customer_name || "Sin nombre")));
            tarjeta.appendChild(crearElementoPedido("p", "Teléfono: " + String(pedido.customer_phone || "No proporcionado")));
            const listaArticulos = document.createElement("ul");
            (Array.isArray(pedido.items) ? pedido.items : []).forEach((articulo) => {
                listaArticulos.appendChild(crearElementoPedido(
                    "li",
                    Number(articulo.quantity || 0) + " × " + String(articulo.title || "Producto") + " · " +
                    Number(articulo.subtotal || 0).toLocaleString("es-MX", { style: "currency", currency: "MXN" })
                ));
            });
            tarjeta.appendChild(listaArticulos);
            tarjeta.appendChild(crearElementoPedido(
                "p",
                "Total por cobrar: " + Number(pedido.total_amount || 0).toLocaleString("es-MX", { style: "currency", currency: "MXN" }),
                "total-pedido-recibido"
            ));
            tarjeta.appendChild(crearElementoPedido("p", "Estado: PENDIENTE DE COBRO", "estado-pedido-confirmado"));
            if (!pedido.admin_revisado_at) {
                const revisar = crearElementoPedido("button", "MARCAR COMO REVISADO");
                revisar.type = "button";
                revisar.addEventListener("click", async () => {
                    revisar.disabled = true;
                    try {
                        const { data: sesion } = await clienteSupabase.auth.getSession();
                        const token = sesion?.session?.access_token;
                        const { data, error } = await clienteSupabase.functions.invoke("codmar-mercadopago", {
                            body: { action: "admin_mark_cash_order_reviewed", order_id: pedido.id },
                            headers: { Authorization: "Bearer " + token }
                        });
                        if (error) throw error;
                        if (data?.error) throw new Error(data.error);
                        await consultarPedidosPorCobrar(true);
                    } catch (error) {
                        revisar.disabled = false;
                        alert(error.message || "No se pudo actualizar el pedido.");
                    }
                });
                tarjeta.appendChild(revisar);
            }
            const cobrar = crearElementoPedido("button", "MARCAR COMO COBRADO");
            cobrar.type = "button";
            cobrar.addEventListener("click", async () => {
                if (!confirm("¿Confirmas que recibiste el pago en efectivo de este pedido?")) return;
                cobrar.disabled = true;
                try {
                    const { data: sesion } = await clienteSupabase.auth.getSession();
                    const token = sesion?.session?.access_token;
                    const { data, error } = await clienteSupabase.functions.invoke("codmar-mercadopago", {
                        body: { action: "admin_collect_cash_order", order_id: pedido.id },
                        headers: { Authorization: "Bearer " + token }
                    });
                    if (error) throw error;
                    if (data?.error) throw new Error(data.error);
                    await consultarPedidosPorCobrar(true);
                } catch (error) {
                    cobrar.disabled = false;
                    alert(error.message || "No se pudo marcar el pedido como cobrado.");
                }
            });
            tarjeta.appendChild(cobrar);
            const cancelar = crearElementoPedido("button", "CANCELAR PEDIDO");
            cancelar.type = "button";
            cancelar.addEventListener("click", async () => {
                if (!confirm("¿Confirmas que deseas cancelar este pedido?")) return;
                cancelar.disabled = true;
                try {
                    const { data: sesion } = await clienteSupabase.auth.getSession();
                    const token = sesion?.session?.access_token;
                    const { data, error } = await clienteSupabase.functions.invoke("codmar-mercadopago", {
                        body: { action: "admin_cancel_cash_order", order_id: pedido.id },
                        headers: { Authorization: "Bearer " + token }
                    });
                    if (error) throw error;
                    if (data?.error) throw new Error(data.error);
                    await consultarPedidosPorCobrar(true);
                } catch (error) {
                    cancelar.disabled = false;
                    alert(error.message || "No se pudo cancelar el pedido.");
                }
            });
            tarjeta.appendChild(cancelar);
            contenidoListaPedidos.appendChild(tarjeta);
        });
    }

    function abrirVentanaPedidosPorCobrar() {
        document.getElementById("panel-menu")?.classList.remove("menu-abierto");
        tituloVentanaPedidos.textContent = "Pedidos por cobrar";
        ventanaPedidos.hidden = false;
        contenidoListaPedidos.replaceChildren(crearElementoPedido("p", "Cargando pedidos por cobrar..."));
        consultarPedidosPorCobrar(true);
    }

    botonPedidosRecibidos?.addEventListener("click", abrirVentanaPedidosRecibidos);
    cerrarVentanaPedidos?.addEventListener("click", () => { ventanaPedidos.hidden = true; });
    ventanaPedidos.addEventListener("click", (evento) => {
        if (evento.target === ventanaPedidos) ventanaPedidos.hidden = true;
    });
    actualizarListaPedidos?.addEventListener("click", async () => {
        const boton = actualizarListaPedidos;
        const textoOriginal = boton.textContent;
        boton.disabled = true;
        boton.textContent = "ACTUALIZANDO...";
        try {
            if (tituloVentanaPedidos.textContent === "Pedidos recibidos") {
                await consultarPedidosRecibidos(true);
            } else if (tituloVentanaPedidos.textContent === "Pedidos por cobrar") {
                await consultarPedidosPorCobrar(true);
            }
        } finally {
            boton.disabled = false;
            boton.textContent = textoOriginal;
        }
    });



    consultarPedidosRecibidos(false);
    // Actualizar automáticamente el contador y la lista abierta de pedidos.
    window.setInterval(() => {
        consultarPedidosRecibidos(!ventanaPedidos.hidden);
    }, 5000);

    const enlaceTiendaNegocio = document.getElementById("boton-abrir-tienda");
    if (datosNegocioActual?.slug && enlaceTiendaNegocio) {
        enlaceTiendaNegocio.href = "tienda.html?negocio=" + encodeURIComponent(datosNegocioActual.slug);
        enlaceTiendaNegocio.textContent = "Mi tienda pública";
        enlaceTiendaNegocio.title = "Abrir y compartir la tienda pública de este negocio";
        enlaceTiendaNegocio.setAttribute("aria-label", "Abrir tienda pública de " + (datosNegocioActual.nombre_comercial || "este negocio"));
    }

    console.log("CLIENTE ACTUAL:", clienteId);

    // =============================================
    // ACTUALIZAR PRECIOS DE PRODUCTOS EXISTENTES
    // =============================================
    const ventanaActualizarPrecios = document.getElementById("formulario-actualizar-precios");
    const botonCerrarActualizarPrecios = document.getElementById("cerrar-actualizar-precios");
    const productoSeleccionadoPrecio = document.getElementById("producto-seleccionado-precio");
    const campoPrecioPublicoEditar = document.getElementById("precio-publico-editar");
    const campoPrecioCodmarEditar = document.getElementById("precio-codmar-editar");
    const campoPrecioCostoEditar = document.getElementById("precio-costo-editar");
    const botonGuardarPrecios = document.getElementById("guardar-precios-producto");
    const mensajeActualizarPrecios = document.getElementById("mensaje-actualizar-precios");
    let productoPrecioSeleccionado = null;
    const formatoPrecioActualizar = new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    });

    function cerrarVentanaActualizarPrecios() {
        ventanaActualizarPrecios?.classList.remove("formulario-abierto");
        productoPrecioSeleccionado = null;
        if (productoSeleccionadoPrecio) productoSeleccionadoPrecio.textContent = "Toca la foto del medicamento que deseas actualizar.";
        if (campoPrecioPublicoEditar) campoPrecioPublicoEditar.value = "";
        if (campoPrecioCodmarEditar) campoPrecioCodmarEditar.value = "";
        if (campoPrecioCostoEditar) campoPrecioCostoEditar.value = "";
        if (mensajeActualizarPrecios) mensajeActualizarPrecios.textContent = "";
    }

    function abrirVentanaActualizarPrecios() {
        panelMenu?.classList.remove("menu-abierto");
        formularioCategorias?.classList.remove("formulario-abierto");
        ventanaActualizarPrecios?.classList.add("formulario-abierto");
    }

    botonCerrarActualizarPrecios?.addEventListener("click", cerrarVentanaActualizarPrecios);

    // Permitir mover únicamente la ventana de Actualizar precio
    // arrastrando su encabezado, con mouse o pantalla táctil.
    (function habilitarArrastreActualizarPrecios() {
        if (!ventanaActualizarPrecios) return;
        const encabezado = ventanaActualizarPrecios.querySelector("h2");
        if (!encabezado || encabezado.dataset.arrastreConfigurado === "si") return;
        encabezado.dataset.arrastreConfigurado = "si";

        let arrastrando = false;
        let inicioX = 0;
        let inicioY = 0;
        let origenLeft = 0;
        let origenTop = 0;

        encabezado.addEventListener("pointerdown", function (evento) {
            if (evento.button !== undefined && evento.button !== 0) return;
            if (!ventanaActualizarPrecios.classList.contains("formulario-abierto")) return;

            const rect = ventanaActualizarPrecios.getBoundingClientRect();
            arrastrando = true;
            inicioX = evento.clientX;
            inicioY = evento.clientY;
            origenLeft = rect.left;
            origenTop = rect.top;

            ventanaActualizarPrecios.style.setProperty("left", rect.left + "px", "important");
            ventanaActualizarPrecios.style.setProperty("top", rect.top + "px", "important");
            ventanaActualizarPrecios.style.setProperty("right", "auto", "important");
            ventanaActualizarPrecios.style.setProperty("bottom", "auto", "important");
            ventanaActualizarPrecios.style.setProperty("transform", "none", "important");

            encabezado.setPointerCapture?.(evento.pointerId);
            evento.preventDefault();
        });

        encabezado.addEventListener("pointermove", function (evento) {
            if (!arrastrando) return;
            const rect = ventanaActualizarPrecios.getBoundingClientRect();
            const maxLeft = Math.max(0, window.innerWidth - rect.width);
            const maxTop = Math.max(0, window.innerHeight - rect.height);
            const nuevoLeft = Math.min(maxLeft, Math.max(0, origenLeft + evento.clientX - inicioX));
            const nuevoTop = Math.min(maxTop, Math.max(0, origenTop + evento.clientY - inicioY));
            ventanaActualizarPrecios.style.setProperty("left", nuevoLeft + "px", "important");
            ventanaActualizarPrecios.style.setProperty("top", nuevoTop + "px", "important");
        });

        function terminarArrastre() {
            arrastrando = false;
        }
        encabezado.addEventListener("pointerup", terminarArrastre);
        encabezado.addEventListener("pointercancel", terminarArrastre);
        window.addEventListener("resize", function () {
            if (!ventanaActualizarPrecios.classList.contains("formulario-abierto")) return;
            const rect = ventanaActualizarPrecios.getBoundingClientRect();
            const left = Math.min(Math.max(0, rect.left), Math.max(0, window.innerWidth - rect.width));
            const top = Math.min(Math.max(0, rect.top), Math.max(0, window.innerHeight - rect.height));
            ventanaActualizarPrecios.style.setProperty("left", left + "px", "important");
            ventanaActualizarPrecios.style.setProperty("top", top + "px", "important");
        });
    })();


    botonGuardarPrecios?.addEventListener("click", async function () {
        mensajeActualizarPrecios.textContent = "";

        if (!productoPrecioSeleccionado) {
            mensajeActualizarPrecios.textContent = "Primero toca la foto del medicamento que deseas actualizar.";
            return;
        }

        const precioPublico = Number(campoPrecioPublicoEditar.value);
        const precioCodmar = Number(campoPrecioCodmarEditar.value);
        const costoTexto = campoPrecioCostoEditar?.value.trim() || "";
        const precioCosto = costoTexto === "" ? null : Number(costoTexto);

        if (campoPrecioPublicoEditar.value.trim() === "" ||
            campoPrecioCodmarEditar.value.trim() === "" ||
            !Number.isFinite(precioPublico) ||
            !Number.isFinite(precioCodmar) ||
            precioPublico < 0 ||
            precioCodmar < 0) {
            mensajeActualizarPrecios.textContent = "Escribe el precio público y el precio CODMAR con cantidades válidas, iguales o mayores que cero.";
            return;
        }

        if (costoTexto !== "" && (!Number.isFinite(precioCosto) || precioCosto < 0)) {
            mensajeActualizarPrecios.textContent = "El precio de costo debe ser una cantidad válida, igual o mayor que cero.";
            campoPrecioCostoEditar.focus();
            return;
        }

        if (precioCodmar > precioPublico) {
            mensajeActualizarPrecios.textContent = "El precio CODMAR no puede ser mayor al precio público.";
            return;
        }

        botonGuardarPrecios.disabled = true;
        mensajeActualizarPrecios.textContent = "Guardando precios...";

        try {
            const datosPreciosActualizar = {
                precio_publico: precioPublico,
                precio_codmar: precioCodmar
            };
            // El costo es opcional: si queda vacío, conserva el costo previamente registrado.
            if (costoTexto !== "") {
                datosPreciosActualizar.precio_costo = precioCosto;
            }

            const { data, error } = await clienteSupabase
                .from("catalogo_codmar")
                .update(datosPreciosActualizar)
                .eq("id", productoPrecioSeleccionado.id)
                .eq("cliente_id", clienteId)
                .eq("activo", true)
                .select("id,nombre,presentacion,precio_publico,precio_codmar,precio_costo")
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                throw new Error("No se actualizó ningún producto. Verifica que siga activo y pertenezca a este negocio.");
            }

            productoPrecioSeleccionado = { ...productoPrecioSeleccionado, ...data };
            campoPrecioPublicoEditar.value = Number(data.precio_publico).toFixed(2);
            campoPrecioCodmarEditar.value = Number(data.precio_codmar).toFixed(2);
            if (campoPrecioCostoEditar) {
                campoPrecioCostoEditar.value = data.precio_costo === null || data.precio_costo === undefined
                    ? ""
                    : Number(data.precio_costo).toFixed(2);
            }
            productoSeleccionadoPrecio.textContent = data.nombre +
                (data.presentacion ? " · " + data.presentacion : "") +
                " · Precios actualizados";

            mensajeActualizarPrecios.textContent = "¡Precios actualizados correctamente!";
            await cargarMedicamentosCatalogo();
        } catch (error) {
            console.error("Error al actualizar precios:", error);
            const detalleError = error?.hint || error?.details || error?.message || "Error desconocido.";
            mensajeActualizarPrecios.textContent = "No se pudieron guardar los precios. " + detalleError;
        } finally {
            botonGuardarPrecios.disabled = false;
        }
    });



// CARRITO DE COMPRAS CODMAR
console.log("CLIENTE ACTUAL:", clienteId);


    /* ================================================= */
/*       CARGAR MEDICAMENTOS DEL NEGOCIO ACTUAL       */
/* ================================================= */

let terminoBusquedaCatalogo = "";
let temporizadorBusquedaCatalogo = null;
let secuenciaCargaCatalogo = 0;
let categoriaSeleccionadaAdministracion = "";
let modoSeleccionBorradoAdministracion = false;
const productosSeleccionadosAdministracion = new Map();

function normalizarCategoriaAdministracion(categoria) {
    return String(categoria || "")
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es");
}

function obtenerCategoriasMenuAdministracion() {
    const categoriasPorNombre = new Map();

    (Array.isArray(categorias) ? categorias : []).forEach(function (categoriaOriginal) {
        const categoria = String(categoriaOriginal || "").trim();
        const clave = normalizarCategoriaAdministracion(categoria);

        if (!clave || clave === "todos") return;

        let opcion = categoriasPorNombre.get(clave);
        if (!opcion) {
            const nombre = clave === "medicamentos"
                ? "Medicamentos"
                : clave === "medicamentos similares"
                    ? "Medicamentos similares"
                    : categoria;
            opcion = { clave, nombre, valores: [] };
            categoriasPorNombre.set(clave, opcion);
        }

        if (!opcion.valores.includes(categoria)) {
            opcion.valores.push(categoria);
        }
    });

    return [...categoriasPorNombre.values()];
}

function escaparPatronCategoriaAdministracion(valor) {
    return String(valor || "").replace(/[\\%_]/g, "\\$&");
}

function actualizarBotonBorradoSeleccionadoAdministracion() {
    const cantidad = productosSeleccionadosAdministracion.size;
    document.querySelectorAll(".boton-borrar-seleccionados-admin").forEach(function (boton) {
        boton.textContent = "BORRAR SELECCIONADOS (" + cantidad + ")";
        boton.disabled = cantidad === 0;
    });
}

async function eliminarProductosSeleccionadosAdministracion(opcion, boton) {
    if (!opcion || !boton || productosSeleccionadosAdministracion.size === 0) return;

    const seleccionados = [...productosSeleccionadosAdministracion.values()];
    const nombresSeleccionados = seleccionados.slice(0, 8)
        .map(producto => "• " + (producto.nombre || "Producto sin nombre"))
        .join("\n");
    const detalleAdicional = seleccionados.length > 8
        ? "\n…y " + (seleccionados.length - 8) + " productos más."
        : "";

    const confirmar = window.confirm(
        "Vas a eliminar " + seleccionados.length + " productos seleccionados de «" + opcion.nombre + "»:\n\n" +
        nombresSeleccionados + detalleAdicional +
        "\n\nEsta acción no se puede deshacer. ¿Deseas continuar?"
    );
    if (!confirmar) return;

    const tamanoLoteBorrado = 100;
    const idsEliminados = new Set();
    let errorBorrado = null;
    let errorImagenes = false;
    boton.disabled = true;

    try {
        const listaSeleccionada = seleccionados;
        for (let inicio = 0; inicio < listaSeleccionada.length; inicio += tamanoLoteBorrado) {
            const lote = listaSeleccionada.slice(inicio, inicio + tamanoLoteBorrado);
            boton.textContent = "BORRANDO " + idsEliminados.size + " DE " + seleccionados.length + "…";

            const { data, error } = await clienteSupabase
                .from("catalogo_codmar")
                .delete()
                .in("id", lote.map(producto => producto.id))
                .eq("cliente_id", clienteId)
                .select("id");

            if (error) {
                errorBorrado = error;
                break;
            }

            (data || []).forEach(producto => idsEliminados.add(producto.id));
        }

        const rutasImagen = [...new Set(seleccionados
            .filter(producto => idsEliminados.has(producto.id) && producto.imagen_path)
            .map(producto => producto.imagen_path))];

        for (let inicio = 0; inicio < rutasImagen.length; inicio += tamanoLoteBorrado) {
            const loteRutas = rutasImagen.slice(inicio, inicio + tamanoLoteBorrado);
            const { data: referencias, error: errorReferencias } = await clienteSupabase
                .from("catalogo_codmar")
                .select("imagen_path")
                .eq("cliente_id", clienteId)
                .in("imagen_path", loteRutas);

            if (errorReferencias) {
                errorImagenes = true;
                continue;
            }

            const rutasEnUso = new Set((referencias || []).map(producto => producto.imagen_path));
            const rutasSinUso = loteRutas.filter(ruta => !rutasEnUso.has(ruta));
            if (!rutasSinUso.length) continue;

            const { error: errorEliminarImagen } = await clienteSupabase.storage
                .from("imagenes")
                .remove(rutasSinUso);
            if (errorEliminarImagen) errorImagenes = true;
        }

        idsEliminados.forEach(id => productosSeleccionadosAdministracion.delete(id));
        actualizarBotonBorradoSeleccionadoAdministracion();
        await cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);

        if (errorBorrado) {
            alert("Se eliminaron " + idsEliminados.size + " de " + seleccionados.length +
                " productos. El resto no se pudo borrar: " + (errorBorrado.message || "error desconocido."));
        } else if (errorImagenes) {
            alert("Se eliminaron " + idsEliminados.size + " productos, pero algunas fotografías no se pudieron limpiar.");
        } else {
            alert("Se eliminaron " + idsEliminados.size + " productos seleccionados.");
        }
    } catch (error) {
        console.error("Error al eliminar productos seleccionados:", error);
        await cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);
        alert("No se pudo completar el borrado: " + (error.message || "error desconocido."));
    } finally {
        if (boton.isConnected) {
            boton.disabled = false;
            actualizarBotonBorradoSeleccionadoAdministracion();
        }
    }
}


async function mostrarHistorialVentasAdministracion(contenedor) {
    if (!contenedor) return;
    contenedor.replaceChildren();

    const seccion = document.createElement("section");
    seccion.className = "catalogo-medicamentos-codmar historial-ventas-administracion";
    seccion.style.cssText = "width:100%;max-width:1200px;margin:0 auto;padding:0 16px 20px;box-sizing:border-box;";
    contenedor.style.zIndex = "800";

    const zonaFija = document.createElement("div");
    zonaFija.style.cssText = "position:fixed;top:101px;left:0;width:100vw;z-index:900;background:#fff;padding:8px 16px 10px;box-sizing:border-box;box-shadow:0 4px 8px rgba(0,0,0,.10);";
    // En celular, el encabezado debe ocupar espacio normal para no tapar la tabla.
    const vistaMovilInventario = window.matchMedia("(max-width: 768px)").matches;
    if (vistaMovilInventario) {
        zonaFija.style.position = "relative";
        zonaFija.style.top = "auto";
        zonaFija.style.left = "auto";
        zonaFija.style.width = "100%";
    }
    const encabezado = document.createElement("div");
    encabezado.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#fff;padding:12px 0;border-bottom:1px solid #e5e5e5;";
    const titulo = document.createElement("h2");
    titulo.textContent = "HISTORIAL DE VENTAS";
    const acciones = document.createElement("div");
    acciones.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";
    const regresar = document.createElement("button");
    regresar.type = "button";
    regresar.textContent = "REGRESAR A VENTAS";
    regresar.addEventListener("click", () => mostrarVentasMostradorAdministracion(contenedor));
    const actualizar = document.createElement("button");
    actualizar.type = "button";
    actualizar.textContent = "ACTUALIZAR";
    const limpiarPantalla = document.createElement("button");
    limpiarPantalla.type = "button";
    limpiarPantalla.textContent = "LIMPIAR PANTALLA";
    acciones.append(regresar, actualizar, limpiarPantalla);
    encabezado.style.cssText = "display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:14px;margin-bottom:18px;padding:0 0 16px;border-bottom:1px solid #dce4ef;";
    acciones.style.cssText = "display:flex;flex-direction:row;justify-content:flex-start;align-items:center;gap:8px;flex-wrap:wrap;width:100%;";
    encabezado.append(titulo, acciones);
    zonaFija.appendChild(encabezado);

    const buscar = document.createElement("input");
    buscar.className = "pos-ventas-buscar";
    buscar.type = "search";
    buscar.placeholder = "Buscar por folio, cliente o forma de pago...";
    buscar.setAttribute("aria-label", "Buscar en historial de ventas");
    buscar.style.cssText = "width:100%;max-width:520px;margin:12px 0 4px;padding:10px;border:1px solid #ccc;border-radius:7px;box-sizing:border-box;";
    zonaFija.appendChild(buscar);

    const espacio = document.createElement("div");
    espacio.setAttribute("aria-hidden", "true");
    espacio.style.height = "0px";
    const contenido = document.createElement("div");
    contenido.style.cssText = "position:relative;z-index:1;background:#fff;padding-top:12px;";
    const tituloDetalle = document.createElement("h3");
    tituloDetalle.className = "inventario-subtitulo inventario-subtitulo-detalle";
    tituloDetalle.textContent = "DETALLE DEL INVENTARIO";
    const estado = document.createElement("p");
    estado.className = "pos-ventas-estado";
    estado.setAttribute("role", "status");
    estado.textContent = "Consultando ventas registradas...";
    const lista = document.createElement("div");
    lista.style.cssText = "display:grid;grid-template-columns:1fr;gap:10px;";
    limpiarPantalla.addEventListener("click", () => {
        buscar.value = "";
        lista.replaceChildren();
        estado.textContent = "";
    });
    contenido.append(estado, lista);
    seccion.append(zonaFija, espacio, contenido);
    contenedor.appendChild(seccion);

    const ajustarEspacio = () => { espacio.style.height = zonaFija.offsetHeight + "px"; };
    ajustarEspacio();
    if (typeof ResizeObserver !== "undefined") {
        const observador = new ResizeObserver(ajustarEspacio);
        observador.observe(zonaFija);
        seccion._observadorHistorialVentas = observador;
    }
    window.addEventListener("resize", ajustarEspacio);

    const moneda = valor => Number(valor || 0).toLocaleString("es-MX", { style:"currency", currency:"MXN" });
    const fecha = valor => {
        const d = new Date(valor);
        return Number.isNaN(d.getTime()) ? "Fecha no disponible" : d.toLocaleString("es-MX");
    };
    let ventas = [];

    function dibujarHistorial() {
        lista.replaceChildren();
        const termino = String(buscar.value || "").trim().toLocaleLowerCase("es");
        const filtradas = ventas.filter(venta => [
            venta.folio, venta.cliente_nombre, venta.forma_pago, venta.estado, venta.canal
        ].some(valor => String(valor || "").toLocaleLowerCase("es").includes(termino)));
        if (!filtradas.length) {
            const vacio = document.createElement("p");
            vacio.textContent = ventas.length ? "No hay ventas que coincidan con la búsqueda." : "Todavía no hay ventas registradas.";
            lista.appendChild(vacio);
            return;
        }

        filtradas.forEach(venta => {
            const tarjeta = document.createElement("article");
            tarjeta.style.cssText = "border:1px solid #ddd;border-radius:9px;padding:12px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.05);";
            const fila = document.createElement("div");
            fila.style.cssText = "display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;";
            const datos = document.createElement("div");
            const folio = document.createElement("strong");
            folio.textContent = "Folio: " + String(venta.folio || venta.id || "").slice(-12).toUpperCase();
            const detalleFecha = document.createElement("p");
            detalleFecha.textContent = fecha(venta.creado_en);
            detalleFecha.style.cssText = "margin:5px 0;color:#555;";
            const cliente = document.createElement("p");
            cliente.textContent = "Cliente: " + (venta.cliente_nombre || "Venta de mostrador");
            cliente.style.margin = "5px 0";
            const pago = document.createElement("p");
            pago.textContent = "Forma de pago: " + (venta.forma_pago || "No especificada");
            pago.style.margin = "5px 0";
            datos.append(folio, detalleFecha, cliente, pago);
            const resumen = document.createElement("div");
            resumen.style.cssText = "text-align:right;min-width:130px;";
            const total = document.createElement("strong");
    total.className = "pos-ventas-total";
            total.textContent = moneda(venta.total);
            total.style.cssText = "font-size:19px;";
            const estadoVenta = document.createElement("p");
            estadoVenta.textContent = String(venta.estado || "confirmada").toUpperCase();
            estadoVenta.style.cssText = "margin:5px 0;color:#16836f;font-weight:700;";
            resumen.append(total, estadoVenta);
            fila.append(datos, resumen);
            const botonDetalle = document.createElement("button");
            botonDetalle.type = "button";
            botonDetalle.textContent = "VER PRODUCTOS DE LA VENTA";
            botonDetalle.style.cssText = "margin-top:10px;padding:9px 13px;border:0;border-radius:7px;background:#159c96;color:#fff;font-weight:700;cursor:pointer;";
            const panelDetalle = document.createElement("div");
            panelDetalle.hidden = true;
            panelDetalle.style.cssText = "margin-top:12px;padding-top:10px;border-top:1px solid #e5e5e5;overflow-x:auto;";
            botonDetalle.addEventListener("click", async () => {
                if (!panelDetalle.hidden) {
                    panelDetalle.hidden = true;
                    botonDetalle.textContent = "VER PRODUCTOS DE LA VENTA";
                    return;
                }
                botonDetalle.disabled = true;
                botonDetalle.textContent = "CONSULTANDO...";
                try {
                    const { data, error } = await clienteSupabase
                        .from("ventas_detalle_codmar")
                        .select("producto_nombre,codigo_barras,cantidad,precio_venta,importe")
                        .eq("cliente_id", clienteId)
                        .eq("venta_id", venta.id)
                        .order("id", { ascending:true });
                    if (error) throw error;
                    panelDetalle.replaceChildren();
                    if (!Array.isArray(data) || !data.length) {
                        const sinProductos = document.createElement("p");
                        sinProductos.textContent = "No se encontraron productos asociados a esta venta.";
                        panelDetalle.appendChild(sinProductos);
                    } else {
                        const tabla = document.createElement("table");
                        tabla.style.cssText = "width:100%;min-width:480px;border-collapse:collapse;text-align:left;";
                        const encabezadoTabla = document.createElement("tr");
                        ["Producto","Cantidad","Precio","Importe"].forEach(texto => {
                            const th = document.createElement("th");
                            th.textContent = texto;
                            th.style.cssText = "padding:8px;background:#f5f7f7;border-bottom:1px solid #ddd;";
                            encabezadoTabla.appendChild(th);
                        });
                        const thead = document.createElement("thead");
                        thead.appendChild(encabezadoTabla);
                        const tbody = document.createElement("tbody");
                        data.forEach(item => {
                            const tr = document.createElement("tr");
                            [
                                item.producto_nombre + (item.codigo_barras ? " · EAN " + item.codigo_barras : ""),
                                String(item.cantidad),
                                moneda(item.precio_venta),
                                moneda(item.importe)
                            ].forEach((valor, indice) => {
                                const td = document.createElement("td");
                                td.textContent = valor;
                                td.style.cssText = "padding:8px;border-bottom:1px solid #eee;" + (indice > 0 ? "white-space:nowrap;" : "");
                                tr.appendChild(td);
                            });
                            tbody.appendChild(tr);
                        });
                        tabla.append(thead, tbody);
                        panelDetalle.appendChild(tabla);
                        const totalDetalle = document.createElement("p");
                        totalDetalle.textContent = "TOTAL: " + moneda(venta.total);
                        totalDetalle.style.cssText = "text-align:right;font-size:18px;font-weight:700;margin:12px 4px;";
                        panelDetalle.appendChild(totalDetalle);
                    }
                    panelDetalle.hidden = false;
                    botonDetalle.textContent = "OCULTAR PRODUCTOS";
                } catch (error) {
                    estado.textContent = "No se pudo consultar el detalle: " + (error.message || "Error desconocido.");
                } finally {
                    botonDetalle.disabled = false;
                }
            });
            const botonImprimir = document.createElement("button");
            botonImprimir.type = "button";
            botonImprimir.textContent = "IMPRIMIR TICKET 80 MM";
            botonImprimir.style.cssText = "margin:10px 0 0 8px;padding:9px 13px;border:1px solid #159c96;border-radius:7px;background:#fff;color:#137f7a;font-weight:700;cursor:pointer;";
            botonImprimir.addEventListener("click", async () => {
                botonImprimir.disabled = true;
                botonImprimir.textContent = "PREPARANDO TICKET...";
                try {
                    const { data: productosTicket, error: errorTicket } = await clienteSupabase
                        .from("ventas_detalle_codmar")
                        .select("producto_nombre,codigo_barras,cantidad,precio_venta,importe")
                        .eq("cliente_id", clienteId)
                        .eq("venta_id", venta.id)
                        .order("id", { ascending:true });
                    if (errorTicket) throw errorTicket;
                    if (!Array.isArray(productosTicket) || !productosTicket.length) {
                        alert("Esta venta no tiene productos para imprimir.");
                        return;
                    }

                    const escaparTicket = valor => String(valor ?? "").replace(/[&<>"']/g, caracter => ({
                        "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
                    })[caracter]);
                    const sumaProductosTicket = productosTicket.reduce((suma, item) => {
                        const importe = Number(item.importe);
                        const calculado = Number(item.cantidad || 0) * Number(item.precio_venta || 0);
                        return suma + (Number.isFinite(importe) && importe > 0 ? importe : calculado);
                    }, 0);
                    const subtotalTicket = Number(venta.subtotal) > 0 ? Number(venta.subtotal) : sumaProductosTicket;
                    const descuentoTicket = Number(venta.descuento) || 0;
                    const totalTicket = Number(venta.total) > 0 ? Number(venta.total) : Math.max(0, subtotalTicket - descuentoTicket);
                    const filasTicket = productosTicket.map(item => (
                        "<tr><td class='producto'>" + escaparTicket(item.producto_nombre) +
                        "</td><td class='cantidad'>" + escaparTicket(item.cantidad) +
                        "</td><td class='unitario'>" + escaparTicket(moneda(item.precio_venta)) +
                        "</td><td class='importe'>" + escaparTicket(moneda(item.importe)) + "</td></tr>"
                    )).join("");
                    const ventanaTicket = window.open("", "_blank", "width=420,height=700");
                    if (!ventanaTicket) {
                        alert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes para CODMAR.");
                        return;
                    }
                    const folioTicket = escaparTicket(venta.folio || String(venta.id).slice(-12).toUpperCase());
                    const fechaTicket = escaparTicket(fecha(venta.creado_en));
                    const clienteTicket = escaparTicket(venta.cliente_nombre || "Venta de mostrador");
                    const pagoTicket = escaparTicket(venta.forma_pago || "No especificada");
                    ventanaTicket.document.open();
                    ventanaTicket.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ticket ${folioTicket}</title><style>
                        @page{size:80mm auto;margin:0}
                        *{box-sizing:border-box}
                        html,body{width:80mm;margin:0;padding:0;background:#fff;color:#111;font:12px Arial,sans-serif}
                        body{padding:4mm}
                        .ticket{width:72mm;margin:0 auto}
                        h2{text-align:center;font-size:26px;letter-spacing:2px;font-weight:800;margin:0 0 10px}
                        .centro{text-align:center;margin:3px 0}
                        .linea{border-top:1px dashed #333;margin:9px 0}
                        table{width:100%;border-collapse:collapse;table-layout:fixed}
                        th{font-size:9px;text-align:left;padding:4px 1px;border-bottom:1px solid #777;vertical-align:bottom}
                        td{padding:5px 1px;vertical-align:top;font-size:10px;overflow-wrap:anywhere}
                        .producto{width:36%;font-size:10px}
                        .cantidad{width:10%;text-align:center;white-space:nowrap}
                        .unitario{width:25%;text-align:right;white-space:nowrap}
                        .importe{text-align:right;width:29%;white-space:nowrap}
                        .totales p{display:flex;justify-content:space-between;margin:5px 0}
                        .total{font-size:17px;font-weight:bold}
                        .gracias{text-align:center;margin-top:14px}
                        @media screen{body{margin:12px auto;box-shadow:0 0 5px #aaa}}
                    </style></head><body><main class="ticket">
                        <h2>CODMAR</h2>
                        <div class="linea"></div>
                        <p>Folio: <strong>${folioTicket}</strong></p>
                        <p>Fecha: ${fechaTicket}</p>
                        <p>Cliente: ${clienteTicket}</p>
                        <p>Forma de pago: ${pagoTicket}</p>
                        <div class="linea"></div>
                        <table><thead><tr><th>Producto</th><th>Cant.</th><th>Precio unit.</th><th>Importe</th></tr></thead><tbody>${filasTicket}</tbody></table>
                        <div class="linea"></div>
                        <div class="totales">
                            <p><span>Subtotal</span><span>${escaparTicket(moneda(subtotalTicket))}</span></p>
                            <p><span>Descuento</span><span>${escaparTicket(moneda(descuentoTicket))}</span></p>
                            <p class="total"><span>TOTAL</span><span>${escaparTicket(moneda(totalTicket))}</span></p>
                        </div>
                        <div class="linea"></div>
                        <p class="gracias">Gracias por su compra</p>
                    </main><script>window.onload=function(){setTimeout(function(){window.focus();window.print();},250);};<\/script></body></html>`);
                    ventanaTicket.document.close();
                } catch (error) {
                    console.error("Error al preparar ticket de venta:", error);
                    alert("No se pudo preparar el ticket: " + (error.message || "Error desconocido."));
                } finally {
                    botonImprimir.disabled = false;
                    botonImprimir.textContent = "IMPRIMIR TICKET 80 MM";
                }
            });
            const botonCarta = document.createElement("button");
            botonCarta.type = "button";
            botonCarta.textContent = "IMPRIMIR COMPROBANTE CARTA";
            botonCarta.style.cssText = "margin:10px 0 0 8px;padding:9px 13px;border:1px solid #159c96;border-radius:7px;background:#fff;color:#137f7a;font-weight:700;cursor:pointer;";
            botonCarta.addEventListener("click", async () => {
                botonCarta.disabled = true;
                botonCarta.textContent = "PREPARANDO COMPROBANTE...";
                try {
                    const { data: productosCarta, error: errorCarta } = await clienteSupabase
                        .from("ventas_detalle_codmar")
                        .select("producto_nombre,codigo_barras,cantidad,precio_venta,importe")
                        .eq("cliente_id", clienteId)
                        .eq("venta_id", venta.id)
                        .order("id", { ascending:true });
                    if (errorCarta) throw errorCarta;
                    if (!Array.isArray(productosCarta) || !productosCarta.length) {
                        alert("Esta venta no tiene productos para imprimir.");
                        return;
                    }
                    const escaparCarta = valor => String(valor ?? "").replace(/[&<>"']/g, caracter => ({
                        "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
                    })[caracter]);
                    const sumaCarta = productosCarta.reduce((suma, item) => {
                        const importe = Number(item.importe);
                        const calculado = Number(item.cantidad || 0) * Number(item.precio_venta || 0);
                        return suma + (Number.isFinite(importe) && importe > 0 ? importe : calculado);
                    }, 0);
                    const subtotalCarta = Number(venta.subtotal) > 0 ? Number(venta.subtotal) : sumaCarta;
                    const descuentoCarta = Number(venta.descuento) || 0;
                    const totalCarta = Number(venta.total) > 0 ? Number(venta.total) : Math.max(0, subtotalCarta - descuentoCarta);
                    const filasCarta = productosCarta.map(item => (
                        "<tr><td>" + escaparCarta(item.producto_nombre) + "</td><td class='cantidad'>" +
                        escaparCarta(item.cantidad) + "</td><td class='numero'>" +
                        escaparCarta(moneda(item.precio_venta)) + "</td><td class='numero'>" +
                        escaparCarta(moneda(item.importe)) + "</td></tr>"
                    )).join("");
                    const ventanaCarta = window.open("", "_blank", "width=900,height=900");
                    if (!ventanaCarta) {
                        alert("El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes para CODMAR.");
                        return;
                    }
                    const folioCarta = escaparCarta(venta.folio || String(venta.id).slice(-12).toUpperCase());
                    const fechaCarta = escaparCarta(fecha(venta.creado_en));
                    const clienteCarta = escaparCarta(venta.cliente_nombre || "Venta de mostrador");
                    const pagoCarta = escaparCarta(venta.forma_pago || "No especificada");
                    ventanaCarta.document.open();
                    ventanaCarta.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Comprobante CODMAR ${folioCarta}</title><style>
                        @page{size:letter;margin:14mm}
                        *{box-sizing:border-box}
                        html,body{margin:0;padding:0;background:#fff;color:#17212b;font:12px Arial,sans-serif}
                        .hoja{width:100%;max-width:182mm;margin:0 auto}
                        header{padding:0 0 12px;margin-bottom:22px}
                        h1{text-align:center;font-size:30px;letter-spacing:3px;margin:0;font-weight:800;color:#123b3a}
                        .subtitulo{text-align:center;font-size:13px;margin:5px 0 0;color:#52616b;letter-spacing:1px}
                        .datos{display:grid;grid-template-columns:1fr 1fr;gap:10px 28px;margin:0 0 22px}
                        .dato{padding:8px 0;border-bottom:1px solid #e2e8f0}
                        .etiqueta{font-size:10px;text-transform:uppercase;color:#64748b;display:block;margin-bottom:4px}
                        .valor{font-size:12px;font-weight:600}
                        table{width:100%;border-collapse:collapse;table-layout:fixed}
                        thead{display:table-header-group}
                        th{background:#eef5f5;color:#183b3a;font-size:11px;text-align:left;padding:11px 9px}
                        td{padding:10px 9px;border-bottom:1px solid #dce3e8;vertical-align:top;font-size:11px;overflow-wrap:anywhere}
                        th:first-child,td:first-child{width:52%}
                        th:nth-child(2),td:nth-child(2){width:10%;text-align:center}
                        th:nth-child(3),td:nth-child(3){width:19%;text-align:right;white-space:nowrap}
                        th:nth-child(4),td:nth-child(4){width:19%;text-align:right;white-space:nowrap}
                        .resumen{width:75mm;margin:22px 0 0 auto}
                        .resumen p{display:flex;justify-content:space-between;margin:9px 0;padding-bottom:7px;border-bottom:1px solid #e2e8f0}
                        .total{font-size:17px;font-weight:800;padding-top:12px}
                        .gracias{text-align:center;margin-top:48px;padding-top:15px;border-top:1px solid #dce3e8;color:#52616b;font-size:12px}
                        @media screen{body{background:#e9eef2;padding:18px}.hoja{background:#fff;padding:18mm;box-shadow:0 2px 12px #0002}}
                    </style></head><body><main class="hoja">
                        <header><h1>CODMAR</h1></header>
                        <section class="datos">
                            <div class="dato"><span class="etiqueta">Folio</span><span class="valor">${folioCarta}</span></div>
                            <div class="dato"><span class="etiqueta">Fecha</span><span class="valor">${fechaCarta}</span></div>
                            <div class="dato"><span class="etiqueta">Cliente</span><span class="valor">${clienteCarta}</span></div>
                            <div class="dato"><span class="etiqueta">Forma de pago</span><span class="valor">${pagoCarta}</span></div>
                        </section>
                        <table><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unitario</th><th>Importe</th></tr></thead><tbody>${filasCarta}</tbody></table>
                        <section class="resumen">
                            <p><span>Subtotal</span><strong>${escaparCarta(moneda(subtotalCarta))}</strong></p>
                            <p><span>Descuento</span><strong>${escaparCarta(moneda(descuentoCarta))}</strong></p>
                            <p class="total"><span>TOTAL</span><span>${escaparCarta(moneda(totalCarta))}</span></p>
                        </section>
                        <p class="gracias">Gracias por su compra</p>
                    </main><script>window.onload=function(){setTimeout(function(){window.focus();window.print();},300);};<\/script></body></html>`);
                    ventanaCarta.document.close();
                } catch (error) {
                    console.error("Error al preparar comprobante tamaño carta:", error);
                    alert("No se pudo preparar el comprobante: " + (error.message || "Error desconocido."));
                } finally {
                    botonCarta.disabled = false;
                    botonCarta.textContent = "IMPRIMIR COMPROBANTE CARTA";
                }
            });
            tarjeta.append(fila, botonDetalle, botonImprimir, botonCarta, panelDetalle);
            lista.appendChild(tarjeta);
        });
    }

    async function cargarHistorial() {
        actualizar.disabled = true;
        estado.textContent = "Consultando ventas registradas...";
        try {
            const { data, error } = await clienteSupabase
                .from("ventas_codmar")
                .select("id,folio,canal,estado,cliente_nombre,forma_pago,subtotal,descuento,total,creado_en")
                .eq("cliente_id", clienteId)
                .order("creado_en", { ascending:false })
                .limit(200);
            if (error) throw error;
            ventas = Array.isArray(data) ? data : [];
            estado.textContent = ventas.length
                ? "Ventas encontradas: " + ventas.length + (ventas.length === 200 ? " (se muestran las 200 más recientes)." : ".")
                : "Todavía no hay ventas registradas.";
            dibujarHistorial();
        } catch (error) {
            estado.textContent = "No se pudo cargar el historial: " + (error.message || "Error desconocido.");
        } finally {
            actualizar.disabled = false;
        }
    }
    buscar.addEventListener("input", dibujarHistorial);
    actualizar.addEventListener("click", cargarHistorial);
    await cargarHistorial();
}

async function mostrarReporteDiarioVentasAdministracion(contenedor) {
    if (!contenedor) return;
    contenedor.replaceChildren();
    contenedor.style.zIndex = "800";

    const seccion = document.createElement("section");
    seccion.className = "catalogo-medicamentos-codmar reporte-diario-ventas";
    seccion.style.cssText = "width:100%;max-width:1200px;margin:0 auto;padding:0 16px 24px;box-sizing:border-box;";
    const encabezado = document.createElement("div");
    encabezado.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid #e5e5e5;";
    const titulo = document.createElement("h2");
    titulo.textContent = "REPORTE DIARIO DE VENTAS Y GANANCIAS";
    const acciones = document.createElement("div");
    acciones.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";
    const regresar = document.createElement("button");
    regresar.type = "button";
    regresar.textContent = "REGRESAR A VENTAS";
    regresar.addEventListener("click", () => mostrarVentasMostradorAdministracion(contenedor));
    const imprimir = document.createElement("button");
    imprimir.type = "button";
    imprimir.textContent = "IMPRIMIR REPORTE";
    imprimir.style.cssText = "padding:9px 13px;border:1px solid #159c96;border-radius:7px;background:#fff;color:#137f7a;font-weight:700;cursor:pointer;";
    imprimir.addEventListener("click", () => window.print());
    acciones.append(imprimir, regresar);
    encabezado.append(titulo, acciones);

    const filtros = document.createElement("div");
    filtros.style.cssText = "display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:16px 0;";
    const etiqueta = document.createElement("label");
    etiqueta.textContent = "Fecha del reporte:";
    etiqueta.style.fontWeight = "700";
    const fecha = document.createElement("input");
    fecha.type = "date";
    const hoy = new Date();
    fecha.value = [hoy.getFullYear(), String(hoy.getMonth()+1).padStart(2,"0"), String(hoy.getDate()).padStart(2,"0")].join("-");
    fecha.style.cssText = "padding:9px;border:1px solid #ccc;border-radius:7px;font:inherit;";
    const actualizar = document.createElement("button");
    actualizar.type = "button";
    actualizar.textContent = "CONSULTAR";
    actualizar.style.cssText = "padding:9px 13px;border:0;border-radius:7px;background:#159c96;color:#fff;font-weight:700;cursor:pointer;";
    etiqueta.appendChild(fecha);
    filtros.append(etiqueta, actualizar);

    const estado = document.createElement("p");
    estado.setAttribute("role", "status");
    estado.textContent = "Selecciona una fecha para consultar las ventas.";
    const resumen = document.createElement("div");
    resumen.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:16px 0;";
    const pagos = document.createElement("div");
    pagos.style.cssText = "margin-top:20px;";
    const tituloPagos = document.createElement("h3");
    tituloPagos.textContent = "VENTAS POR FORMA DE PAGO";
    const tablaPagos = document.createElement("div");
    pagos.append(tituloPagos, tablaPagos);

    const detalleVentas = document.createElement("div");
    detalleVentas.style.cssText = "margin-top:24px;overflow-x:auto;";
    const tituloDetalleVentas = document.createElement("h3");
    tituloDetalleVentas.textContent = "VENTAS REGISTRADAS DEL DÍA";
    const tablaDetalleVentas = document.createElement("div");
    detalleVentas.append(tituloDetalleVentas, tablaDetalleVentas);

    const detalleDistribuidores = document.createElement("div");
    detalleDistribuidores.style.cssText = "margin-top:28px;overflow-x:auto;";
    const tituloDistribuidores = document.createElement("h3");
    tituloDistribuidores.textContent = "PRODUCTOS VENDIDOS POR DISTRIBUIDOR";
    const notaDistribuidores = document.createElement("p");
    notaDistribuidores.textContent = "Incluye únicamente productos de Medicamentos. Los productos sin distribuidor asignado se muestran por separado para no atribuir compras al proveedor equivocado.";
    notaDistribuidores.style.cssText = "color:#555;margin:6px 0 14px;";
    const tablasDistribuidores = document.createElement("div");
    detalleDistribuidores.append(tituloDistribuidores, notaDistribuidores, tablasDistribuidores);

    seccion.append(encabezado, filtros, estado, resumen, pagos, detalleVentas, detalleDistribuidores);
    contenedor.appendChild(seccion);

    const moneda = valor => Number(valor || 0).toLocaleString("es-MX", {style:"currency",currency:"MXN"});
    function tarjeta(etiqueta, valor, detalle) {
        const elemento = document.createElement("article");
        elemento.style.cssText = "padding:15px;border:1px solid #ddd;border-radius:9px;background:#fff;";
        const nombre = document.createElement("div");
        nombre.textContent = etiqueta;
        nombre.style.cssText = "color:#555;font-size:13px;margin-bottom:8px;";
        const cifra = document.createElement("strong");
        cifra.textContent = valor;
        cifra.style.cssText = "font-size:22px;display:block;";
        elemento.append(nombre, cifra);
        if (detalle) {
            const nota = document.createElement("small");
            nota.textContent = detalle;
            nota.style.cssText = "display:block;color:#666;margin-top:6px;";
            elemento.appendChild(nota);
        }
        return elemento;
    }
    async function consultar() {
        if (!fecha.value) {
            estado.textContent = "Selecciona una fecha válida.";
            return;
        }
        actualizar.disabled = true;
        imprimir.disabled = true;
        estado.textContent = "Consultando ventas del día...";
        resumen.replaceChildren();
        tablaPagos.replaceChildren();
        tablaDetalleVentas.replaceChildren();
        try {
            const [anio, mes, dia] = fecha.value.split("-").map(Number);
            const inicio = new Date(anio, mes-1, dia, 0, 0, 0, 0);
            const fin = new Date(anio, mes-1, dia+1, 0, 0, 0, 0);
            const {data, error} = await clienteSupabase
                .from("ventas_codmar")
                .select("id,folio,estado,forma_pago,subtotal,descuento,total,costo_total,utilidad_bruta,creado_en")
                .eq("cliente_id", clienteId)
                .gte("creado_en", inicio.toISOString())
                .lt("creado_en", fin.toISOString())
                .order("creado_en", {ascending:true})
                .limit(1000);
            if (error) throw error;
            const ventas = Array.isArray(data) ? data : [];
            const validas = ventas.filter(v => !["cancelada","cancelado","anulada","anulado"].includes(String(v.estado || "").toLowerCase()));

            // Algunas ventas de prueba guardaron correctamente sus renglones,
            // pero dejaron en cero los totales de la cabecera. Recuperar importes
            // desde ventas_detalle_codmar sin modificar los registros originales.
            const idsVentas = validas.map(v => v.id);
            let detalles = [];
            if (idsVentas.length) {
                const { data: datosDetalle, error: errorDetalle } = await clienteSupabase
                    .from("ventas_detalle_codmar")
                    .select("venta_id,producto_id,producto_nombre,cantidad,precio_venta,precio_costo,importe,costo_importe")
                    .eq("cliente_id", clienteId)
                    .in("venta_id", idsVentas);
                if (errorDetalle) throw errorDetalle;
                detalles = Array.isArray(datosDetalle) ? datosDetalle : [];
            }
            // Clasificar los renglones por la categoría real del catálogo.
            // Solo Medicamentos participa en costo y ganancia; OTC y demás categorías
            // permanecen dentro del total global de ventas, pero fuera de esa utilidad.
            const idsProductos = [...new Set(detalles.map(d => d.producto_id).filter(Boolean))];
            const categoriasPorProducto = new Map();
            const distribuidoresPorProducto = new Map();
            if (idsProductos.length) {
                const { data: productosCatalogo, error: errorProductos } = await clienteSupabase
                    .from("catalogo_codmar")
                    .select("id,categoria,distribuidor")
                    .eq("cliente_id", clienteId)
                    .in("id", idsProductos);
                if (errorProductos) throw errorProductos;
                (productosCatalogo || []).forEach(p => {
                    const categoriaNormalizada = String(p.categoria || "")
                        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                        .trim().toLocaleLowerCase("es");
                    categoriasPorProducto.set(String(p.id), categoriaNormalizada);
                    distribuidoresPorProducto.set(
                        String(p.id),
                        String(p.distribuidor || "").trim()
                    );
                });
            }

            const resumenPorVenta = new Map();
            detalles.forEach(d => {
                const actual = resumenPorVenta.get(d.venta_id) || {
                    importe:0, medicamentosImporte:0, medicamentosCosto:0,
                    renglones:0, medicamentosRenglones:0
                };
                const importe = Number(d.importe) > 0
                    ? Number(d.importe) : Number(d.cantidad || 0) * Number(d.precio_venta || 0);
                actual.importe += importe;
                actual.renglones++;

                if (categoriasPorProducto.get(String(d.producto_id)) === "medicamentos") {
                    actual.medicamentosImporte += importe;
                    const costoImporte = Number(d.costo_importe);
                    actual.medicamentosCosto += costoImporte > 0
                        ? costoImporte : Number(d.cantidad || 0) * Number(d.precio_costo || 0);
                    actual.medicamentosRenglones++;
                }
                resumenPorVenta.set(d.venta_id, actual);
            });

            const ventasCalculadas = validas.map(v => {
                const detalle = resumenPorVenta.get(v.id) || {
                    importe:0, medicamentosImporte:0, medicamentosCosto:0,
                    renglones:0, medicamentosRenglones:0
                };
                const subtotal = Number(v.subtotal) > 0 ? Number(v.subtotal) : detalle.importe;
                const descuento = Number(v.descuento) || 0;
                const total = Number(v.total) > 0 ? Number(v.total) : Math.max(0, subtotal - descuento);
                return {
                    ...v,
                    totalReporte:total,
                    ventaMedicamentosReporte:detalle.medicamentosImporte,
                    costoMedicamentosReporte:detalle.medicamentosCosto,
                    utilidadMedicamentosReporte:detalle.medicamentosImporte - detalle.medicamentosCosto,
                    detalleReporte:detalle
                };
            });

            const totalVentas = ventasCalculadas.reduce((a,v) => a + v.totalReporte, 0);
            const ventaMedicamentos = ventasCalculadas.reduce((a,v) => a + v.ventaMedicamentosReporte, 0);
            const costoMedicamentos = ventasCalculadas.reduce((a,v) => a + v.costoMedicamentosReporte, 0);
            const utilidadMedicamentos = ventaMedicamentos - costoMedicamentos;
            const descuentos = ventasCalculadas.reduce((a,v) => a + Number(v.descuento || 0), 0);

            resumen.append(
                tarjeta("TOTAL VENDIDO", moneda(totalVentas), "Todas las categorías"),
                tarjeta("VENTA DE MEDICAMENTOS", moneda(ventaMedicamentos), "Base para el cálculo de utilidad"),
                tarjeta("COSTO DE MEDICAMENTOS", moneda(costoMedicamentos), "Solo productos de la categoría Medicamentos"),
                tarjeta("GANANCIA BRUTA DE MEDICAMENTOS", moneda(utilidadMedicamentos), "Venta de Medicamentos menos su costo registrado"),
                tarjeta("DESCUENTOS", moneda(descuentos), "Descuentos registrados")
            );

            const tablaVentasDia = document.createElement("table");
            tablaVentasDia.style.cssText = "width:100%;min-width:650px;border-collapse:collapse;text-align:left;";
            const encabezadoVentasDia = document.createElement("tr");
            ["Hora","Folio","Forma de pago","Productos","Total"].forEach(texto => {
                const th = document.createElement("th");
                th.textContent = texto;
                th.style.cssText = "padding:9px;background:#f5f7f7;border-bottom:1px solid #ddd;";
                encabezadoVentasDia.appendChild(th);
            });
            const theadVentasDia = document.createElement("thead");
            theadVentasDia.appendChild(encabezadoVentasDia);
            const tbodyVentasDia = document.createElement("tbody");
            ventasCalculadas.forEach(v => {
                const fila = document.createElement("tr");
                const hora = new Date(v.creado_en).toLocaleTimeString("es-MX", {hour:"2-digit",minute:"2-digit"});
                [hora, v.folio || "Sin folio", v.forma_pago || "No especificada",
                    String(v.detalleReporte.renglones), moneda(v.totalReporte)].forEach((valor, indice) => {
                    const td = document.createElement("td");
                    td.textContent = valor;
                    td.style.cssText = "padding:9px;border-bottom:1px solid #eee;" + (indice === 4 ? "text-align:right;font-weight:700;" : "");
                    fila.appendChild(td);
                });
                tbodyVentasDia.appendChild(fila);
            });
            tablaVentasDia.append(theadVentasDia, tbodyVentasDia);
            if (ventasCalculadas.length) tablaDetalleVentas.appendChild(tablaVentasDia);
            else {
                const vacioVentas = document.createElement("p");
                vacioVentas.textContent = "No hay ventas registradas para esta fecha.";
                tablaDetalleVentas.appendChild(vacioVentas);
            }

            const agrupado = new Map();
            ventasCalculadas.forEach(v => {
                const forma = String(v.forma_pago || "No especificada");
                agrupado.set(forma, (agrupado.get(forma) || 0) + v.totalReporte);
            });
            if (!agrupado.size) {
                const vacio = document.createElement("p");
                vacio.textContent = "No hay ventas registradas para esta fecha.";
                tablaPagos.appendChild(vacio);
            } else {
                const tabla = document.createElement("table");
                tabla.style.cssText = "width:100%;max-width:620px;border-collapse:collapse;text-align:left;";
                const cuerpo = document.createElement("tbody");
                agrupado.forEach((importe, forma) => {
                    const fila = document.createElement("tr");
                    [forma, moneda(importe)].forEach((valor, i) => {
                        const celda = document.createElement("td");
                        celda.textContent = valor;
                        celda.style.cssText = "padding:10px;border-bottom:1px solid #eee;" + (i ? "text-align:right;font-weight:700;" : "");
                        fila.appendChild(celda);
                    });
                    cuerpo.appendChild(fila);
                });
                tabla.appendChild(cuerpo);
                tablaPagos.appendChild(tabla);
            }
            // Agrupar los renglones de Medicamentos según el distribuidor guardado
            // en el catálogo. No se adivina el proveedor cuando el dato está vacío.
            const productosPorDistribuidor = new Map();
            detalles.forEach(d => {
                if (categoriasPorProducto.get(String(d.producto_id)) !== "medicamentos") return;
                const distribuidorOriginal = distribuidoresPorProducto.get(String(d.producto_id)) || "";
                const claveDistribuidor = distribuidorOriginal.trim()
                    ? distribuidorOriginal.trim()
                    : "Sin distribuidor registrado";
                const claveProducto = String(d.producto_id || d.producto_nombre || "sin-id");
                if (!productosPorDistribuidor.has(claveDistribuidor)) {
                    productosPorDistribuidor.set(claveDistribuidor, new Map());
                }
                const productos = productosPorDistribuidor.get(claveDistribuidor);
                const importe = Number(d.importe) > 0
                    ? Number(d.importe)
                    : Number(d.cantidad || 0) * Number(d.precio_venta || 0);
                const costo = Number(d.costo_importe) > 0
                    ? Number(d.costo_importe)
                    : Number(d.cantidad || 0) * Number(d.precio_costo || 0);
                const producto = productos.get(claveProducto) || {
                    nombre: d.producto_nombre || "Producto sin nombre",
                    cantidad: 0, venta: 0, costo: 0
                };
                producto.cantidad += Number(d.cantidad || 0);
                producto.venta += importe;
                producto.costo += costo;
                productos.set(claveProducto, producto);
            });

            tablasDistribuidores.replaceChildren();
            if (!productosPorDistribuidor.size) {
                const vacioDistribuidores = document.createElement("p");
                vacioDistribuidores.textContent = "No hay productos de Medicamentos vendidos en esta fecha.";
                tablasDistribuidores.appendChild(vacioDistribuidores);
            } else {
                const ordenDistribuidores = [...productosPorDistribuidor.keys()].sort((a,b) => {
                    const prioridad = nombre => {
                        const n = nombre.toLocaleLowerCase("es");
                        if (n === "la fragua") return 0;
                        if (n === "albatros") return 1;
                        if (n === "sin distribuidor registrado") return 3;
                        return 2;
                    };
                    return prioridad(a) - prioridad(b) || a.localeCompare(b, "es");
                });

                ordenDistribuidores.forEach(nombreDistribuidor => {
                    const productos = productosPorDistribuidor.get(nombreDistribuidor);
                    const filas = [...productos.values()].sort((a,b) => a.nombre.localeCompare(b.nombre, "es"));
                    const totalCantidad = filas.reduce((s,p) => s + p.cantidad, 0);
                    const totalVenta = filas.reduce((s,p) => s + p.venta, 0);
                    const totalCosto = filas.reduce((s,p) => s + p.costo, 0);
                    const totalGanancia = totalVenta - totalCosto;

                    const bloque = document.createElement("div");
                    bloque.style.cssText = "margin:18px 0 24px;";
                    const subtitulo = document.createElement("h4");
                    subtitulo.textContent = nombreDistribuidor.toLocaleUpperCase("es") +
                        " | " + filas.length + " productos | " + totalCantidad + " unidades";
                    subtitulo.style.cssText = "margin:0 0 9px;";
                    const tabla = document.createElement("table");
                    tabla.style.cssText = "width:100%;min-width:760px;border-collapse:collapse;text-align:left;";
                    const thead = document.createElement("thead");
                    const trHead = document.createElement("tr");
                    ["Producto","Cantidad","Precio costo total","Importe vendido","Ganancia"].forEach(texto => {
                        const th = document.createElement("th");
                        th.textContent = texto;
                        th.style.cssText = "padding:9px;background:#f5f7f7;border-bottom:1px solid #ddd;";
                        trHead.appendChild(th);
                    });
                    thead.appendChild(trHead);
                    const tbody = document.createElement("tbody");
                    filas.forEach(producto => {
                        const tr = document.createElement("tr");
                        [
                            producto.nombre,
                            String(producto.cantidad),
                            moneda(producto.costo),
                            moneda(producto.venta),
                            moneda(producto.venta - producto.costo)
                        ].forEach((valor, indice) => {
                            const td = document.createElement("td");
                            td.textContent = valor;
                            td.style.cssText = "padding:9px;border-bottom:1px solid #eee;" +
                                (indice > 1 ? "text-align:right;" : "");
                            tr.appendChild(td);
                        });
                        tbody.appendChild(tr);
                    });
                    const trTotal = document.createElement("tr");
                    ["TOTAL", String(totalCantidad), moneda(totalCosto), moneda(totalVenta), moneda(totalGanancia)]
                        .forEach((valor, indice) => {
                            const td = document.createElement("td");
                            td.textContent = valor;
                            td.style.cssText = "padding:10px;border-top:2px solid #bbb;font-weight:700;" +
                                (indice > 1 ? "text-align:right;" : "");
                            trTotal.appendChild(td);
                        });
                    tbody.appendChild(trTotal);
                    tabla.append(thead, tbody);
                    bloque.append(subtitulo, tabla);
                    tablasDistribuidores.appendChild(bloque);
                });
            }

            estado.textContent = "Reporte del " + inicio.toLocaleDateString("es-MX") + ". Se encontraron " + ventas.length + " registros; " + validas.length + " ventas consideradas.";
            imprimir.disabled = validas.length === 0;
        } catch (error) {
            console.error("No se pudo generar el reporte diario:", error);
            estado.textContent = "No se pudo generar el reporte: " + (error.message || "Error desconocido.");
        } finally {
            actualizar.disabled = false;
        }
    }
    actualizar.addEventListener("click", consultar);
    fecha.addEventListener("change", consultar);
    await consultar();
}

async function mostrarVentasMostradorAdministracion(contenedor) {
    if (!contenedor) return;

    const paginaPOS = document.getElementById("pagina-inicio");
    if (paginaPOS) paginaPOS.classList.add("pos-pantalla-completa");

    contenedor.replaceChildren();
    const seccion = document.createElement("section");
    seccion.className = "catalogo-medicamentos-codmar ventas-mostrador-administracion";
    seccion.classList.add("pos-ventas-profesional");
    seccion.style.cssText = "width:100%;max-width:1200px;margin:0 auto;padding:0 16px 16px;box-sizing:border-box;";

    // Mismo encabezado fijo que INVENTARIO: debajo de la franja rosa,
    // con fondo opaco y z-index inferior al de la franja superior.
    contenedor.style.zIndex = "800";
    const zonaFija = document.createElement("div");
    zonaFija.className = "pos-ventas-cabecera-fija";
    zonaFija.style.cssText = "position:fixed;top:101px;left:0;width:100vw;z-index:900;background:#fff;padding:8px 16px 10px;box-sizing:border-box;box-shadow:0 4px 8px rgba(0,0,0,.10);";

    const encabezado = document.createElement("div");
    encabezado.className = "pos-ventas-encabezado";
    encabezado.style.cssText = "position:relative;display:flex;background:#fff;opacity:1;box-sizing:border-box;width:100%;min-height:76px;padding:12px 0;margin:0 0 4px;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border-bottom:1px solid #e5e5e5;";
    const titulo = document.createElement("h2");
    titulo.className = "pos-ventas-titulo";
    titulo.textContent = "VENTAS DE MOSTRADOR";
    const accionesEncabezado = document.createElement("div");
    accionesEncabezado.className = "pos-ventas-acciones";
    accionesEncabezado.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";
    const historial = document.createElement("button");
    historial.type = "button";
    historial.textContent = "HISTORIAL DE VENTAS";
    historial.addEventListener("click", () => mostrarHistorialVentasAdministracion(contenedor));
    const regresar = document.createElement("button");
    regresar.type = "button";
    regresar.textContent = "SALIR DE VENTAS";
    regresar.addEventListener("click", () => {
        const paginaPOS = document.getElementById("pagina-inicio");
        if (paginaPOS) paginaPOS.classList.remove("pos-pantalla-completa");
        cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);
    });
    const reportes = document.createElement("button");
    reportes.type = "button";
    reportes.textContent = "REPORTES";
    reportes.addEventListener("click", () => mostrarReporteDiarioVentasAdministracion(contenedor));
    accionesEncabezado.append(historial, reportes, regresar);
    encabezado.append(titulo, accionesEncabezado);

    const controles = document.createElement("div");
    controles.className = "pos-ventas-controles";
    controles.style.cssText = "display:flex;gap:9px;flex-wrap:wrap;margin:12px 0;";
    const buscar = document.createElement("input");
    buscar.className = "pos-ventas-buscar";
    buscar.type = "search";
    buscar.placeholder = "Buscar producto por nombre...";
    buscar.setAttribute("aria-label", "Buscar producto para venta de mostrador");
    buscar.style.cssText = "flex:1;min-width:220px;padding:10px;border:1px solid #ccc;border-radius:7px;background-color:#f1f3f4 !important;color:#333 !important;box-shadow:none;appearance:none;-webkit-appearance:none;color-scheme:light;";
    const lector = document.createElement("input");
    lector.className = "pos-ventas-lector";
    lector.type = "text";
    lector.inputMode = "numeric";
    lector.autocomplete = "off";
    lector.placeholder = "Escanear código EAN y presionar Enter";
    lector.setAttribute("aria-label", "Escanear código EAN para venta");
    lector.style.cssText = "flex:1;min-width:220px;padding:10px;border:1px solid #ccc;border-radius:7px;background-color:#f1f3f4 !important;color:#333 !important;box-shadow:none;appearance:none;-webkit-appearance:none;color-scheme:light;";
    controles.append(buscar, lector);

    const resultados = document.createElement("div");
    resultados.className = "pos-ventas-resultados";
    resultados.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin:10px 0 18px;";
    const tituloCarrito = document.createElement("h3");
    tituloCarrito.className = "pos-ventas-titulo-carrito";
    tituloCarrito.textContent = "Productos de esta venta";
    const carrito = document.createElement("div");
    carrito.className = "pos-ventas-carrito";
    carrito.style.cssText = "width:100%;overflow-x:auto;border:1px solid #ddd;border-radius:8px;";
    const tabla = document.createElement("table");
    tabla.style.cssText = "width:100%;min-width:620px;border-collapse:collapse;text-align:left;";
    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");
    ["Producto", "Existencia", "Cantidad", "Precio", "Importe", ""].forEach(texto => {
        const th = document.createElement("th");
        th.textContent = texto;
        th.style.cssText = "padding:9px;background:#f5f7f7;border-bottom:1px solid #ddd;white-space:nowrap;";
        filaTitulos.appendChild(th);
    });
    thead.appendChild(filaTitulos);
    const tbody = document.createElement("tbody");
    tabla.append(thead, tbody);
    carrito.appendChild(tabla);

    const datosCliente = document.createElement("div");
    datosCliente.className = "pos-ventas-datos-cliente";
    datosCliente.style.cssText = "display:flex;gap:9px;flex-wrap:wrap;margin:14px 0;";
    const clienteNombre = document.createElement("input");
    clienteNombre.placeholder = "Nombre del cliente (opcional)";
    clienteNombre.style.cssText = "flex:1;min-width:200px;padding:10px;border:1px solid #ccc;border-radius:7px;";
    const formaPago = document.createElement("select");
    formaPago.style.cssText = "min-width:190px;padding:10px;border:1px solid #ccc;border-radius:7px;";
    [["","Forma de pago"],["Efectivo","Efectivo"],["Tarjeta","Tarjeta"],["Transferencia","Transferencia"],["Otro","Otro"]].forEach(([valor, texto]) => {
        const opcion = document.createElement("option");
        opcion.value = valor;
        opcion.textContent = texto;
        formaPago.appendChild(opcion);
    });
    datosCliente.append(clienteNombre, formaPago);

    const pie = document.createElement("div");
    pie.className = "pos-ventas-pie";
    pie.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:14px;";
    const total = document.createElement("strong");
    total.className = "pos-ventas-total";
    total.style.cssText = "font-size:22px;color:#fff;";
    const confirmar = document.createElement("button");
    confirmar.className = "pos-ventas-confirmar";
    confirmar.type = "button";
    confirmar.textContent = "CONFIRMAR Y REGISTRAR VENTA";
    confirmar.disabled = true;
    confirmar.style.cssText = "padding:12px 18px;border:0;border-radius:8px;background:#159c96;color:#fff;font-weight:700;cursor:pointer;";
    pie.append(total, confirmar);

    const estado = document.createElement("p");
    estado.setAttribute("role", "status");
    estado.style.cssText = "margin-top:10px;color:#555;";
    zonaFija.appendChild(encabezado);
    const espacioZonaFija = document.createElement("div");
    espacioZonaFija.setAttribute("aria-hidden", "true");
    espacioZonaFija.style.height = "0px";
    const zonaLista = document.createElement("div");
    zonaLista.className = "pos-ventas-zona-lista";
    zonaLista.style.cssText = "position:relative;z-index:1;background:#fff;";
    const zonaCatalogo = document.createElement("div");
    zonaCatalogo.className = "pos-ventas-catalogo";
    zonaCatalogo.append(controles, resultados);
    const zonaCobro = document.createElement("div");
    zonaCobro.className = "pos-ventas-zona-cobro";
    zonaCobro.append(tituloCarrito, carrito, datosCliente, pie, estado);
    zonaLista.append(zonaCatalogo, zonaCobro);
    seccion.append(zonaFija, espacioZonaFija, zonaLista);
    contenedor.appendChild(seccion);
    // Reserva exactamente el alto del encabezado fijo, igual que INVENTARIO.
    const ajustarEspacioEncabezado = () => {
        espacioZonaFija.style.height = zonaFija.offsetHeight + "px";
    };
    ajustarEspacioEncabezado();
    if (typeof ResizeObserver !== "undefined") {
        const observadorEncabezadoVentas = new ResizeObserver(ajustarEspacioEncabezado);
        observadorEncabezadoVentas.observe(zonaFija);
        seccion._observadorEncabezadoVentas = observadorEncabezadoVentas;
    }
    window.addEventListener("resize", ajustarEspacioEncabezado);

    const formatoMoneda = valor => Number(valor || 0).toLocaleString("es-MX", { style:"currency", currency:"MXN" });
    let productos = [];
    const carritoVenta = new Map();
    const claveCarritoTemporal = "codmar_venta_mostrador_" + String(clienteId || "negocio");
    const normalizarBusquedaVenta = valor => String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es")
        .replace(/\s+/g, " ")
        .trim();

    function guardarCarritoTemporal() {
        try {
            sessionStorage.setItem(claveCarritoTemporal, JSON.stringify(Array.from(carritoVenta.values())));
        } catch (error) {
            console.warn("No se pudo conservar temporalmente el carrito:", error);
        }
    }

    function restaurarCarritoTemporal() {
        try {
            const guardado = JSON.parse(sessionStorage.getItem(claveCarritoTemporal) || "[]");
            if (!Array.isArray(guardado)) return;
            guardado.forEach(itemGuardado => {
                const actualizado = productos.find(producto => String(producto.id) === String(itemGuardado.id));
                if (!actualizado) return;
                const cantidad = Number.parseInt(itemGuardado.cantidad, 10);
                if (!Number.isInteger(cantidad) || cantidad < 1) return;
                carritoVenta.set(actualizado.id, { ...actualizado, cantidad: Math.min(cantidad, Number(actualizado.existencia || 0)) });
                if (Number(actualizado.existencia || 0) <= 0) carritoVenta.delete(actualizado.id);
            });
        } catch (error) {
            console.warn("No se pudo recuperar el carrito temporal:", error);
        }
    }

    function dibujarCarrito() {
        tbody.replaceChildren();
        let suma = 0;
        carritoVenta.forEach((item, id) => {
            const importe = Number(item.precio_codmar || 0) * item.cantidad;
            suma += importe;
            const fila = document.createElement("tr");
            const valores = [
                item.nombre + (item.codigo_barras ? " · EAN " + item.codigo_barras : ""),
                String(Number(item.existencia || 0))
            ];
            valores.forEach(valor => {
                const td = document.createElement("td");
                td.textContent = valor;
                td.style.cssText = "padding:9px;border-bottom:1px solid #eee;";
                fila.appendChild(td);
            });
            const tdCantidad = document.createElement("td");
            const cantidad = document.createElement("input");
            cantidad.type = "number";
            cantidad.min = "1";
            cantidad.max = String(item.existencia);
            cantidad.step = "1";
            cantidad.value = String(item.cantidad);
            cantidad.style.cssText = "width:72px;padding:6px;";
            cantidad.addEventListener("change", () => {
                const nueva = Number.parseInt(cantidad.value, 10);
                if (!Number.isInteger(nueva) || nueva < 1 || nueva > Number(item.existencia || 0)) {
                    cantidad.value = String(item.cantidad);
                    estado.textContent = "La cantidad debe ser de 1 a " + Number(item.existencia || 0) + " piezas.";
                    return;
                }
                item.cantidad = nueva;
                guardarCarritoTemporal();
                dibujarCarrito();
            });
            tdCantidad.appendChild(cantidad);
            fila.appendChild(tdCantidad);

            [formatoMoneda(item.precio_codmar), formatoMoneda(importe)].forEach(valor => {
                const td = document.createElement("td");
                td.textContent = valor;
                td.style.cssText = "padding:9px;border-bottom:1px solid #eee;white-space:nowrap;";
                fila.appendChild(td);
            });
            const tdQuitar = document.createElement("td");
            const quitar = document.createElement("button");
            quitar.type = "button";
            quitar.textContent = "Quitar";
            quitar.addEventListener("click", () => {
                carritoVenta.delete(id);
                guardarCarritoTemporal();
                dibujarCarrito();
            });
            tdQuitar.appendChild(quitar);
            fila.appendChild(tdQuitar);
            tbody.appendChild(fila);
        });
        total.textContent = "TOTAL: " + formatoMoneda(suma);
        confirmar.disabled = carritoVenta.size === 0;
        if (!carritoVenta.size) {
            const fila = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 6;
            td.textContent = "Todavía no agregas productos a esta venta.";
            td.style.cssText = "padding:14px;color:#666;";
            fila.appendChild(td);
            tbody.appendChild(fila);
        }
    }

    function agregarProducto(producto) {
        if (!producto) return;
        const existencia = Number(producto.existencia || 0);
        if (existencia <= 0) {
            estado.textContent = producto.nombre + " no tiene existencia disponible.";
            return;
        }
        if (producto.precio_codmar === null || producto.precio_codmar === undefined || Number(producto.precio_codmar) < 0) {
            estado.textContent = producto.nombre + " no tiene un precio de venta válido.";
            return;
        }
        const actual = carritoVenta.get(producto.id);
        if (actual) {
            if (actual.cantidad >= existencia) {
                estado.textContent = "Ya agregaste todas las piezas disponibles de " + producto.nombre + ".";
                return;
            }
            actual.cantidad += 1;
        } else {
            carritoVenta.set(producto.id, { ...producto, cantidad:1 });
        }
        estado.textContent = "Agregado: " + producto.nombre;
        guardarCarritoTemporal();
        dibujarCarrito();
    }

    function dibujarResultados() {
        resultados.replaceChildren();
        const termino = normalizarBusquedaVenta(buscar.value);
        if (!termino) return;

        const palabras = termino.split(/\s+/).filter(Boolean);
        const consultaEAN = /^\d{8,14}$/.test(termino.replace(/\s+/g, ""));
        const codigoBuscado = termino.replace(/\D/g, "");

        const encontrados = productos.filter(producto => {
            const nombre = normalizarBusquedaVenta(producto.nombre);
            const presentacion = normalizarBusquedaVenta(producto.presentacion);
            const textoCompleto = [nombre, presentacion].filter(Boolean).join(" ");
            if (consultaEAN) {
                const codigo = String(producto.codigo_barras || "").replace(/\D/g, "");
                return codigo === codigoBuscado;
            }
            return palabras.every(palabra => textoCompleto.includes(palabra));
        }).sort((a, b) => {
            const textoA = normalizarBusquedaVenta([a.nombre, a.presentacion].filter(Boolean).join(" "));
            const textoB = normalizarBusquedaVenta([b.nombre, b.presentacion].filter(Boolean).join(" "));
            const prioridad = texto => texto === termino ? 0 : texto.startsWith(termino) ? 1 : 2;
            return prioridad(textoA) - prioridad(textoB) || textoA.localeCompare(textoB, "es");
        });

        encontrados.forEach(producto => {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.style.cssText = "text-align:left;padding:10px;border:1px solid #ddd;border-radius:7px;background:#fff;cursor:pointer;";
            const nombre = String(producto.nombre || "");
            const presentacion = String(producto.presentacion || "").trim();
            const mostrarPresentacion = presentacion &&
                !normalizarBusquedaVenta(nombre).includes(normalizarBusquedaVenta(presentacion));
            boton.textContent = nombre + (mostrarPresentacion ? " · " + presentacion : "") +
                " · " + formatoMoneda(producto.precio_codmar) +
                " · Existencia: " + Number(producto.existencia || 0);
            boton.disabled = Number(producto.existencia || 0) <= 0;
            boton.addEventListener("click", () => agregarProducto(producto));
            resultados.appendChild(boton);
        });

        if (!encontrados.length) {
            const aviso = document.createElement("p");
            aviso.textContent = "No encontré productos con ese nombre o presentación.";
            resultados.appendChild(aviso);
        }
    }
    buscar.addEventListener("input", dibujarResultados);
    buscar.addEventListener("keydown", evento => {
        if (evento.key !== "Enter") return;
        evento.preventDefault();
        const opciones = Array.from(resultados.querySelectorAll("button:not(:disabled)"));
        if (opciones.length === 1) {
            opciones[0].click();
        } else if (opciones.length > 1) {
            estado.textContent = "Encontré varias presentaciones. Selecciona en la lista la presentación correcta.";
        } else {
            estado.textContent = "No encontré productos con ese nombre o presentación. Revisa cómo está escrito.";
        }
    });
    lector.addEventListener("keydown", evento => {
        if (evento.key !== "Enter") return;
        evento.preventDefault();
        const codigo = String(lector.value || "").replace(/\D/g, "");
        if (!codigo) return;
        const producto = productos.find(item => String(item.codigo_barras || "").replace(/\D/g, "") === codigo);
        if (!producto) {
            estado.textContent = "No encontré el EAN " + codigo + ". Revisa que esté registrado en el producto.";
            lector.select();
            return;
        }
        agregarProducto(producto);
        lector.value = "";
        lector.focus();
    });

    confirmar.addEventListener("click", async () => {
        if (!carritoVenta.size || confirmar.disabled) return;
        if (!formaPago.value) {
            estado.textContent = "Selecciona la forma de pago antes de registrar la venta.";
            formaPago.focus();
            return;
        }
        const items = Array.from(carritoVenta.values()).map(item => ({
            producto_id:Number(item.id),
            cantidad:item.cantidad
        }));
        confirmar.disabled = true;
        confirmar.textContent = "REGISTRANDO...";
        estado.textContent = "Registrando venta y actualizando existencias...";
        try {
            const { data, error } = await clienteSupabase.rpc("registrar_venta_codmar", {
                p_canal:"mostrador",
                p_items:items,
                p_forma_pago:formaPago.value,
                p_cliente_nombre:clienteNombre.value.trim() || null,
                p_cliente_telefono:null,
                p_referencia_pedido:null
            });
            if (error) throw error;
            estado.textContent = "Venta registrada correctamente. Folio: " + String(data || "");
            carritoVenta.clear();
            try { sessionStorage.removeItem(claveCarritoTemporal); } catch (_) {}
            clienteNombre.value = "";
            formaPago.value = "";
            buscar.value = "";
            resultados.replaceChildren();
            dibujarCarrito();
            try {
                await cargarProductosVenta();
            } catch (errorRecarga) {
                console.error("La venta se registró, pero no se pudo actualizar la lista de existencias:", errorRecarga);
                estado.textContent = "La venta quedó registrada. Actualiza la pantalla para consultar las existencias recientes.";
            }
            lector.focus();
        } catch (error) {
            console.error("No se pudo registrar la venta de mostrador:", error);
            estado.textContent = "No se registró la venta: " + (error.message || "Error desconocido.");
        } finally {
            confirmar.textContent = "CONFIRMAR Y REGISTRAR VENTA";
            confirmar.disabled = carritoVenta.size === 0;
        }
    });

    async function cargarProductosVenta() {
        estado.textContent = "Cargando productos y existencias...";
        const { data, error } = await clienteSupabase
            .from("catalogo_codmar")
            .select("id,nombre,presentacion,codigo_barras,existencia,precio_codmar,precio_costo,categoria")
            .eq("cliente_id", clienteId)
            .eq("activo", true)
            .order("nombre", { ascending:true })
            .range(0, 1999);
        if (error) throw error;
        productos = Array.isArray(data) ? data : [];
        estado.textContent = productos.length.toLocaleString("es-MX") + " productos disponibles para venta.";
    }

    try {
        await cargarProductosVenta();
        restaurarCarritoTemporal();
        dibujarCarrito();
        lector.focus();
    } catch (error) {
        console.error("Error al cargar productos para venta:", error);
        estado.textContent = "No se pudieron cargar los productos: " + (error.message || "Error desconocido.");
    }
}

async function mostrarListaPedidoAdministracion(contenedor) {
    if (!contenedor) return;
    document.querySelector(".codmar-ventana-lista-pedido")?.remove();

    const overlay = document.createElement("div");
    overlay.className = "codmar-ventana-lista-pedido";
    overlay.style.cssText = "position:fixed;inset:0;z-index:2500;background:rgba(15,30,50,.58);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;";
    if (!document.getElementById("estilos-ventana-lista-pedido")) {
        const estiloVentana = document.createElement("style");
        estiloVentana.id = "estilos-ventana-lista-pedido";
        estiloVentana.textContent = "@media(max-width:700px){.codmar-ventana-lista-pedido{z-index:99999!important;padding:0!important;align-items:stretch!important;justify-content:stretch!important}.codmar-ventana-lista-pedido .lista-pedido-administracion{width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;max-height:100vh!important;max-height:100dvh!important;padding:9px!important;border-radius:0!important;overflow:hidden!important;box-sizing:border-box!important}.codmar-ventana-lista-pedido .lista-pedido-encabezado{flex:0 0 auto!important;margin-bottom:8px!important}.codmar-ventana-lista-pedido .lista-pedido-titulo{font-size:19px!important;padding:9px 8px!important;max-width:100%!important}.codmar-ventana-lista-pedido .lista-pedido-administracion>div[style*=grid-template-columns]{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto minmax(0,1fr)!important;gap:8px!important;flex:1 1 auto!important;min-height:0!important}.codmar-ventana-lista-pedido .lista-pedido-administracion>div[style*=grid-template-columns]>div{min-width:0!important;min-height:0!important;max-height:none!important;overflow-y:auto!important;overscroll-behavior:contain!important}.codmar-ventana-lista-pedido aside{padding:7px!important}.codmar-ventana-lista-pedido aside>div{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}.codmar-ventana-lista-pedido aside button{min-width:0!important;min-height:38px!important;padding:7px 5px!important;font-size:10px!important;line-height:1.15!important}.codmar-ventana-lista-pedido aside button:last-child{grid-column:1/-1!important}.codmar-ventana-lista-pedido .lista-pedido-historial{position:static!important;top:auto!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;margin:0!important;padding:12px!important;font-size:14px!important;line-height:1.4!important;overflow-wrap:anywhere!important}.codmar-ventana-lista-pedido .lista-pedido-historial h3{font-size:16px!important;line-height:1.2!important;margin:0 0 9px!important}.codmar-ventana-lista-pedido .lista-pedido-historial summary{font-size:14px!important;line-height:1.35!important}.codmar-ventana-lista-pedido .lista-pedido-historial h4{font-size:14px!important;margin:8px 0 3px!important}.codmar-ventana-lista-pedido .lista-pedido-historial ul{padding-left:18px!important;margin:3px 0 9px!important}}";
        document.head.appendChild(estiloVentana);
    }
    if (!document.getElementById("estilos-historial-expandido-movil")) {
        const estiloHistorial = document.createElement("style");
        estiloHistorial.id = "estilos-historial-expandido-movil";
        estiloHistorial.textContent = "@media(max-width:700px){.codmar-ventana-lista-pedido.historial-expandido{padding:0!important;align-items:stretch!important;justify-content:stretch!important}.codmar-ventana-lista-pedido.historial-expandido .lista-pedido-administracion{width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;max-height:100vh!important;max-height:100dvh!important;border-radius:0!important;padding:9px!important}}";
        document.head.appendChild(estiloHistorial);
    }

    const seccion = document.createElement("section");
    seccion.className = "catalogo-medicamentos-codmar lista-pedido-administracion";
    seccion.style.cssText = "display:flex;flex-direction:column;width:100%;max-width:550px;height:65vh;max-height:65vh;overflow:hidden;margin:0 auto;padding:14px;box-sizing:border-box;background:#f7f9fc;border:1px solid #dce4ef;border-radius:16px;box-shadow:0 20px 55px rgba(0,0,0,.25);";

    const encabezado = document.createElement("div");
    encabezado.className = "lista-pedido-encabezado";
    encabezado.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;";
    const titulo = document.createElement("h2");
    titulo.className = "lista-pedido-titulo";
    titulo.textContent = "LISTA DE PEDIDOS";
    titulo.style.cssText = "display:block;width:100%;max-width:520px;margin:0 auto;padding:14px 24px;box-sizing:border-box;text-align:center;color:#17365d;font-size:25px;font-weight:850;letter-spacing:.5px;background:linear-gradient(135deg,#ffffff,#eaf2fb);border:1px solid #cbd9e9;border-radius:12px;box-shadow:0 4px 14px rgba(28,65,105,.12);";
    const acciones = document.createElement("div");
    acciones.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";
    const whatsapp = document.createElement("button");
    whatsapp.type = "button";
    whatsapp.textContent = "ENVIAR POR WHATSAPP";
    const imprimir = document.createElement("button");
    imprimir.type = "button";
    imprimir.textContent = "IMPRIMIR PEDIDO";
    imprimir.addEventListener("click", () => {
        document.getElementById("panel-menu")?.classList.remove("menu-abierto");
        document.body.classList.add("codmar-imprimiendo-lista-pedido");
        window.print();
    });
    const archivar = document.createElement("button");
    archivar.type = "button";
    archivar.textContent = "ARCHIVAR PEDIDO";
    const historialBoton = document.createElement("button");
    historialBoton.type = "button";
    historialBoton.textContent = "HISTORIAL DE PEDIDOS";
    const regresar = document.createElement("button");
    regresar.type = "button";
    regresar.textContent = "CERRAR VENTANA";
    regresar.style.cssText = "background:#64748b;color:#fff;border:0;border-radius:9px;padding:10px 14px;font-weight:700;cursor:pointer;";
    regresar.addEventListener("click", () => overlay.remove());
    acciones.append(whatsapp, imprimir, archivar, historialBoton, regresar);
    encabezado.append(titulo, acciones);

    if (!document.getElementById("estilos-impresion-lista-pedido")) {
        const estilosImpresion = document.createElement("style");
        estilosImpresion.id = "estilos-impresion-lista-pedido";
        estilosImpresion.textContent = `
            @media print {
                @page { margin: 12mm !important; }
                body.codmar-imprimiendo-lista-pedido * { visibility: hidden !important; }
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion,
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion * { visibility: visible !important; }
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion {
                    position: fixed !important; left: 0 !important; right: auto !important; top: 0 !important;
                    transform: none !important; float: none !important;
                    display: block !important; width: 100% !important; max-width: none !important;
                    max-height: none !important; overflow: visible !important;
                    box-sizing: border-box !important; padding: 0 !important;
                    margin: 0 !important; color: #000 !important; text-align: left !important;
                    background: #fff !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important;
                }
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion > div {
                    display: block !important; width: 100% !important; margin: 0 !important;
                    padding: 0 !important; text-align: left !important;
                }
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion aside { display: none !important; }
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion h2 {
                    width: 100% !important; max-width: none !important; margin: 0 0 12pt !important;
                    padding: 0 0 8pt !important; text-align: left !important;
                    color: #000 !important; background: none !important; border: 0 !important;
                    border-radius: 0 !important; box-shadow: none !important;
                }
                body.codmar-imprimiendo-lista-pedido #panel-menu,
                body.codmar-imprimiendo-lista-pedido #boton-menu,
                body.codmar-imprimiendo-lista-pedido .panel-menu,
                body.codmar-imprimiendo-lista-pedido .boton-menu,
                body.codmar-imprimiendo-lista-pedido .menu-abierto,
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion button,
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion .lista-pedido-estado,
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion .lista-pedido-selector,
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion > p,
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion > div:has(> select),
                body.codmar-imprimiendo-lista-pedido .lista-pedido-historial {
                    display: none !important; visibility: hidden !important;
                }
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion h2 { font-size: 18pt !important; margin: 0 0 12pt !important; }
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion h3 { font-size: 12pt !important; }
                body.codmar-imprimiendo-lista-pedido .lista-pedido-administracion section section {
                    break-inside: avoid; border: 1px solid #888 !important; box-shadow: none !important;
                }
            }
        `;
        document.head.appendChild(estilosImpresion);
    }
    if (!window.codmarRestaurarImpresionPedido) {
        window.codmarRestaurarImpresionPedido = true;
        window.addEventListener("afterprint", () => document.body.classList.remove("codmar-imprimiendo-lista-pedido"));
    }

    seccion.appendChild(encabezado);

    const distribucion = document.createElement("div");
    distribucion.style.cssText = "display:grid;grid-template-columns:165px minmax(0,1fr);gap:12px;align-items:stretch;flex:1;min-height:0;overflow:hidden;";
    const columnaAcciones = document.createElement("aside");
    columnaAcciones.style.cssText = "display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:10px;background:#edf3fa;border:1px solid #dce4ef;border-radius:13px;";
    acciones.style.cssText = "display:flex;flex-direction:column;align-items:stretch;gap:10px;width:100%;";
    [whatsapp, imprimir, archivar, historialBoton, regresar].forEach((boton, indice) => {
        boton.style.cssText = "width:100%;min-height:48px;padding:10px 9px;border:0;border-radius:10px;font-weight:750;font-size:13px;line-height:1.25;cursor:pointer;color:#fff;box-shadow:0 2px 5px rgba(20,45,75,.12);background:" +
            (indice === 0 ? "#159447" : indice === 1 ? "#2875b9" : indice === 2 ? "#d97706" : indice === 3 ? "#2563a6" : "#64748b") + ";";
    });
    columnaAcciones.appendChild(acciones);
    const columnaPedido = document.createElement("div");
    columnaPedido.style.cssText = "min-width:0;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:12px;background:#fff;border:1px solid #dce6f3;border-radius:12px;box-shadow:0 3px 10px rgba(20,50,80,.05);";
    distribucion.append(columnaAcciones, columnaPedido);
    seccion.appendChild(distribucion);

    overlay.appendChild(seccion);

    const estado = document.createElement("p");
    estado.className = "lista-pedido-estado";
    estado.style.cssText = "margin:16px 0;color:#526174;background:#eef4fb;border:1px solid #d9e6f5;border-radius:10px;padding:12px 14px;";
    estado.textContent = "Cargando el pedido del día...";
    columnaPedido.appendChild(estado);

    const selectorZona = document.createElement("div");
    selectorZona.className = "lista-pedido-selector";
    selectorZona.style.cssText = "display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:-30px 0 16px;padding:14px;border:1px solid #dce4ef;border-radius:12px;background:#fff;box-shadow:0 3px 12px rgba(20,50,80,.05);";
    const selectorEtiqueta = document.createElement("label");
    selectorEtiqueta.textContent = "DISTRIBUIDOR:";
    selectorEtiqueta.style.cssText = "font-weight:700;";
    const selector = document.createElement("select");
    selector.style.cssText = "min-width:220px;max-width:100%;padding:10px;border:1px solid #bbb;border-radius:7px;background:#fff;";
    selectorZona.append(selectorEtiqueta, selector);
    columnaPedido.insertBefore(selectorZona, estado);

    const datosCabeceraPedido = document.createElement("div");
    datosCabeceraPedido.className = "lista-pedido-datos-cabecera";
    datosCabeceraPedido.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:-45px 0 2px;padding:4px 2px;color:#17365d;font-size:14px;font-weight:750;";
    const fechaCabeceraPedido = document.createElement("span");
    datosCabeceraPedido.appendChild(fechaCabeceraPedido);
    columnaPedido.appendChild(datosCabeceraPedido);

    const lista = document.createElement("div");
    lista.style.cssText = "display:grid;grid-template-columns:minmax(0,1fr);gap:12px;overflow:visible;padding:2px 6px 2px 2px;";
    const pedidoVacio = document.createElement("div");
    pedidoVacio.className = "lista-pedido-vacio";
    pedidoVacio.style.cssText = "display:none;min-height:175px;align-items:center;justify-content:center;flex-direction:column;gap:8px;text-align:center;color:#17365d;";
    columnaPedido.appendChild(pedidoVacio);
    columnaPedido.appendChild(lista);

    const historialZona = document.createElement("section");
    historialZona.className = "lista-pedido-historial";
    historialZona.style.cssText = "display:none;position:relative;top:-20px;margin-top:0;padding:18px;border:1px solid #dce4ef;border-radius:12px;background:#fff;";
    columnaPedido.insertBefore(historialZona, estado);

    let grupos = new Map();
    let ventasIncluidas = 0;
    let fechaDia = "";
    let corteAnterior = null;

    const fechaLocalISO = fecha => {
        const partes = new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit"
        }).formatToParts(fecha);
        const valores = Object.fromEntries(partes.map(p => [p.type, p.value]));
        return valores.year + "-" + valores.month + "-" + valores.day;
    };
    const ordenarProveedores = proveedores => [...proveedores].sort((a, b) => {
        const orden = ["Albatros", "La Fragua"];
        const ia = orden.indexOf(a), ib = orden.indexOf(b);
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        return a.localeCompare(b, "es");
    });
    const dibujarPedidoSeleccionado = () => {
        const proveedor = selector.value;
        lista.replaceChildren();
        if (!proveedor || !grupos.has(proveedor)) {
            estado.textContent = "No hay productos pendientes para este distribuidor.";
            whatsapp.disabled = true;
            return;
        }
        const tarjeta = document.createElement("section");
        tarjeta.style.cssText = "border:1px solid #ddd;border-radius:10px;padding:14px;background:#fff;";
        const subtitulo = document.createElement("h3");
        subtitulo.textContent = "PEDIDO PARA " + proveedor.toLocaleUpperCase("es");
        subtitulo.style.cssText = "margin:0 0 10px;";
        const ul = document.createElement("ul");
        ul.style.cssText = "margin:0;padding-left:20px;line-height:1.8;";
        [...grupos.get(proveedor).entries()].sort((a,b) => a[0].localeCompare(b[0], "es")).forEach(([nombre, cantidad]) => {
            const li = document.createElement("li");
            li.textContent = nombre + ".  " + cantidad;
            ul.appendChild(li);
        });
        tarjeta.append(subtitulo, ul);
        lista.appendChild(tarjeta);
        whatsapp.disabled = false;
    };

    try {
        fechaDia = fechaLocalISO(new Date());
        const inicioDia = new Date(fechaDia + "T00:00:00-06:00");
        const siguienteDia = new Date(inicioDia.getTime() + 24 * 60 * 60 * 1000);

        const { data: cortes, error: errorCortes } = await clienteSupabase
            .from("pedidos_diarios_codmar")
            .select("id,cerrado_en")
            .eq("cliente_id", clienteId)
            .eq("fecha_pedido", fechaDia)
            .order("cerrado_en", { ascending: false })
            .limit(1);
        if (errorCortes) throw errorCortes;
        corteAnterior = cortes?.[0]?.cerrado_en || null;

        let consultaVentas = clienteSupabase
            .from("ventas_codmar")
            .select("id,creado_en,canal")
            .eq("cliente_id", clienteId)
            .eq("estado", "confirmada")
            .gte("creado_en", inicioDia.toISOString())
            .lt("creado_en", siguienteDia.toISOString())
            .order("creado_en", { ascending: true })
            .limit(5000);
        if (corteAnterior) consultaVentas = consultaVentas.gt("creado_en", corteAnterior);
        const { data: ventas, error: errorVentas } = await consultaVentas;
        if (errorVentas) throw errorVentas;
        ventasIncluidas = (ventas || []).length;

        const idsVentas = (ventas || []).map(v => v.id);
        if (idsVentas.length) {
            const { data: detalles, error: errorDetalles } = await clienteSupabase
                .from("ventas_detalle_codmar")
                .select("producto_id,producto_nombre,cantidad")
                .eq("cliente_id", clienteId)
                .in("venta_id", idsVentas);
            if (errorDetalles) throw errorDetalles;

            const idsProductos = [...new Set((detalles || []).map(d => d.producto_id).filter(Boolean))];
            let productos = [];
            if (idsProductos.length) {
                const { data, error } = await clienteSupabase
                    .from("catalogo_codmar")
                    .select("id,nombre,distribuidor")
                    .eq("cliente_id", clienteId)
                    .in("id", idsProductos);
                if (error) throw error;
                productos = data || [];
            }
            const porId = new Map(productos.map(p => [String(p.id), p]));
            (detalles || []).forEach(detalle => {
                const producto = porId.get(String(detalle.producto_id));
                const proveedor = String(producto?.distribuidor || "SIN DISTRIBUIDOR ASIGNADO").trim();
                const nombre = String(producto?.nombre || detalle.producto_nombre || "Producto sin nombre").trim();
                if (!grupos.has(proveedor)) grupos.set(proveedor, new Map());
                const productosProveedor = grupos.get(proveedor);
                const cantidad = Math.max(0, Number(detalle.cantidad) || 1);
                productosProveedor.set(nombre, (productosProveedor.get(nombre) || 0) + cantidad);
            });
        }

        const proveedores = ordenarProveedores(grupos.keys());
        const proveedoresConPedido = proveedores.filter(p => p.toLocaleUpperCase("es") !== "SIN DISTRIBUIDOR ASIGNADO");
        selector.replaceChildren();
        proveedoresConPedido.forEach(proveedor => {
            const opcion = document.createElement("option");
            opcion.value = proveedor;
            opcion.textContent = proveedor;
            selector.appendChild(opcion);
        });
        selector.addEventListener("change", dibujarPedidoSeleccionado);

        estado.textContent = "";
        fechaCabeceraPedido.textContent = ventasIncluidas > 0 && grupos.size > 0
            ? "FECHA DEL PEDIDO: " + fechaDia.split("-").reverse().join("/")
            : "";
        if (proveedoresConPedido.length) {
            selector.value = proveedoresConPedido[0];
            pedidoVacio.style.display = "none";
            dibujarPedidoSeleccionado();
        } else {
            selectorZona.style.display = "none";
            pedidoVacio.style.display = "flex";
            whatsapp.disabled = true;
        }
        archivar.disabled = !ventasIncluidas || !grupos.size;
        archivar.addEventListener("click", async () => {
            if (!ventasIncluidas || !grupos.size) return;
            const confirmar = window.confirm("¿Archivar el pedido pendiente de hoy? Se conservará en el historial. Las ventas y el inventario NO se borrarán. Después de archivar, las nuevas ventas comenzarán un pedido nuevo.");
            if (!confirmar) return;
            archivar.disabled = true;
            archivar.textContent = "ARCHIVANDO...";
            try {
                const pedidos = ordenarProveedores(grupos.keys()).map(distribuidor => ({
                    distribuidor,
                    productos: [...grupos.get(distribuidor).entries()]
                        .sort((a,b) => a[0].localeCompare(b[0], "es"))
                        .map(([nombre, cantidad]) => ({ nombre, cantidad }))
                }));
                const totalProductos = pedidos.reduce((total, grupo) =>
                    total + grupo.productos.reduce((suma, producto) => suma + Number(producto.cantidad || 0), 0), 0);
                const { error } = await clienteSupabase.from("pedidos_diarios_codmar").insert({
                    cliente_id: clienteId,
                    fecha_pedido: fechaDia,
                    cerrado_en: new Date().toISOString(),
                    ventas_incluidas: ventasIncluidas,
                    total_productos: totalProductos,
                    pedidos
                });
                if (error) throw error;
                window.alert("Pedido archivado correctamente. La lista activa quedó en ceros; las ventas originales siguen guardadas.");
                mostrarListaPedidoAdministracion(contenedor);
            } catch (error) {
                console.error("No se pudo archivar el pedido diario:", error);
                window.alert("No se pudo archivar el pedido: " + (error.message || "Error desconocido."));
                archivar.disabled = false;
                archivar.textContent = "ARCHIVAR PEDIDO";
            }
        });

        whatsapp.addEventListener("click", () => {
            const proveedor = selector.value;
            if (!proveedor || !grupos.has(proveedor)) return;
            const lineas = ["PEDIDO CODMAR", ""];
            [...grupos.get(proveedor).entries()]
                .sort((a, b) => a[0].localeCompare(b[0], "es"))
                .forEach(([nombre, cantidad]) => lineas.push(nombre + " " + cantidad));
            window.open("https://wa.me/?text=" + encodeURIComponent(lineas.join("\n")), "_blank", "noopener,noreferrer");
        });

        historialBoton.addEventListener("click", async () => {
            const visible = historialZona.style.display !== "none";
            if (visible) {
                historialZona.style.display = "none";
                historialZona.replaceChildren();
                overlay.classList.remove("historial-expandido");
                return;
            }
            historialZona.style.display = "block";
            overlay.classList.add("historial-expandido");
            historialZona.textContent = "Consultando historial...";
            try {
                const { data: archivos, error } = await clienteSupabase
                    .from("pedidos_diarios_codmar")
                    .select("id,fecha_pedido,cerrado_en,ventas_incluidas,total_productos,pedidos")
                    .eq("cliente_id", clienteId)
                    .order("cerrado_en", { ascending: false })
                    .limit(100);
                if (error) throw error;
                historialZona.replaceChildren();
                const h = document.createElement("h3");
                h.textContent = "HISTORIAL DE PEDIDOS ARCHIVADOS";
                historialZona.appendChild(h);
                if (!archivos?.length) {
                    const vacio = document.createElement("p");
                    vacio.textContent = "Todavía no hay pedidos archivados.";
                    historialZona.appendChild(vacio);
                    return;
                }
                archivos.forEach(archivo => {
                    const bloque = document.createElement("details");
                    bloque.style.cssText = "padding:10px 0;border-bottom:1px solid #ddd;";
                    const resumen = document.createElement("summary");
                    const fecha = String(archivo.fecha_pedido || "").split("-").reverse().join("/");
                    const hora = archivo.cerrado_en ? new Date(archivo.cerrado_en).toLocaleTimeString("es-MX", { timeZone: "America/Mexico_City", hour: "2-digit", minute: "2-digit" }) : "";
                    resumen.textContent = fecha + " · " + hora + " · " + archivo.total_productos + " piezas";
                    bloque.appendChild(resumen);
                    (archivo.pedidos || []).forEach(grupo => {
                        const h4 = document.createElement("h4");
                        h4.textContent = "PEDIDO PARA " + String(grupo.distribuidor || "").toLocaleUpperCase("es");
                        const ul = document.createElement("ul");
                        (grupo.productos || []).forEach(producto => {
                            const li = document.createElement("li");
                            li.textContent = String(producto.nombre || "Producto") + ".  " + Number(producto.cantidad || 0);
                            ul.appendChild(li);
                        });
                        bloque.append(h4, ul);
                    });
                    historialZona.appendChild(bloque);
                });
            } catch (error) {
                console.error("No se pudo consultar el historial de pedidos:", error);
                historialZona.textContent = "No se pudo consultar el historial: " + (error.message || "Error desconocido.");
            }
        });
    } catch (error) {
        console.error("No se pudo cargar la lista de pedido:", error);
        estado.textContent = "No se pudo cargar la lista de pedido: " + (error.message || "Error desconocido.");
        archivar.disabled = true;
        whatsapp.disabled = true;
    }
    // Mostrar la ventana únicamente cuando su contenido inicial ya está preparado.
    if (overlay.isConnected === false) document.body.appendChild(overlay);
}

async function mostrarInventarioAdministracion(contenedor) {
    if (!contenedor) return;

    contenedor.replaceChildren();
    contenedor.style.zIndex = "800";
    const vistaMovilInventario = window.matchMedia("(max-width: 768px)").matches;
    const seccion = document.createElement("section");
    seccion.className = "catalogo-medicamentos-codmar inventario-administracion";
    seccion.style.cssText = "width:100%;max-width:1200px;margin:0 auto;padding:16px;box-sizing:border-box;";

    const zonaFija = document.createElement("div");
    zonaFija.className = "inventario-cabecera";
    zonaFija.style.cssText = "position:relative;top:auto;left:auto;width:100%;z-index:2;background:#fff;padding:0;box-sizing:border-box;box-shadow:none;";

    const encabezado = document.createElement("div");
    encabezado.className = "inventario-encabezado";
    encabezado.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;";
    const titulo = document.createElement("h2");
    titulo.className = "inventario-titulo";
    titulo.textContent = "INVENTARIO";
    const accionesEncabezado = document.createElement("div");
    accionesEncabezado.className = "inventario-acciones";
    accionesEncabezado.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";
    const regresar = document.createElement("button");
    regresar.type = "button";
    regresar.textContent = "SALIR DEL INVENTARIO";
    regresar.className = "inventario-boton-regresar";
    regresar.addEventListener("click", () => cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo));
    accionesEncabezado.append(regresar);
    encabezado.append(titulo, accionesEncabezado);
    zonaFija.appendChild(encabezado);

    const nota = document.createElement("p");
    nota.className = "inventario-nota";
    nota.textContent = "Consulta de existencias registradas por producto y categoría. Los distribuidores se consultan y administran desde los pedidos.";
    nota.style.cssText = "margin:0 0 16px;color:#555;";
    zonaFija.appendChild(nota);

    const tituloResumen = document.createElement("h3");
    tituloResumen.className = "inventario-subtitulo inventario-subtitulo-resumen";
    tituloResumen.textContent = "RESUMEN GENERAL";
    const resumen = document.createElement("div");
    resumen.className = "inventario-resumen";
    resumen.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;";
    const tituloConsulta = document.createElement("h3");
    tituloConsulta.className = "inventario-subtitulo";
    tituloConsulta.textContent = "CONSULTA DE PRODUCTOS";
    const pestanasCategorias = document.createElement("div");
    pestanasCategorias.className = "inventario-pestanas-categorias";
    pestanasCategorias.setAttribute("role", "group");
    pestanasCategorias.setAttribute("aria-label", "Categorías del inventario");
    const filtros = document.createElement("div");
    filtros.className = "inventario-filtros";
    filtros.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin:12px 0;";
    const buscar = document.createElement("input");
    buscar.type = "search";
    buscar.className = "inventario-buscar";
    buscar.placeholder = "Buscar producto...";
    buscar.setAttribute("aria-label", "Buscar producto en inventario");
    buscar.style.cssText = "min-width:220px;max-width:100%;padding:9px;border:1px solid #ccc;border-radius:6px;";

    // Lector EAN: los lectores USB escriben el código como teclado y envían Enter.
    const lectorCodigo = document.createElement("input");
    lectorCodigo.type = "text";
    lectorCodigo.className = "inventario-lector-ean";
    lectorCodigo.inputMode = "numeric";
    lectorCodigo.autocomplete = "off";
    lectorCodigo.placeholder = "Escanear código de barras EAN...";
    lectorCodigo.setAttribute("aria-label", "Escanear código de barras EAN");
    lectorCodigo.style.cssText = "min-width:240px;max-width:100%;padding:9px;border:2px solid #159c96;border-radius:6px;";
    const categoria = document.createElement("select");
    categoria.className = "inventario-categoria";
    categoria.setAttribute("aria-label", "Filtrar por categoría");
    categoria.tabIndex = -1;
    categoria.style.display = "none";
    categoria.style.cssText = "padding:9px;border:1px solid #ccc;border-radius:6px;min-width:190px;";
    const opcionTodasCategorias = document.createElement("option");
    opcionTodasCategorias.value = "";
    opcionTodasCategorias.textContent = "Todas las categorías";
    categoria.appendChild(opcionTodasCategorias);

    filtros.append(buscar, lectorCodigo, categoria);
    zonaFija.append(tituloResumen, resumen, tituloConsulta, pestanasCategorias, filtros);

    const tituloDetalle = document.createElement("h3");
    tituloDetalle.className = "inventario-subtitulo inventario-subtitulo-detalle";
    tituloDetalle.textContent = "DETALLE DEL INVENTARIO";
    const estado = document.createElement("p");
    estado.textContent = "Cargando inventario...";
    estado.setAttribute("role", "status");
    estado.className = "inventario-estado";
    const tablaContenedor = document.createElement("div");
    tablaContenedor.className = "inventario-tabla-contenedor";
    tablaContenedor.style.cssText = "width:100%;overflow-x:auto;border:1px solid #ddd;border-radius:8px;";
    const tabla = document.createElement("table");
    tabla.className = "inventario-tabla";
    tabla.style.cssText = "width:100%;min-width:560px;border-collapse:collapse;text-align:left;";
    const thead = document.createElement("thead");
    const filaTitulos = document.createElement("tr");
    ["Producto", "EAN / Código de barras", "Existencia", "Caducidad"].forEach(texto => {
        const th = document.createElement("th");
        th.textContent = texto;
        th.style.cssText = "padding:10px;border-bottom:1px solid #ddd;background:#f5f7f7;white-space:nowrap;";
        filaTitulos.appendChild(th);
    });
    thead.appendChild(filaTitulos);
    const tbody = document.createElement("tbody");
    tabla.append(thead, tbody);
    tablaContenedor.appendChild(tabla);
    const espacioZonaFija = document.createElement("div");
    espacioZonaFija.setAttribute("aria-hidden", "true");
    espacioZonaFija.style.height = "0px";
    const zonaLista = document.createElement("div");
    zonaLista.className = "inventario-lista";
    zonaLista.style.cssText = "position:relative;z-index:1;background:#fff;";
    zonaLista.append(tituloDetalle, estado, tablaContenedor);
    seccion.append(zonaFija, espacioZonaFija, zonaLista);
    contenedor.appendChild(seccion);

    try {
        const { data, error } = await clienteSupabase
            .from("catalogo_codmar")
            .select("id,nombre,categoria,codigo_barras,existencia,caducidad,precio_publico,precio_codmar,precio_costo")
            .eq("cliente_id", clienteId)
            .eq("activo", true)
            .order("nombre", { ascending: true })
            .range(0, 1999);
        if (error) throw error;

        const productos = Array.isArray(data) ? data : [];

        // Categorías estándar de CODMAR: iguales para todos los clientes y a la tienda.
        const categoriasInventario = [
            "Medicamentos",
            "Medicamentos similares",
            "Medicamentos OTC",
            "Material de curación",
            "Perfumería",
            "Misceláneos"
        ];

        function normalizarCategoriaInventario(valor) {
            const clave = String(valor || "")
                .trim()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLocaleLowerCase("es")
                .replace(/\s+/g, " ");

            const equivalencias = {
                "medicamentos": "medicamentos",
                "medicamentos similares": "medicamentos similares",
                "medicamentos otc": "medicamentos otc",
                "medicamentos de otc": "medicamentos otc",
                "medicamento otc": "medicamentos otc",
                "otc": "medicamentos otc",
                "material de curacion": "material de curacion",
                "perfumeria": "perfumeria",
                "miscelaneos": "miscelaneos"
            };

            return equivalencias[clave] || clave;
        }

        categoriasInventario.forEach(nombreCategoria => {
            const opcion = document.createElement("option");
            opcion.value = nombreCategoria;
            opcion.textContent = nombreCategoria;
            categoria.appendChild(opcion);

            const botonCategoria = document.createElement("button");
            botonCategoria.type = "button";
            botonCategoria.className = "inventario-pestana";
            botonCategoria.textContent = nombreCategoria;
            botonCategoria.addEventListener("click", () => {
                categoria.value = nombreCategoria;
                categoria.dispatchEvent(new Event("change"));
            });
            pestanasCategorias.appendChild(botonCategoria);
        });
        const botonTodas = document.createElement("button");
        botonTodas.type = "button";
        botonTodas.className = "inventario-pestana inventario-pestana-todas";
        botonTodas.textContent = "Todas";
        botonTodas.addEventListener("click", () => {
            categoria.value = "";
            categoria.dispatchEvent(new Event("change"));
        });
        pestanasCategorias.appendChild(botonTodas);

        // Al abrir Inventario, mostrar Medicamentos por defecto.
        // El usuario puede cambiar de categoría desde el mismo selector.
        categoria.value = "Medicamentos";

        const conExistencia = productos.filter(producto => producto.existencia !== null && producto.existencia !== undefined).length;
        const tarjetasResumen = [
            ["Productos activos", productos.length],
            ["Con existencia registrada", conExistencia]
        ];
        tarjetasResumen.forEach(([etiqueta, valor], indice) => {
            const tarjeta = document.createElement("div");
            tarjeta.dataset.tipoResumen = String(indice);
            tarjeta.className = "inventario-tarjeta-resumen";
            tarjeta.style.cssText = "padding:10px 14px;border:1px solid #ddd;border-radius:8px;min-width:150px;background:#fff;";
            const nombre = document.createElement("div");
            nombre.textContent = etiqueta;
            nombre.className = "inventario-resumen-etiqueta";
            nombre.style.cssText = "font-size:12px;color:#666;";
            const numero = document.createElement("strong");
            numero.textContent = Number(valor).toLocaleString("es-MX");
            numero.className = "inventario-resumen-numero";
            numero.style.cssText = "display:block;font-size:20px;margin-top:3px;";
            const icono = document.createElement("span");
            icono.className = "inventario-resumen-icono";
            icono.textContent = ["▦", "✓", "▤"][indice] || "•";
            tarjeta.append(icono, nombre, numero);
            resumen.appendChild(tarjeta);
        });
        espacioZonaFija.style.height = "0px";

        function dibujarFilas() {
            const termino = buscar.value.trim().toLocaleLowerCase("es");
            const filtroCategoria = categoria.value;
            pestanasCategorias.querySelectorAll(".inventario-pestana").forEach(boton => {
                const activa = boton.textContent === (filtroCategoria || "Todas");
                boton.classList.toggle("activa", activa);
                boton.setAttribute("aria-pressed", activa ? "true" : "false");
            });
            const mostrarPreciosMedicamentos = normalizarCategoriaInventario(filtroCategoria) === "medicamentos";
            const encabezados = ["Producto", "EAN / Código de barras", "Existencia", "Caducidad"];
            if (mostrarPreciosMedicamentos) encabezados.push("Precio máximo público", "Precio CODMAR", "Precio costo");
            filaTitulos.replaceChildren();
            encabezados.forEach(texto => {
                const th = document.createElement("th");
                th.textContent = texto;
                th.style.cssText = "padding:10px;border-bottom:1px solid #ddd;background:#f5f7f7;white-space:nowrap;";
                filaTitulos.appendChild(th);
            });
            tabla.style.minWidth = mostrarPreciosMedicamentos ? "980px" : "700px";

            const visibles = productos.filter(producto => {
                const nombreCompleto = String(producto.nombre || "").toLocaleLowerCase("es");
                const coincideTexto = !termino || nombreCompleto.includes(termino);
                const coincideCategoria = !filtroCategoria ||
                    normalizarCategoriaInventario(producto.categoria) === normalizarCategoriaInventario(filtroCategoria);
                return coincideTexto && coincideCategoria;
            });
            tbody.replaceChildren();
            visibles.forEach(producto => {
                const fila = document.createElement("tr");
                fila.dataset.productoId = String(producto.id);
                [producto.nombre || "Sin nombre",
                    producto.codigo_barras || "—",
                    producto.existencia === null || producto.existencia === undefined ? "Sin dato" : String(producto.existencia),
                    producto.caducidad || "—"].forEach((valor, indice) => {
                    const td = document.createElement("td");
                    td.textContent = valor;
                    td.style.cssText = "padding:9px 10px;border-bottom:1px solid #eee;vertical-align:top;";
                    if (indice === 1) {
                        td.style.fontFamily = "monospace";
                        td.style.whiteSpace = "nowrap";
                    }
                    if (indice === 3) {
                        td.style.fontWeight = "600";
                        td.style.textAlign = "center";
                    }
                    fila.appendChild(td);
                });

                if (mostrarPreciosMedicamentos) {
                    const formatoPrecio = valor => valor === null || valor === undefined || valor === ""
                        ? "Sin dato"
                        : Number(valor).toLocaleString("es-MX", { style: "currency", currency: "MXN" });

                    [producto.precio_publico, producto.precio_codmar, producto.precio_costo].forEach(valor => {
                        const td = document.createElement("td");
                        td.textContent = formatoPrecio(valor);
                        td.style.cssText = "padding:9px 10px;border-bottom:1px solid #eee;white-space:nowrap;";
                        fila.appendChild(td);
                    });

                }
                tbody.appendChild(fila);
            });
            estado.textContent = visibles.length.toLocaleString("es-MX") + " productos mostrados de " + productos.length.toLocaleString("es-MX") + ".";
        }
        // El lector localiza el producto por coincidencia exacta del EAN.
        lectorCodigo.addEventListener("keydown", function (evento) {
            if (evento.key !== "Enter") return;
            evento.preventDefault();

            const codigoLeido = String(lectorCodigo.value || "").replace(/\D/g, "");
            if (!codigoLeido) return;

            const encontrado = productos.find(producto =>
                String(producto.codigo_barras || "").replace(/\D/g, "") === codigoLeido
            );

            if (!encontrado) {
                estado.textContent = "No encontré un producto con el código EAN " + codigoLeido + ". Verifica que el código esté registrado.";
                lectorCodigo.select();
                return;
            }

            buscar.value = "";
            const opcionCategoria = Array.from(categoria.options).find(opcion =>
                normalizarCategoriaInventario(opcion.value) === normalizarCategoriaInventario(encontrado.categoria)
            );
            categoria.value = opcionCategoria ? opcionCategoria.value : "";
            dibujarFilas();

            const filaEncontrada = Array.from(tbody.querySelectorAll("tr")).find(fila =>
                fila.dataset.productoId === String(encontrado.id)
            );
            if (filaEncontrada) {
                filaEncontrada.style.background = "#e7f7f4";
                filaEncontrada.style.outline = "2px solid #159c96";
                filaEncontrada.scrollIntoView({ behavior: "smooth", block: "center" });
            }

            estado.textContent = "Código leído correctamente: " + encontrado.nombre + " · EAN " + codigoLeido;
            lectorCodigo.value = "";
            lectorCodigo.focus();
        });

        buscar.addEventListener("input", dibujarFilas);
        categoria.addEventListener("change", dibujarFilas);
        dibujarFilas();
        // Evitar que el teclado del celular se abra solo y cubra el inventario.
        if (!vistaMovilInventario) lectorCodigo.focus();
    } catch (error) {
        console.error("Error al cargar inventario:", error);
        estado.textContent = "No se pudo cargar el inventario: " + (error.message || "error desconocido.");
    }
}

async function cargarMedicamentosCatalogo(offset = 0, agregar = false, terminoBusqueda = terminoBusquedaCatalogo) {
    const idSolicitudCatalogo = ++secuenciaCargaCatalogo;
    terminoBusquedaCatalogo = String(terminoBusqueda || "").trim();
    const categoriasMenuAdministracion = obtenerCategoriasMenuAdministracion();

    if (!categoriasMenuAdministracion.some(opcion => opcion.clave === categoriaSeleccionadaAdministracion)) {
        const categoriaPredeterminada = categoriasMenuAdministracion.find(
            opcion => opcion.clave === "medicamentos"
        ) || categoriasMenuAdministracion[0];
        categoriaSeleccionadaAdministracion = categoriaPredeterminada?.clave || "";
    }

    const opcionAdministracionSeleccionada = categoriasMenuAdministracion.find(
        opcion => opcion.clave === categoriaSeleccionadaAdministracion
    );

    const contenedor = document.querySelector(".contenido-inicio");

    if (!contenedor) {
        return;
    }

    const tamanoPagina = 50;
    let seccion;
    let lista;

    try {

        if (agregar) {
            seccion = contenedor.querySelector(".catalogo-medicamentos-codmar");
            lista = seccion?.querySelector(".lista-medicamentos-codmar");

            if (!seccion || !lista) {
                return;
            }
        } else {
            const seccionAnterior =
                contenedor.querySelector(".catalogo-medicamentos-codmar");

            if (seccionAnterior?._observadorCarga) {
                seccionAnterior._observadorCarga.disconnect();
            }
            if (seccionAnterior?._observadorBotonesAdmin) {
                seccionAnterior._observadorBotonesAdmin.disconnect();
            }

            contenedor.innerHTML = "";
            seccion = document.createElement("section");
            seccion.className = "catalogo-medicamentos-codmar";

            const titulo = document.createElement("h2");
            titulo.textContent = opcionAdministracionSeleccionada?.nombre
                ? opcionAdministracionSeleccionada.nombre.toLocaleUpperCase("es")
                : "CATÁLOGO";

            // En el sistema administrativo solo se muestra el acceso de ADMINISTRACIÓN.
            // Las ventas se realizan desde la página pública de tienda.
            const controlesModo = document.createElement("div");
            controlesModo.className = "controles-modo-catalogo";

            const botonAdministracion = document.createElement("button");
            botonAdministracion.textContent = "ADMINISTRACIÓN";
            botonAdministracion.type = "button";
            botonAdministracion.classList.add("modo-activo");

            controlesModo.appendChild(botonAdministracion);

            const botonActualizarPreciosPrincipal = document.createElement("button");
            botonActualizarPreciosPrincipal.textContent = "ACTUALIZAR PRECIOS";
            botonActualizarPreciosPrincipal.type = "button";
            botonActualizarPreciosPrincipal.classList.add("modo-activo");
            botonActualizarPreciosPrincipal.addEventListener(
                "click",
                abrirVentanaActualizarPrecios
            );
            controlesModo.appendChild(botonActualizarPreciosPrincipal);

            const botonSeleccion = document.createElement("button");
            botonSeleccion.type = "button";
            botonSeleccion.textContent = modoSeleccionBorradoAdministracion ? "CANCELAR SELECCIÓN" : "SELECCIONAR PRODUCTOS";
            botonSeleccion.title = "Marcar productos individualmente para borrarlos";
            botonSeleccion.classList.add("modo-activo");
            botonSeleccion.addEventListener("click", function () {
                modoSeleccionBorradoAdministracion = !modoSeleccionBorradoAdministracion;
                productosSeleccionadosAdministracion.clear();
                cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);
            });
            controlesModo.appendChild(botonSeleccion);

            const botonInventario = document.createElement("button");
            botonInventario.type = "button";
            botonInventario.textContent = "INVENTARIO";
            botonInventario.classList.add("modo-activo");
            botonInventario.addEventListener("click", function () {
                mostrarInventarioAdministracion(document.querySelector(".contenido-inicio"));
            });
            controlesModo.appendChild(botonInventario);

            // La lista de pedidos se accede desde Administración, no desde Inventario.
            // Se conserva la misma ventana y toda su funcionalidad existente.
            const botonListaPedidos = document.createElement("button");
            botonListaPedidos.type = "button";
            botonListaPedidos.textContent = "LISTA DE PEDIDOS";
            botonListaPedidos.classList.add("modo-activo");
            botonListaPedidos.addEventListener("click", function () {
                mostrarListaPedidoAdministracion(document.querySelector(".contenido-inicio"));
            });
            const botonVentasMostrador = document.createElement("button");
            botonVentasMostrador.type = "button";
            botonVentasMostrador.textContent = "VENTAS";
            botonVentasMostrador.classList.add("modo-activo");
            botonVentasMostrador.addEventListener("click", function () {
                mostrarVentasMostradorAdministracion(document.querySelector(".contenido-inicio"));
            });
            controlesModo.appendChild(botonVentasMostrador);

            // Reutilizar el botón original: conserva su contador y su listener.
            // La referencia global permite reinsertarlo tras cada reconstrucción del catálogo.
            const botonPedidosBarra = window.__codmarBotonPedidosRecibidos ||
                document.getElementById("boton-pedidos-recibidos");
            if (botonPedidosBarra) {
                window.__codmarBotonPedidosRecibidos = botonPedidosBarra;
                botonPedidosBarra.style.cssText = "";
                botonPedidosBarra.classList.add("modo-activo");
                controlesModo.appendChild(botonPedidosBarra);
            }
            // Mantener Lista de pedidos inmediatamente junto a Pedidos recibidos.
            controlesModo.appendChild(botonListaPedidos);

            if (modoSeleccionBorradoAdministracion) {
                const botonBorrarSeleccionados = document.createElement("button");
                botonBorrarSeleccionados.type = "button";
                botonBorrarSeleccionados.className = "boton-borrar-seleccionados-admin modo-activo";
                botonBorrarSeleccionados.textContent = "BORRAR SELECCIONADOS (" + productosSeleccionadosAdministracion.size + ")";
                botonBorrarSeleccionados.disabled = productosSeleccionadosAdministracion.size === 0;
                botonBorrarSeleccionados.addEventListener("click", function () {
                    eliminarProductosSeleccionadosAdministracion(opcionAdministracionSeleccionada, botonBorrarSeleccionados);
                });
                controlesModo.appendChild(botonBorrarSeleccionados);
            }

            // Barra fija de Administración: conserva visibles todos los botones
            // principales y los botones de categoría, igual que los controles de Inventario.
            const zonaBotonesFija = document.createElement("div");
            zonaBotonesFija.className = "zona-botones-fija-administracion";
            zonaBotonesFija.style.cssText = "position:fixed;top:101px;left:0;width:100vw;z-index:900;background:#fff;padding:8px 16px 10px;box-sizing:border-box;box-shadow:0 4px 8px rgba(0,0,0,.10);";
            zonaBotonesFija.appendChild(controlesModo);

            const controlesCategoria = document.createElement("div");
            controlesCategoria.className = "filtros-categoria-administracion";
            controlesCategoria.style.display = "flex";
            controlesCategoria.style.flexWrap = "wrap";
            controlesCategoria.style.justifyContent = "center";
            controlesCategoria.style.gap = "8px";
            controlesCategoria.style.margin = "12px 0 16px";

            categoriasMenuAdministracion.forEach(function (opcion) {
                const botonCategoria = document.createElement("button");
                botonCategoria.type = "button";
                botonCategoria.textContent = opcion.nombre;
                botonCategoria.className = "boton-categoria-administracion";
                botonCategoria.style.border = "1px solid #159c96";
                botonCategoria.style.borderRadius = "8px";
                botonCategoria.style.padding = "9px 14px";
                botonCategoria.style.background = categoriaSeleccionadaAdministracion === opcion.clave ? "#159c96" : "#ffffff";
                botonCategoria.style.color = categoriaSeleccionadaAdministracion === opcion.clave ? "#ffffff" : "#222222";
                botonCategoria.style.fontWeight = "600";
                botonCategoria.style.cursor = "pointer";
                botonCategoria.addEventListener("click", function () {
                    if (categoriaSeleccionadaAdministracion === opcion.clave) return;
                    categoriaSeleccionadaAdministracion = opcion.clave;
                    productosSeleccionadosAdministracion.clear();
                    cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);
                });
                controlesCategoria.appendChild(botonCategoria);
            });

            zonaBotonesFija.appendChild(controlesCategoria);

            lista = document.createElement("div");
            lista.className = "lista-medicamentos-codmar";
            const espacioBotonesFijos = document.createElement("div");
            espacioBotonesFijos.setAttribute("aria-hidden", "true");
            espacioBotonesFijos.style.height = "0px";
            seccion.append(zonaBotonesFija, espacioBotonesFijos, titulo, lista);
            contenedor.appendChild(seccion);

            // Reserva el alto real de las dos filas de botones para que
            // el título y los productos nunca queden ocultos debajo de la barra.
            const ajustarEspacioBotonesFijos = () => {
                espacioBotonesFijos.style.height = zonaBotonesFija.offsetHeight + "px";
            };
            ajustarEspacioBotonesFijos();
            if (typeof ResizeObserver !== "undefined") {
                const observadorBotonesAdmin = new ResizeObserver(ajustarEspacioBotonesFijos);
                observadorBotonesAdmin.observe(zonaBotonesFija);
                seccion._observadorBotonesAdmin = observadorBotonesAdmin;
            }
            window.addEventListener("resize", ajustarEspacioBotonesFijos);
        }

        let consultaCatalogo = clienteSupabase
            .from("catalogo_codmar")
            .select("id,nombre,presentacion,categoria,precio_publico,precio_codmar,precio_costo,tachar_precio_publico,imagen_url,imagen_path")
            .eq("cliente_id", clienteId)
            .eq("activo", true);

        // Al buscar, no limitar por la categoría seleccionada: buscar en todo el catálogo activo.
        // Sin término de búsqueda se conserva el filtro normal por categoría.
        if (!terminoBusquedaCatalogo) {
            consultaCatalogo = opcionAdministracionSeleccionada
                ? consultaCatalogo.ilike("categoria", opcionAdministracionSeleccionada.valores[0])
                : consultaCatalogo.eq("categoria", "");
        }

        let palabrasBusquedaCatalogo = [];
        if (terminoBusquedaCatalogo) {
            const terminoSeguro = terminoBusquedaCatalogo
                .replace(/[,%()\\]/g, " ")
                .replace(/\s+/g, " ")
                .trim()
                .toLocaleLowerCase("es");
            palabrasBusquedaCatalogo = terminoSeguro.split(" ").filter(Boolean);
            if (palabrasBusquedaCatalogo.length) {
                // Consultar una sola palabra en Supabase y validar todas localmente.
                const primeraPalabra = palabrasBusquedaCatalogo[0].replace(/[\\]/g, "");
                const patronBusqueda = "%" + primeraPalabra + "%";
                consultaCatalogo = consultaCatalogo.or(
                    "nombre.ilike." + patronBusqueda + ",presentacion.ilike." + patronBusqueda + ",categoria.ilike." + patronBusqueda
                );
            }
        }

        // En búsquedas no paginar antes del filtrado local: eso podía dejar fuera
        // coincidencias válidas cuando el primer término devolvía más de 50 filas.
        let consultaOrdenada = consultaCatalogo.order("nombre", { ascending: true });
        if (terminoBusquedaCatalogo) {
            consultaOrdenada = consultaOrdenada.limit(500);
        } else {
            consultaOrdenada = consultaOrdenada.range(offset, offset + tamanoPagina - 1);
        }
        let { data: medicamentosEncontrados, error } = await consultaOrdenada;

        if (error) {
            throw error;
        }

        const normalizarTextoBusqueda = valor => String(valor || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("es")
            .replace(/[^a-z0-9]+/g, "")
            .trim();

        let medicamentos = (medicamentosEncontrados || []).filter(medicamento => {
            if (!palabrasBusquedaCatalogo.length) return true;
            const textoMedicamento = normalizarTextoBusqueda([
                medicamento.nombre,
                medicamento.presentacion,
                medicamento.categoria
            ].filter(Boolean).join(" "));
            return palabrasBusquedaCatalogo.every(palabra =>
                textoMedicamento.includes(normalizarTextoBusqueda(palabra))
            );
        });

        // Respaldo: revisar el catálogo activo completo si la búsqueda inicial no encuentra coincidencias.
        if (terminoBusquedaCatalogo && medicamentos.length === 0) {
            const { data: catalogoCompleto, error: errorRespaldo } = await clienteSupabase
                .from("catalogo_codmar")
                .select("id,nombre,presentacion,categoria,precio_publico,precio_codmar,precio_costo,tachar_precio_publico,imagen_url,imagen_path")
                .eq("cliente_id", clienteId)
                .eq("activo", true)
                .order("nombre", { ascending: true })
                .limit(1000);

            if (errorRespaldo) throw errorRespaldo;
            medicamentos = (catalogoCompleto || []).filter(medicamento => {
                const textoMedicamento = normalizarTextoBusqueda([
                    medicamento.nombre,
                    medicamento.presentacion,
                    medicamento.categoria
                ].filter(Boolean).join(" "));
                return palabrasBusquedaCatalogo.every(palabra =>
                    textoMedicamento.includes(normalizarTextoBusqueda(palabra))
                );
            });
        }

        if (idSolicitudCatalogo !== secuenciaCargaCatalogo) return;

        if (!medicamentos || medicamentos.length === 0) {
            const botonAnterior = seccion.querySelector(".boton-cargar-mas-codmar");
            if (botonAnterior) {
                botonAnterior.remove();
            }
            if (seccion._observadorCarga) {
                seccion._observadorCarga.disconnect();
                seccion._observadorCarga = null;
            }
            if (offset === 0) {
                const aviso = document.createElement("p");
                aviso.className = "mensaje-catalogo-medicamentos";
                aviso.textContent = terminoBusquedaCatalogo
                    ? "No se encontraron productos que coincidan con: " + terminoBusquedaCatalogo
                    : "Todavía no hay productos registrados en esta categoría.";
                lista.appendChild(aviso);
            }
            return;
        }

        const formatoPrecio = new Intl.NumberFormat("es-MX", {
            style: "currency",
            currency: "MXN"
        });

        medicamentos.forEach(function (medicamento) {
            const tarjeta = document.createElement("article");
            tarjeta.className = "tarjeta-medicamento-codmar";

            if (modoSeleccionBorradoAdministracion) {
                const etiquetaSeleccion = document.createElement("label");
                etiquetaSeleccion.style.display = "flex";
                etiquetaSeleccion.style.alignItems = "center";
                etiquetaSeleccion.style.gap = "8px";
                etiquetaSeleccion.style.marginBottom = "10px";
                const casillaSeleccion = document.createElement("input");
                casillaSeleccion.type = "checkbox";
                casillaSeleccion.checked = productosSeleccionadosAdministracion.has(medicamento.id);
                casillaSeleccion.setAttribute("aria-label", "Seleccionar " + (medicamento.nombre || "producto"));
                etiquetaSeleccion.append(casillaSeleccion, document.createTextNode("Seleccionar para borrar"));
                casillaSeleccion.addEventListener("change", function () {
                    if (casillaSeleccion.checked) {
                        productosSeleccionadosAdministracion.set(medicamento.id, {
                            id: medicamento.id,
                            nombre: medicamento.nombre,
                            imagen_path: medicamento.imagen_path
                        });
                    } else {
                        productosSeleccionadosAdministracion.delete(medicamento.id);
                    }
                    actualizarBotonBorradoSeleccionadoAdministracion();
                });
                tarjeta.appendChild(etiquetaSeleccion);
            }

            if (medicamento.imagen_url || medicamento.imagen_path) {
                const imagen = document.createElement("img");
                const urlImagenCatalogo = medicamento.imagen_url || "";
                const urlImagenStorage = medicamento.imagen_path
                    ? clienteSupabase.storage.from("imagenes").getPublicUrl(medicamento.imagen_path).data.publicUrl
                    : "";
                imagen.alt = medicamento.nombre || "Producto";
                imagen.loading = "lazy";
                imagen.onerror = function () {
                    // Si falla la URL externa, recuperar el archivo propio de Supabase.
                    if (urlImagenStorage && this.dataset.intentoStorage !== "1" &&
                        this.src !== urlImagenStorage) {
                        this.dataset.intentoStorage = "1";
                        this.src = urlImagenStorage;
                        return;
                    }
                    this.style.display = "none";
                    console.warn("No se pudo cargar la fotografía del producto:", medicamento.id);
                };
                imagen.src = urlImagenCatalogo || urlImagenStorage;
                tarjeta.appendChild(imagen);

                {
                    const selectorImagen = document.createElement("input");
                    selectorImagen.type = "file";
                    selectorImagen.accept = "image/*";
                    selectorImagen.hidden = true;
                    selectorImagen.setAttribute("aria-label", "Cambiar foto de " + (medicamento.nombre || "producto"));

                    imagen.title = "Haz clic para cambiar la foto";
                    imagen.style.cursor = "pointer";
                    imagen.addEventListener("click", function (evento) {
                        evento.stopPropagation();

                        // En modo Actualizar precios, la foto selecciona el medicamento.
                        // Fuera de ese modo, conserva la función de cambiar la imagen.
                        if (ventanaActualizarPrecios?.classList.contains("formulario-abierto")) {
                            productoPrecioSeleccionado = medicamento;
                            productoSeleccionadoPrecio.textContent = medicamento.nombre +
                                (medicamento.presentacion ? " · " + medicamento.presentacion : "");
                            campoPrecioPublicoEditar.value = Number(medicamento.precio_publico ?? 0).toFixed(2);
                            campoPrecioCodmarEditar.value = Number(medicamento.precio_codmar ?? 0).toFixed(2);
                            if (campoPrecioCostoEditar) {
                                campoPrecioCostoEditar.value = medicamento.precio_costo === null || medicamento.precio_costo === undefined
                                    ? ""
                                    : Number(medicamento.precio_costo).toFixed(2);
                            }
                            mensajeActualizarPrecios.textContent = "Medicamento seleccionado. Modifica los precios y guarda los cambios. El costo es opcional; vacío conserva el costo anterior.";
                            return;
                        }

                        selectorImagen.click();
                    });

                    selectorImagen.addEventListener("change", async function () {
                        const nuevaImagen = selectorImagen.files[0];
                        if (!nuevaImagen || !nuevaImagen.type.startsWith("image/")) {
                            return;
                        }

                        const extension = (nuevaImagen.name.split(".").pop() || "jpg").toLowerCase();
                        const carpetaCategoria = (medicamento.categoria || "medicamentos")
                            .trim()
                            .toLowerCase()
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .replace(/[^a-z0-9]+/g, "_")
                            .replace(/^_|_$/g, "");
                        const rutaImagenNueva = `productos/${clienteId}/${carpetaCategoria}/${Date.now()}_${crypto.randomUUID()}.${extension}`;

                        try {
                            const { error: errorCarga } = await clienteSupabase.storage
                                .from("imagenes")
                                .upload(rutaImagenNueva, nuevaImagen, {
                                    upsert: false,
                                    contentType: nuevaImagen.type
                                });

                            if (errorCarga) throw errorCarga;

                            const { data: urlImagen } = clienteSupabase.storage
                                .from("imagenes")
                                .getPublicUrl(rutaImagenNueva);

                            const { error: errorActualizar } = await clienteSupabase
                                .from("catalogo_codmar")
                                .update({ imagen_url: urlImagen.publicUrl, imagen_path: rutaImagenNueva })
                                .eq("id", medicamento.id)
                                .eq("cliente_id", clienteId);

                            if (errorActualizar) {
                                await clienteSupabase.storage.from("imagenes").remove([rutaImagenNueva]);
                                throw errorActualizar;
                            }

                            await cargarMedicamentosCatalogo();
                        } catch (error) {
                            alert("No se pudo cambiar la fotografía: " + error.message);
                        }
                    });

                    tarjeta.appendChild(selectorImagen);
                }
            }

            const nombre = document.createElement("h3");
            nombre.textContent = medicamento.nombre || "Sin nombre";
            tarjeta.appendChild(nombre);

            if (medicamento.presentacion) {
                const presentacion = document.createElement("p");
                presentacion.className = "presentacion-medicamento-codmar";
                presentacion.textContent = medicamento.presentacion;
                tarjeta.appendChild(presentacion);
            }

            const precioPublico = document.createElement("p");
            precioPublico.className = "precio-publico-medicamento";
            precioPublico.textContent = formatoPrecioActualizar.format(Number(medicamento.precio_publico));

            if (medicamento.tachar_precio_publico) {
                precioPublico.classList.add("precio-tachado");
            }
            tarjeta.appendChild(precioPublico);

            const precioCodmar = document.createElement("p");
            precioCodmar.className = "precio-codmar-medicamento";
            precioCodmar.textContent = "Precio: " +
                formatoPrecioActualizar.format(Number(medicamento.precio_codmar));
            tarjeta.appendChild(precioCodmar);

            {
                const botonEliminar = document.createElement("button");
                botonEliminar.textContent = "ELIMINAR";
                botonEliminar.className = "boton-eliminar-medicamento";
                botonEliminar.type = "button";
                botonEliminar.addEventListener("click", async function () {
                    await eliminarMedicamentoCatalogo(medicamento, tarjeta);
                });
                tarjeta.appendChild(botonEliminar);
            }

            lista.appendChild(tarjeta);
        });

        if (seccion._observadorCarga) {
            seccion._observadorCarga.disconnect();
            seccion._observadorCarga = null;
        }

        const botonAnterior = seccion.querySelector(".boton-cargar-mas-codmar");
        if (botonAnterior) {
            botonAnterior.remove();
        }

        if (medicamentos.length === tamanoPagina) {
            const botonCargarMas = document.createElement("button");
            botonCargarMas.type = "button";
            botonCargarMas.className = "boton-cargar-mas-codmar";
            botonCargarMas.textContent = "Cargar más productos";
            botonCargarMas.addEventListener("click", async function () {
                botonCargarMas.disabled = true;
                botonCargarMas.textContent = "Cargando…";
                await cargarMedicamentosCatalogo(offset + tamanoPagina, true, terminoBusquedaCatalogo);
            });
            lista.appendChild(botonCargarMas);

            if ("IntersectionObserver" in window) {
                seccion._observadorCarga = new IntersectionObserver(
                    function (entradas) {
                        if (entradas.some(entrada => entrada.isIntersecting)) {
                            seccion._observadorCarga.unobserve(botonCargarMas);
                            botonCargarMas.click();
                        }
                    },
                    { root: contenedor, rootMargin: "250px" }
                );
                seccion._observadorCarga.observe(botonCargarMas);
            }
        }

    } catch (error) {
        console.error("Error al cargar productos del catálogo:", error);

        const aviso = document.createElement("p");
        aviso.className = "mensaje-catalogo-medicamentos";
        aviso.textContent = "No se pudieron cargar los productos.";

        if (lista) {
            lista.appendChild(aviso);
        } else {
            contenedor.innerHTML = "";
            contenedor.appendChild(aviso);
        }
    }
}


function normalizarClaveLote(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase()
        .replace(/\.(jpg|jpeg|png|webp|gif|bmp|avif|heic|heif)$/i, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .replace(/\s+/g, " ");
}

function esArchivoImagenLote(archivo) {
    return !!archivo && (
        (archivo.type || "").startsWith("image/") ||
        /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(archivo.name || "")
    );
}

function clavesPosiblesFotoLote(nombreArchivo) {
    const sinExtension = String(nombreArchivo || "").replace(/\.[^.]+$/, "");
    const claves = [normalizarClaveLote(sinExtension)];
    const sinId = sinExtension.replace(/^\s*\d{1,8}[_\-\s]+/, "");
    const claveSinId = normalizarClaveLote(sinId);
    if (claveSinId && !claves.includes(claveSinId)) claves.push(claveSinId);
    return claves.filter(Boolean);
}

function abrirCargaMasivaProductos(categoriaFija = null) {
    if (!window.XLSX) {
        alert("No se pudo abrir el lector de Excel. Revisa que tengas internet y actualiza la página.");
        return;
    }
    const anterior = document.getElementById("ventana-carga-masiva-codmar");
    if (anterior) anterior.remove();
    const fondo = document.createElement("div");
    fondo.id = "ventana-carga-masiva-codmar";
    fondo.className = "fondo-carga-masiva-codmar";
    const panel = document.createElement("section");
    panel.className = "panel-carga-masiva-codmar";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    const titulo = document.createElement("h2");
    titulo.textContent = "IMPORTAR PRODUCTOS POR CATEGORÍA";
    panel.appendChild(titulo);
    const cerrar = document.createElement("button");
    cerrar.type = "button";
    cerrar.className = "cerrar-carga-masiva-codmar";
    cerrar.textContent = "CERRAR";
    cerrar.addEventListener("click", () => {
        // Si estamos en la tercera pantalla, regresar a la selección sin perder archivos.
        if (matrizExcel !== null) {
            zonaColumnas.innerHTML = "";
            matrizExcel = null;
            mapaColumnas = null;
            indiceEncabezadoActual = -1;
            filasPreparadas = [];
            revisionCompleta = false;
            botonSubir.disabled = true;
            botonRevisar.textContent = "LEER EXCEL";
            estado.textContent = "Archivo Excel y fotografías conservados. Puedes volver a pulsar LEER EXCEL.";
            return;
        }
        fondo.remove();
    });
    panel.appendChild(cerrar);
    function crearCampo(etiquetaTexto, tipo) {
        const etiqueta = document.createElement("label");
        etiqueta.className = "campo-carga-masiva-codmar";
        const texto = document.createElement("span");
        texto.textContent = etiquetaTexto;
        const entrada = document.createElement("input");
        entrada.type = "file";
        entrada.accept = tipo === "excel" ? ".xlsx,.xls" : "image/*";
        if (tipo === "carpeta") {
            entrada.multiple = true;
            entrada.setAttribute("webkitdirectory", "");
            entrada.setAttribute("directory", "");
        }
        etiqueta.append(texto, entrada);
        panel.appendChild(etiqueta);
        return entrada;
    }
    const archivoExcel = crearCampo("1. Archivo Excel (.xls o .xlsx)", "excel");
    const archivoFotos = crearCampo("2. Carpeta con las fotografías", "carpeta");
    const campoLote = document.createElement("label");
    campoLote.className = "campo-carga-masiva-codmar";
    const textoLote = document.createElement("span");
    textoLote.textContent = "Fotografías seleccionadas (máximo 100 productos)";
    const selectorLote = document.createElement("select");
    const opcionLoteInicial = document.createElement("option");
    opcionLoteInicial.value = "";
    opcionLoteInicial.textContent = "Primero selecciona y lee el Excel";
    selectorLote.appendChild(opcionLoteInicial);
    selectorLote.disabled = true;
    campoLote.append(textoLote, selectorLote);
    panel.appendChild(campoLote);
    const campoCategoria = document.createElement("label");
    campoCategoria.className = "campo-carga-masiva-codmar";
    const textoCategoria = document.createElement("span");
    textoCategoria.textContent = "Categoría para los productos";
    const selectorCategoria = document.createElement("select");
    (Array.isArray(categorias) ? categorias : []).forEach(categoria => {
        const opcion = document.createElement("option");
        opcion.value = categoria;
        opcion.textContent = categoria;
        selectorCategoria.appendChild(opcion);
    });
    if (categoriaFija) {
        if (!Array.from(selectorCategoria.options).some(o => o.value === categoriaFija)) {
            const opcion = document.createElement("option");
            opcion.value = categoriaFija;
            opcion.textContent = categoriaFija;
            selectorCategoria.appendChild(opcion);
        }
        selectorCategoria.value = categoriaFija;
        selectorCategoria.disabled = true;
        campoCategoria.hidden = true;
    } else {
        if (!selectorCategoria.options.length) {
            const opcion = document.createElement("option");
            opcion.value = "medicamentos";
            opcion.textContent = "medicamentos";
            selectorCategoria.appendChild(opcion);
        }
        const categoriaMedicamentos = Array.from(selectorCategoria.options).find(o => /medicamento/i.test(o.value));
        if (categoriaMedicamentos) selectorCategoria.value = categoriaMedicamentos.value;
        campoCategoria.append(textoCategoria, selectorCategoria);
        panel.appendChild(campoCategoria);
    }
    const zonaColumnas = document.createElement("div");
    zonaColumnas.className = "columnas-carga-masiva-codmar";
    panel.appendChild(zonaColumnas);
    const estado = document.createElement("p");
    estado.className = "estado-carga-masiva-codmar";
    estado.setAttribute("aria-live", "polite");
    panel.appendChild(estado);
    const botonRevisar = document.createElement("button");
    botonRevisar.type = "button";
    botonRevisar.textContent = "LEER EXCEL";
    botonRevisar.className = "boton-accion-carga-masiva-codmar";
    panel.appendChild(botonRevisar);
    const botonSubir = document.createElement("button");
    botonSubir.type = "button";
    botonSubir.textContent = "SUBIR PRODUCTOS";
    botonSubir.className = "boton-accion-carga-masiva-codmar";
    botonSubir.disabled = true;
    panel.appendChild(botonSubir);
    fondo.appendChild(panel);
    document.body.appendChild(fondo);
    let filasPreparadas = [];
    let mapaImagenes = new Map();
    let fotosOrdenadasImportacion = [];
    let revisionCompleta = false;
    function selectorColumna(nombre, opciones, sugerida, opcional) {
        const etiqueta = document.createElement("label");
        etiqueta.className = "campo-carga-masiva-codmar";
        const texto = document.createElement("span");
        texto.textContent = nombre;
        const select = document.createElement("select");
        if (!opcional && sugerida < 0) { const sinSeleccion = document.createElement("option"); sinSeleccion.value = ""; sinSeleccion.textContent = "Elige una columna"; select.appendChild(sinSeleccion); }
        if (opcional) {
            const o = document.createElement("option");
            o.value = "";
            o.textContent = opcional;
            select.appendChild(o);
        }
        opciones.forEach((opcion, indice) => {
            const o = document.createElement("option");
            o.value = String(indice);
            o.textContent = opcion;
            select.appendChild(o);
        });
        if (sugerida >= 0) select.value = String(sugerida);
        etiqueta.append(texto, select);
        zonaColumnas.appendChild(etiqueta);
        return select;
    }
    function normalizarEncabezado(valor) {
        return normalizarClaveLote(valor).replace(/ /g, "");
    }
    function numeroPrecio(valor) {
        if (typeof valor === "number") return valor;
        let texto = String(valor || "").trim().replace(/[$\s]/g, "");
        if (texto.includes(",") && !texto.includes(".")) texto = texto.replace(",", ".");
        else texto = texto.replace(/,/g, "");
        if (texto === "") return NaN;
        const numero = Number(texto);
        return Number.isFinite(numero) ? Math.round((numero + Number.EPSILON) * 100) / 100 : NaN;
    }
    function mostrarSelectorColumnas(matriz, indiceEncabezado) {
        zonaColumnas.innerHTML = "";
        const encabezado = indiceEncabezado >= 0 ? matriz[indiceEncabezado] : null;
        const muestra = matriz.slice(indiceEncabezado >= 0 ? indiceEncabezado + 1 : 0)
            .find(fila => Array.isArray(fila) && fila.some(celda => String(celda || "").trim()));
        const maxColumnas = Math.max((encabezado || []).length, (muestra || []).length);
        const opciones = Array.from({ length: maxColumnas }, (_, i) => {
            const etiqueta = encabezado && encabezado[i] ? String(encabezado[i]).trim() : "";
            const valor = muestra && muestra[i] !== undefined ? String(muestra[i]).trim() : "";
            return String.fromCharCode(65 + i) + (etiqueta ? " — " + etiqueta : "") + (valor ? " (ej. " + valor.slice(0, 30) + ")" : "");
        });
        const etiquetas = (encabezado || []).map(normalizarEncabezado);
        const encontrar = claves => etiquetas.findIndex(h => claves.includes(h));
        const encontrarPorTexto = claves => etiquetas.findIndex(h => claves.some(clave => h.includes(clave)));
        const indiceClave = Math.max(0, encontrar(["clave", "claveproducto", "codigoproducto"]));
        const indiceNombreComercial = Math.max(0, encontrar(["nombrecomercial", "producto", "nombre", "medicamento", "descripcion"]));
        // Aceptar los encabezados tal como vienen en el archivo: "COD. DE BARRAS",
        // "SALES", "STOCK", "PRECIO MAX. AL PUBLICO" y "PRECIO NETO".
        const indiceCodigoBarras = encontrar(["codigobarras", "codigodebarras", "coddebarras", "barcode", "ean", "upc"]);
        const indiceSales = encontrar(["sales", "sal", "salesactivas"]);
        const indiceStock = encontrar(["stock", "existencia", "existencias", "inventario"]);
        const indicePublico = encontrarPorTexto(["preciomaxalpublico", "preciomaximoalpublico", "preciopublico", "maximoalpublico"]);
        const indiceNeto = encontrarPorTexto(["precioneto"]);
        const filasProducto = matriz.slice(indiceEncabezado >= 0 ? indiceEncabezado + 1 : 0)
            .filter(fila => Array.isArray(fila) &&
                String(fila[indiceClave] || "").trim() &&
                String(fila[indiceNombreComercial] || "").trim())
            .slice(0, 13);
        const estiloDesplegable = {
            display: "block", width: "100%", minHeight: "42px", boxSizing: "border-box",
            padding: "9px 12px", border: "1px solid #222222", borderRadius: "7px",
            background: "#ffffff", color: "#111111", fontWeight: "700",
            boxShadow: "0 2px 5px rgba(0, 0, 0, 0.22)", appearance: "auto"
        };
        function mostrarListaProductos(titulo, aria, valores, textoInicial) {
            const campo = document.createElement("label");
            campo.className = "campo-carga-masiva-codmar";
            const texto = document.createElement("span");
            texto.textContent = titulo;
            const lista = document.createElement("select");
            lista.setAttribute("aria-label", aria);
            Object.assign(lista.style, estiloDesplegable);
            const inicial = document.createElement("option");
            inicial.value = "";
            inicial.textContent = valores.length ? "Ver datos de " + valores.length + " productos" : textoInicial;
            inicial.disabled = valores.length > 0;
            inicial.selected = true;
            lista.appendChild(inicial);
            valores.forEach((valor, indice) => {
                const opcion = document.createElement("option");
                opcion.value = String(indice);
                opcion.textContent = valor === "" || valor == null ? "(sin dato)" : String(valor);
                lista.appendChild(opcion);
            });
            lista.disabled = valores.length === 0;
            campo.append(texto, lista);
            zonaColumnas.appendChild(campo);
        }
        const mostrarValoresExcel = (indiceColumna) =>
            indiceColumna < 0 ? [] : filasProducto.map(fila => fila[indiceColumna] ?? "");

        // Cada flecha muestra los valores reales de los mismos 13 productos del Excel.
        mostrarListaProductos("Clave del producto", "Claves de los 13 productos seleccionados",
            mostrarValoresExcel(indiceClave), "No se encontraron claves en el Excel");
        mostrarListaProductos("Nombre comercial del producto", "Nombres comerciales de los 13 productos seleccionados",
            mostrarValoresExcel(indiceNombreComercial), "No se encontraron nombres en el Excel");
        mostrarListaProductos("Código de barras", "Códigos de barras de los 13 productos seleccionados",
            mostrarValoresExcel(indiceCodigoBarras), "No se encontró la columna de códigos de barras");
        mostrarListaProductos("Sales", "Sales de los 13 productos seleccionados",
            mostrarValoresExcel(indiceSales), "No se encontró la columna de sales");
        mostrarListaProductos("Stock", "Stock de los 13 productos seleccionados",
            mostrarValoresExcel(indiceStock), "No se encontró la columna de stock");
        mostrarListaProductos("Precio máximo al público", "Precios máximos al público de los 13 productos seleccionados",
            mostrarValoresExcel(indicePublico), "No se encontró la columna de precio máximo al público");
        mostrarListaProductos("Precio neto (precio de venta en tienda)", "Precios netos de los 13 productos seleccionados",
            mostrarValoresExcel(indiceNeto), "No se encontró la columna de precio neto");

        // Selectores internos: conservan el mapeo que utiliza la importación, sin mostrar letras de columnas.
        const colClave = selectorColumna("Clave del producto (interno)", opciones, indiceClave, null);
        colClave.parentElement.style.display = "none";
        const colNombre = selectorColumna("Nombre comercial (interno)", opciones, indiceNombreComercial, null);
        colNombre.parentElement.style.display = "none";
        const colCodigoBarras = selectorColumna("Código de barras (interno)", opciones, indiceCodigoBarras, null);
        colCodigoBarras.parentElement.style.display = "none";
        const colSales = selectorColumna("Sales (interno)", opciones, indiceSales, null);
        colSales.parentElement.style.display = "none";
        const colStock = selectorColumna("Stock (interno)", opciones, indiceStock, null);
        colStock.parentElement.style.display = "none";
        const colPublico = selectorColumna("Precio máximo al público (interno)", opciones, indicePublico, null);
        colPublico.parentElement.style.display = "none";
        const colNeto = selectorColumna("Precio neto (interno)", opciones, indiceNeto, null);
        colNeto.parentElement.style.display = "none";
        return { colClave, colNombre, colCodigoBarras, colSales, colStock, colPublico, colNeto };
    }
    let mapaColumnas = null;
    let matrizExcel = null;
    let indiceEncabezadoActual = -1;
    async function prepararRevision() {
        revisionCompleta = false;
        botonSubir.disabled = true;
        estado.textContent = "";
        if (!archivoExcel.files.length || !archivoFotos.files.length) {
            estado.textContent = "Selecciona el Excel y la carpeta que contiene las imágenes.";
            return;
        }
        if (!matrizExcel) {
            const datos = new Uint8Array(await archivoExcel.files[0].arrayBuffer());
            const libro = window.XLSX.read(datos, { type: "array", cellDates: true });
            const nombreHoja = libro.SheetNames[0];
            matrizExcel = window.XLSX.utils.sheet_to_json(libro.Sheets[nombreHoja], { header: 1, defval: "", raw: false });
            if (!matrizExcel.length) throw new Error("El Excel no tiene filas de información.");
            indiceEncabezadoActual = -1;
            for (let i = 0; i < Math.min(20, matrizExcel.length); i++) {
                const valores = (matrizExcel[i] || []).map(normalizarEncabezado);
                const tieneNombre = valores.some(v =>
                    ["clave", "producto", "nombre", "nombrecomercial", "medicamento", "descripcion"].includes(v));
                const tienePrecio = valores.some(v =>
                    ["preciocodmar", "codmar", "preciocosto", "costo", "preciopublico", "publico",
                     "preciomaximo", "preciomaxalpublico", "maximo", "precio", "neto", "precioneto"].includes(v) ||
                    v.includes("preciomaxalpublico") || v.includes("precioneto"));
                if (tieneNombre && tienePrecio) {
                    indiceEncabezadoActual = i;
                    break;
                }
            }
            const filasDetectadas = matrizExcel.slice(indiceEncabezadoActual >= 0 ? indiceEncabezadoActual + 1 : 0)
                .filter(fila => Array.isArray(fila) && fila.some(celda => String(celda || "").trim()));
            const numeroLotesDetectados = Math.ceil(filasDetectadas.length / 100);
            selectorLote.innerHTML = "";
            const fotosSeleccionadas = Array.from(archivoFotos.files || [])
                .filter(esArchivoImagenLote)
                .filter(foto => /^(?:[1-9]|1[0-3])\.png$/i.test(foto.name))
                .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
            fotosSeleccionadas.forEach(foto => {
                const opcion = document.createElement("option");
                opcion.value = "0";
                opcion.textContent = foto.name;
                selectorLote.appendChild(opcion);
            });
            selectorLote.size = 1;
            selectorLote.style.removeProperty("max-height");
            selectorLote.style.removeProperty("overflow-y");
            selectorLote.disabled = fotosSeleccionadas.length === 0;
            mapaColumnas = mostrarSelectorColumnas(matrizExcel, indiceEncabezadoActual);
            botonRevisar.textContent = "ACEPTAR";
            zonaColumnas.addEventListener("change", function () { revisionCompleta = false; botonSubir.disabled = true; });
            estado.textContent = "Excel leído: " + filasDetectadas.length + " productos. Revisa los campos y pulsa ACEPTAR para validar y subir los productos a la tienda.";
            return;
        }
        const filasDatos = matrizExcel.slice(indiceEncabezadoActual >= 0 ? indiceEncabezadoActual + 1 : 0);
        const indiceClaveDatos = Number(mapaColumnas.colClave.value);
        const indiceNombreDatos = Number(mapaColumnas.colNombre.value);
        const filasConDatos = filasDatos
            .map((fila, i) => ({ fila, indice: 0 }))
            .filter(item => Array.isArray(item.fila) &&
                String(item.fila[indiceClaveDatos] || "").trim() &&
                String(item.fila[indiceNombreDatos] || "").trim())
            .map((item, indice) => ({ ...item, indice }));
        if (!filasConDatos.length) throw new Error("No encontré productos en el Excel.");
        const numeroLotes = Math.ceil(filasConDatos.length / 100);
        const loteAnterior = Number(selectorLote.value || 0);
        selectorLote.innerHTML = "";
        for (let lote = 0; lote < numeroLotes; lote++) {
            const desde = lote * 100 + 1;
            const hasta = Math.min((lote + 1) * 100, filasConDatos.length);
            const opcion = document.createElement("option");
            opcion.value = String(lote);
            opcion.textContent = "Lote " + (lote + 1) + " — productos " + desde + " a " + hasta;
            selectorLote.appendChild(opcion);
        }
        selectorLote.value = String(Math.min(loteAnterior, Math.max(0, numeroLotes - 1)));
        const columnasRequeridas = ["colClave", "colNombre", "colCodigoBarras", "colSales", "colStock", "colPublico", "colNeto"];
        if (columnasRequeridas.some(nombre => !mapaColumnas[nombre] || mapaColumnas[nombre].value === "")) {
            throw new Error("Selecciona las columnas de clave, nombre comercial, código de barras, sales, stock, precio máximo al público y precio neto.");
        }
        mapaImagenes = new Map();
        fotosOrdenadasImportacion = Array.from(archivoFotos.files || [])
            .filter(esArchivoImagenLote)
            .filter(foto => /^(?:[1-9]|1[0-3])\.png$/i.test(foto.name))
            .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
        Array.from(archivoFotos.files).filter(esArchivoImagenLote).forEach(f => {
            clavesPosiblesFotoLote(f.name).forEach(clave => {
                if (!mapaImagenes.has(clave)) mapaImagenes.set(clave, f);
            });
        });
        const inicioLote = Number(selectorLote.value || 0) * 100;
        // Cada lote procesa como máximo 100 productos y nunca más productos que fotografías seleccionadas.
        // Así, si se eligieron 13 fotografías para la prueba, se preparan únicamente esos 13 productos.
        const maxProductosPorLote = Math.min(100, fotosOrdenadasImportacion.length);
        const filasDelLote = filasConDatos.slice(inicioLote, inicioLote + maxProductosPorLote);
        filasPreparadas = filasDelLote.map(({ fila, indice }) => {
            const obtener = select => select.value === "" ? "" : fila[Number(select.value)] ?? "";
            const claveProducto = String(obtener(mapaColumnas.colClave)).trim();
            const nombre = String(obtener(mapaColumnas.colNombre)).trim();
            const codigoBarras = String(obtener(mapaColumnas.colCodigoBarras)).trim();
            const sales = String(obtener(mapaColumnas.colSales)).trim();
            const existenciaTexto = String(obtener(mapaColumnas.colStock)).trim();
            const existencia = existenciaTexto === "" ? null : Math.max(0, Math.trunc(Number(existenciaTexto.replace(/,/g, ""))));
            const precioPublico = numeroPrecio(obtener(mapaColumnas.colPublico));
            const precioCodmar = numeroPrecio(obtener(mapaColumnas.colNeto));
            const presentacion = "";
            const categoria = categoriaFija || selectorCategoria.value;
            const clavesFoto = [normalizarClaveLote(nombre), normalizarClaveLote(claveProducto)];
            const foto = clavesFoto.map(k => mapaImagenes.get(k)).find(Boolean) ||
                (indice < fotosOrdenadasImportacion.length ? fotosOrdenadasImportacion[indice] : null);
            const problemas = [];
            if (!claveProducto) problemas.push("falta clave del producto");
            if (!nombre) problemas.push("falta nombre");
            if (existenciaTexto !== "" && (!Number.isFinite(existencia) || existencia < 0)) problemas.push("stock inválido");
            if (!Number.isFinite(precioPublico) || precioPublico < 0) problemas.push("precio máximo al público inválido");
            if (!Number.isFinite(precioCodmar) || precioCodmar < 0) problemas.push("precio neto inválido");
            if (Number.isFinite(precioPublico) && Number.isFinite(precioCodmar) && precioCodmar > precioPublico) problemas.push("el precio neto supera el máximo al público");
            if (!foto) problemas.push("falta foto con nombre coincidente");
            if (foto && foto.size > 8 * 1024 * 1024) problemas.push("foto mayor a 8 MB");
            return { claveProducto, nombre, codigoBarras, sales, existencia, presentacion, categoria, precioPublico, precioCodmar, foto, problemas, numero: indice + 1 };
        });
        const vistosEnLote = new Set();
        filasPreparadas.forEach(f => {
            const clave = normalizarClaveLote(f.nombre);
            if (clave && vistosEnLote.has(clave)) f.problemas.push("producto repetido dentro del Excel");
            if (clave) vistosEnLote.add(clave);
        });
        const invalidas = filasPreparadas.filter(f => f.problemas.length);
        const resumen = invalidas.map(f => "Fila " + f.numero + ": " + (f.nombre || "sin nombre") + " — " + f.problemas.join(", ")).join("\n");
        revisionCompleta = invalidas.length === 0;
        botonSubir.disabled = !revisionCompleta;
        estado.textContent = invalidas.length
            ? invalidas.length + " producto(s) necesitan corrección antes de continuar.\n" + resumen
            : "Validación correcta: " + filasPreparadas.length + " productos. Iniciando la importación…";
    }
    archivoExcel.addEventListener("change", () => {
        matrizExcel = null;
        mapaColumnas = null;
        indiceEncabezadoActual = -1;
        zonaColumnas.innerHTML = "";
        selectorLote.innerHTML = "";
        const opcion = document.createElement("option");
        opcion.value = "";
        opcion.textContent = "Primero lee el Excel";
        selectorLote.appendChild(opcion);
        selectorLote.disabled = true;
        filasPreparadas = [];
        revisionCompleta = false;
        botonSubir.disabled = true;
        botonRevisar.textContent = "LEER EXCEL";
        estado.textContent = archivoExcel.files[0]
            ? "Archivo seleccionado: " + archivoExcel.files[0].name + ". Selecciona también la carpeta de fotografías y pulsa LEER EXCEL."
            : "";
    });
    archivoFotos.addEventListener("change", () => {
        revisionCompleta = false;
        botonSubir.disabled = true;
        selectorLote.innerHTML = "";
        const fotos = Array.from(archivoFotos.files || [])
            .filter(esArchivoImagenLote)
            .filter(foto => /^(?:[1-9]|1[0-3])\.png$/i.test(foto.name))
            .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
        fotos.forEach(foto => {
            const opcion = document.createElement("option");
            opcion.value = "0";
            opcion.textContent = foto.name;
            selectorLote.appendChild(opcion);
        });
        selectorLote.size = 1;
        selectorLote.style.removeProperty("max-height");
        selectorLote.style.removeProperty("overflow-y");
        selectorLote.disabled = fotos.length === 0;
        estado.textContent = fotos.length
            ? "Fotografías seleccionadas: " + fotos.length + ". Selecciona un archivo en la lista."
            : "No se encontraron fotografías en la selección.";
    });
    selectorCategoria.addEventListener("change", () => { revisionCompleta = false; botonSubir.disabled = true; });
    selectorLote.addEventListener("change", () => { revisionCompleta = false; botonSubir.disabled = true; });
    // Un solo botón para completar el flujo: primero lee el Excel y después ACEPTAR valida y sube.
    botonSubir.style.display = "none";
    botonRevisar.addEventListener("click", async function () {
        botonRevisar.disabled = true;
        try {
            await prepararRevision();
            if (matrizExcel !== null && revisionCompleta && filasPreparadas.length) {
                await botonSubir.click();
            }
        } catch (error) {
            estado.textContent = error.message || "No pude revisar esos archivos.";
        } finally {
            // Si ACEPTAR inició la carga, el manejador de subida libera el botón al terminar.
            if (!revisionCompleta) botonRevisar.disabled = false;
        }
    });
    botonSubir.addEventListener("click", async function () {
        if (!revisionCompleta || !filasPreparadas.length) return;
        botonSubir.disabled = true;
        botonRevisar.disabled = true;
        archivoExcel.disabled = true;
        archivoFotos.disabled = true;
        selectorCategoria.disabled = true;
        let cargados = 0;
        let fotoActual = null;
        let loteTerminado = false;
        try {
            estado.textContent = "Revisando que no se repitan productos…";
            const existentes = new Set();
            for (let inicio = 0; ; inicio += 1000) {
                const respuesta = await clienteSupabase.from("catalogo_codmar").select("id,nombre,presentacion").eq("cliente_id", clienteId).order("id", { ascending: true }).range(inicio, inicio + 999);
                if (respuesta.error) throw respuesta.error;
                (respuesta.data || []).forEach(p => existentes.add(normalizarClaveLote(p.nombre)));
                if (!respuesta.data || respuesta.data.length < 1000) break;
            }
            const repetidos = filasPreparadas.filter(f => existentes.has(normalizarClaveLote(f.nombre)));
            filasPreparadas = filasPreparadas.filter(f => !existentes.has(normalizarClaveLote(f.nombre)));
            if (!filasPreparadas.length) throw new Error("Los productos de este lote ya estaban en el catálogo; no se repitieron.");
            if (repetidos.length) estado.textContent = "Omitiré " + repetidos.length + " producto(s) que ya existen y subiré los " + filasPreparadas.length + " nuevos.";
            for (let i = 0; i < filasPreparadas.length; i++) {
                const fila = filasPreparadas[i];
                estado.textContent = "Subiendo " + (i + 1) + " de " + filasPreparadas.length + ": " + fila.nombre;
                const extension = (fila.foto.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
                const nombreArchivo = normalizarClaveLote(fila.nombre).replace(/\s+/g, "_").slice(0, 80) || "producto";
                const rutaImagen = "productos/" + clienteId + "/" + normalizarClaveLote(fila.categoria).replace(/\s+/g, "_") + "/lote_" + Date.now() + "_" + i + "_" + nombreArchivo + "." + extension;
                const tipoImagen = fila.foto.type || ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", bmp: "image/bmp", avif: "image/avif", heic: "image/heic", heif: "image/heif" }[extension] || "application/octet-stream");
                const subida = await clienteSupabase.storage.from("imagenes").upload(rutaImagen, fila.foto, { upsert: false, contentType: tipoImagen });
                if (subida.error) throw subida.error;
                fotoActual = rutaImagen;
                const url = clienteSupabase.storage.from("imagenes").getPublicUrl(rutaImagen).data.publicUrl;
                const insercion = await clienteSupabase.from("catalogo_codmar").insert({ cliente_id: clienteId, clave_producto: fila.claveProducto, nombre: fila.nombre, codigo_barras: fila.codigoBarras || null, sales: fila.sales || null, existencia: fila.existencia, presentacion: fila.presentacion || null, categoria: fila.categoria, precio_publico: fila.precioPublico, precio_codmar: fila.precioCodmar, imagen_url: url, imagen_path: rutaImagen, activo: true });
                if (insercion.error) {
                    await clienteSupabase.storage.from("imagenes").remove([rutaImagen]);
                    fotoActual = null;
                    throw insercion.error;
                }
                existentes.add(normalizarClaveLote(fila.nombre));
                fotoActual = null;
                cargados++;
            }
            estado.textContent = "Importación completada. Abriendo la tienda pública…";
            loteTerminado = true;
            await cargarMedicamentosCatalogo();

            // Al terminar la importación, abrir la tienda pública del negocio actual.
            if (datosNegocioActual?.slug) {
                window.location.href = "tienda.html?negocio=" + encodeURIComponent(datosNegocioActual.slug);
            } else {
                estado.textContent = "Los productos se importaron, pero no pude identificar el enlace de la tienda pública.";
            }
        } catch (error) {
            if (fotoActual) await clienteSupabase.storage.from("imagenes").remove([fotoActual]);
            estado.textContent = (error.message || "Ocurrió un problema durante la carga.") + (cargados ? " Se alcanzaron a guardar " + cargados + " productos; quita esas filas para continuar con el resto." : "");
        } finally {
            archivoExcel.disabled = false;
            archivoFotos.disabled = false;
            selectorCategoria.disabled = false;
            botonRevisar.disabled = false;
            botonSubir.disabled = loteTerminado;
        }
    });
}

/* ACTUALIZAR CONTADOR DE PIEZAS DEL CARRITO */

async function eliminarMedicamentoCatalogo(medicamento, tarjeta) {

    const confirmar = window.confirm(
        "¿Deseas eliminar definitivamente " +
        medicamento.nombre +
        "?\n\nSe borrará del catálogo y no podrá recuperarse."
    );

    if (!confirmar) {
        return;
    }

    try {

        const { data, error } = await clienteSupabase
            .from("catalogo_codmar")
            .delete()
            .eq("id", medicamento.id)
            .eq("cliente_id", clienteId)
            .select("id");

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {
            throw new Error(
                "No se pudo eliminar el medicamento."
            );
        }

        let imagenEliminada = true;

        if (medicamento.imagen_path) {

            const { error: errorImagen } =
                await clienteSupabase
                    .storage
                    .from("imagenes")
                    .remove([medicamento.imagen_path]);

            if (errorImagen) {

                imagenEliminada = false;

                console.error(
                    "Error al eliminar la imagen:",
                    errorImagen
                );
            }
        }

        tarjeta.remove();
        productosSeleccionadosAdministracion.delete(medicamento.id);
        actualizarBotonBorradoSeleccionadoAdministracion();

        if (imagenEliminada) {

            alert(
                "Medicamento eliminado correctamente."
            );

        } else {

            alert(
                "El medicamento fue eliminado, pero no se pudo borrar su fotografía."
            );
        }

    } catch (error) {

        console.error(
            "Error al eliminar medicamento:",
            error
        );

        alert(
            "No se pudo eliminar el medicamento. Revisa la consola."
        );
    }
}

    /* ================================================= */
    /*               CARGAR CONFIGURACIÓN                */
    /* ================================================= */

    const {
        data: configuracionGuardada,
        error
    } = await clienteSupabase
        .from("configuracion_inicio")
        .select("*")
        .eq("cliente_id", clienteId)
        .maybeSingle();


/* ================================================= */
/*          RECUPERAR CONFIGURACIÓN DEL BUSCADOR      */
/* ================================================= */

if (configuracionGuardada) {

    ajusteBuscadorX = Number(
        (esMovil
            ? configuracionGuardada.ajuste_buscador_x_movil
            : configuracionGuardada.ajuste_buscador_x_escritorio)
        ?? configuracionGuardada.ajuste_buscador_x
        ?? 0
    );

    ajusteBuscadorY = Number(
        (esMovil
            ? configuracionGuardada.ajuste_buscador_y_movil
            : configuracionGuardada.ajuste_buscador_y_escritorio)
        ?? configuracionGuardada.ajuste_buscador_y
        ?? 0
    );

    anchoBuscadorSeleccionado = Number(
        (esMovil
            ? configuracionGuardada.ancho_buscador_movil
            : configuracionGuardada.ancho_buscador_escritorio)
        ?? configuracionGuardada.ancho_buscador
        ?? 150
    );

    altoBuscadorSeleccionado = Number(
        (esMovil
            ? configuracionGuardada.alto_buscador_movil
            : configuracionGuardada.alto_buscador_escritorio)
        ?? configuracionGuardada.alto_buscador
        ?? 25
    );
}


     aplicarTamanoBuscador();
    aplicarAjusteBuscador();

    /* ================================================= */
    /*       POSICIÓN DEL BOTÓN ACEPTAR EN ESCRITORIO     */
    /* ================================================= */

    const botonAceptarNombreComercial =
        document.getElementById("aceptar-nombre-comercial");

    if (botonAceptarNombreComercial && window.innerWidth > 768) {

        const posicionGuardada =
            configuracionGuardada?.aceptar_nombre_comercial_top_escritorio;

        botonAceptarNombreComercial.style.top =
            `${posicionGuardada ?? 315}px`;
    }

    /* ================================================= */
    /*                 ERROR DE CARGA                    */
    /* ================================================= */

    if (error) {
        console.error(
            "Error al cargar configuración:",
            error
        );
    }

    if (configuracionGuardada) {

        /* --------------------------------------------- */
        /* COLORES SEGÚN DISPOSITIVO                     */
        /* --------------------------------------------- */

        // Leer el dispositivo al momento de aplicar el color, no usar un valor anterior.
        const esMovilColorFranjas =
            window.matchMedia("(max-width: 768px)").matches;

        // Cada pantalla usa exclusivamente su propio color guardado.
        // La columna general antigua puede contener el azul marino anterior.
        const colorFranjasActual = esMovilColorFranjas
            ? (configuracionGuardada.color_franjas_movil || "#ffffff")
            : (configuracionGuardada.color_franjas_escritorio || "#ffffff");

        const colorBotonMenuActual = esMovil
            ? (
                configuracionGuardada.color_boton_menu_movil
                || configuracionGuardada.color_boton_menu
                || "#159c96"
            )
            : (
                configuracionGuardada.color_boton_menu_escritorio
                || configuracionGuardada.color_boton_menu
                || "#159c96"
            );
   
        const colorTextoMenuActual = esMovil
            ? (
                configuracionGuardada.color_texto_menu_movil
                || configuracionGuardada.color_texto_menu
                || "#f2f2f2"
            )
            : (
                configuracionGuardada.color_texto_menu_escritorio
                || configuracionGuardada.color_texto_menu
                || "#f2f2f2"
            );

        const colorPanelMenuActual = esMovil
            ? (
                configuracionGuardada.color_panel_menu_movil
                || configuracionGuardada.color_panel_menu
                || "#D8E2EE"
            )
            : (
                configuracionGuardada.color_panel_menu_escritorio
                || configuracionGuardada.color_panel_menu
                || "#D8E2EE"
            );

        aplicarColorFranjasEnEncabezados(colorFranjasActual);

        actualizarVariableCSS(
            "--color-boton-menu",
            colorBotonMenuActual
        );

        actualizarVariableCSS(
            "--color-texto-menu",
            colorTextoMenuActual
        );

        actualizarVariableCSS(
            "--color-panel-menu",
            colorPanelMenuActual
        );

        /* CONTROLES DE COLOR */

        colorFranjas.value = colorFranjasActual;
        colorBotonMenu.value = colorBotonMenuActual;
        colorTextoMenu.value = colorTextoMenuActual;
        colorPanelMenu.value = colorPanelMenuActual;

        /* --------------------------------------------- */
        /* CARRITO                                       */
        /* --------------------------------------------- */

        mostrarCarrito.checked =
            configuracionGuardada.mostrar_carrito !== false;

        if (botonCarrito) {
            botonCarrito.classList.toggle(
                "oculto",
                !mostrarCarrito.checked
            );
        }


        /* --------------------------------------------- */
        /* CAMBIAR TIPO DE CARRITO                       */
        /* --------------------------------------------- */

        if (tipoBolsita) {
            tipoBolsita.addEventListener("change", function () {

                if (!tipoBolsita.checked) {
                    return;
                }

                tipoCarritoSeleccionado = "bolsita";

                aplicarTipoCarrito();
            });
        }


        if (tipoCarrito) {
            tipoCarrito.addEventListener("change", function () {

                if (!tipoCarrito.checked) {
                    return;
                }

                tipoCarritoSeleccionado = "carrito";

                aplicarTipoCarrito();
            });
        }


        /* --------------------------------------------- */
        /* LOGOTIPO                                      */
        /* --------------------------------------------- */

        mostrarLogotipo.checked =
            configuracionGuardada.mostrar_logotipo !== false;


        /* --------------------------------------------- */
        /* NOMBRE COMERCIAL                              */
        /* --------------------------------------------- */

        mostrarNombreComercial.checked =
            configuracionGuardada.mostrar_nombre_comercial !== false;


        /* ================================================= */
        /*       CARGAR NOMBRE SEGÚN DISPOSITIVO             */
        /* ================================================= */

        nombreComercialEscritorio =
            configuracionGuardada.nombre_comercial_escritorio
            || configuracionGuardada.nombre_comercial
            || "";

        nombreComercialMovil =
            configuracionGuardada.nombre_comercial_movil
            || configuracionGuardada.nombre_comercial
            || "";


        /* ================================================= */
        /*       SELECCIONAR NOMBRE ACTUAL                   */
        /* ================================================= */

        if (esMovil) {
            nombreComercial.value = nombreComercialMovil;
        } else {
            nombreComercial.value = nombreComercialEscritorio;
        }


        /* --------------------------------------------- */
        /* FUENTE DEL NOMBRE COMERCIAL                   */
        /* --------------------------------------------- */

        fuenteNombreComercial.value =
            configuracionGuardada.fuente_nombre_comercial || "Arial";

        if (colorNombreComercial) {
            const colorGuardado = configuracionGuardada.color_nombre_comercial || "#000000";
            colorNombreComercial.value = colorGuardado;
            actualizarVariableCSS("--color-nombre-comercial", colorGuardado);
        }


        /* ================================================= */
        /*       CARGAR TAMAÑO SEGÚN DISPOSITIVO             */
        /* ================================================= */

        tamanoNombreComercialEscritorio =
            configuracionGuardada.tamano_nombre_comercial_escritorio
            || configuracionGuardada.tamano_nombre_comercial
            || "20px";

        tamanoNombreComercialMovil =
            configuracionGuardada.tamano_nombre_comercial_movil
            || configuracionGuardada.tamano_nombre_comercial
            || "20px";


        /* ================================================= */
        /*       CARGAR POSICIÓN ESCRITORIO                  */
        /* ================================================= */

        ajusteNombreComercialXEscritorio =
            configuracionGuardada.ajuste_nombre_comercial_x_escritorio
            ?? configuracionGuardada.ajuste_nombre_comercial_x
            ?? 0;

        ajusteNombreComercialYEscritorio =
            configuracionGuardada.ajuste_nombre_comercial_y_escritorio
            ?? configuracionGuardada.ajuste_nombre_comercial_y
            ?? 0;


        /* ================================================= */
        /*       CARGAR POSICIÓN MÓVIL                       */
        /* ================================================= */

        ajusteNombreComercialXMovil =
            configuracionGuardada.ajuste_nombre_comercial_x_movil
            ?? configuracionGuardada.ajuste_nombre_comercial_x
            ?? 0;

        ajusteNombreComercialYMovil =
            configuracionGuardada.ajuste_nombre_comercial_y_movil
            ?? configuracionGuardada.ajuste_nombre_comercial_y
            ?? 0;


        /* ================================================= */
        /*       SELECCIONAR DISPOSITIVO ACTUAL              */
        /* ================================================= */

        if (esMovil) {

            tamanoNombreComercial.value =
                tamanoNombreComercialMovil;

            ajusteNombreComercialX =
                ajusteNombreComercialXMovil;

            ajusteNombreComercialY =
                ajusteNombreComercialYMovil;

        } else {

            tamanoNombreComercial.value =
                tamanoNombreComercialEscritorio;

            ajusteNombreComercialX =
                ajusteNombreComercialXEscritorio;

            ajusteNombreComercialY =
                ajusteNombreComercialYEscritorio;
        }


        /* ================================================= */
        /*       APLICAR FUENTE Y TAMAÑO                     */
        /* ================================================= */

        actualizarVariableCSS(
            "--fuente-nombre-comercial",
            fuenteNombreComercial.value
        );

        actualizarVariableCSS(
            "--tamano-nombre-comercial",
            tamanoNombreComercial.value
        );


        /* ================================================= */
        /*       APLICAR POSICIÓN                            */
        /* ================================================= */

        aplicarAjusteNombreComercial();


        /* --------------------------------------------- */
        /* BUSCADOR                                      */
        /* --------------------------------------------- */

        mostrarBuscador.checked =
            configuracionGuardada.mostrar_buscador !== false;

        buscador.classList.toggle(
            "oculto",
            !mostrarBuscador.checked
        );


        /* --------------------------------------------- */
/* POSICIÓN DEL LOGOTIPO                         */
/* --------------------------------------------- */

ajusteLogotipoEscritorio =
    configuracionGuardada.ajuste_logotipo_x ?? 0;

ajusteLogotipoMovil =
    configuracionGuardada.ajuste_logotipo_x_movil ?? 0;

ajusteLogotipoYEscritorio =
    configuracionGuardada.ajuste_logotipo_y_escritorio ?? 0;

ajusteLogotipoYMovil =
    configuracionGuardada.ajuste_logotipo_y_movil ?? 0;

aplicarAjusteLogotipo();
    }


       /* ================================================= */
/*             CONFIGURACIÓN DEL CARRITO             */
/* ================================================= */

if (configuracionGuardada) {

   tipoCarritoSeleccionado = esMovil
    ? (
        configuracionGuardada.tipo_carrito_movil
        ?? configuracionGuardada.tipo_carrito
        ?? "bolsita"
    )
    : (
        configuracionGuardada.tipo_carrito_escritorio
        ?? configuracionGuardada.tipo_carrito
        ?? "bolsita"
    );


        // Cargar posición guardada para computadora.
        ajusteCarritoXEscritorio =
            configuracionGuardada.ajuste_carrito_x_escritorio
            ?? configuracionGuardada.ajuste_carrito_x
            ?? 0;

        ajusteCarritoYEscritorio =
            configuracionGuardada.ajuste_carrito_y_escritorio
            ?? configuracionGuardada.ajuste_carrito_y
            ?? 0;


        // Cargar posición guardada para celular.
        ajusteCarritoXMovil =
            configuracionGuardada.ajuste_carrito_x_movil
            ?? configuracionGuardada.ajuste_carrito_x
            ?? 0;

        ajusteCarritoYMovil =
            configuracionGuardada.ajuste_carrito_y_movil
            ?? configuracionGuardada.ajuste_carrito_y
            ?? 0;


        // Seleccionar la posición del dispositivo actual.
        if (esMovil) {

            ajusteCarritoX = ajusteCarritoXMovil;
            ajusteCarritoY = ajusteCarritoYMovil;

        } else {

            ajusteCarritoX = ajusteCarritoXEscritorio;
            ajusteCarritoY = ajusteCarritoYEscritorio;
        }


        aplicarAjusteCarrito();


        console.log("POSICIÓN DEL CARRITO AL CARGAR:", {
            dispositivo: esMovil ? "celular" : "computadora",
            ajusteX: ajusteCarritoX,
            ajusteY: ajusteCarritoY,
            anchoPantalla: window.innerWidth
        });
    }


    /* --------------------------------------------- */
    /* OPCIÓN SELECCIONADA                           */
    /* --------------------------------------------- */

    if (tipoBolsita) {
        tipoBolsita.checked =
            tipoCarritoSeleccionado === "bolsita";
    }

    if (tipoCarrito) {
        tipoCarrito.checked =
            tipoCarritoSeleccionado === "carrito";
    }

   

/* --------------------------------------------- */
/* MOSTRAR ICONO SELECCIONADO                    */
/* --------------------------------------------- */

const iconoBolsita =
    document.getElementById("icono-bolsita");

const iconoCarrito =
    document.getElementById("icono-carrito");


function aplicarTipoCarrito() {

    if (!iconoBolsita || !iconoCarrito) {
        return;
    }

    if (tipoCarritoSeleccionado === "carrito") {

        iconoBolsita.classList.add("oculto");
        iconoCarrito.classList.remove("oculto");
        iconoCarrito.style.display = "block";

    } else {

        iconoBolsita.classList.remove("oculto");
        iconoCarrito.classList.add("oculto");
    }
}


aplicarTipoCarrito();

// La vista previa de Administración debe reflejar inmediatamente
// las casillas de visibilidad que después se guardan para Tienda.
if (botonCarrito) {
    botonCarrito.classList.toggle("oculto", !mostrarCarrito.checked);
}
if (buscador) {
    buscador.classList.toggle("oculto", !mostrarBuscador.checked);
}
mostrarCarrito?.addEventListener("change", () => {
    botonCarrito?.classList.toggle("oculto", !mostrarCarrito.checked);
});
mostrarBuscador?.addEventListener("change", () => {
    buscador?.classList.toggle("oculto", !mostrarBuscador.checked);
});
mostrarLogotipo?.addEventListener("change", () => {
    let imagen = document.getElementById("logotipo-franja");
    if (mostrarLogotipo.checked && !imagen && logotipoUrl) {
        imagen = document.createElement("img");
        imagen.id = "logotipo-franja";
        imagen.src = logotipoUrl;
        franjaSuperior.appendChild(imagen);
        aplicarAjusteLogotipo();
    }
    imagen?.classList.toggle("oculto", !mostrarLogotipo.checked);
});
mostrarNombreComercial?.addEventListener("change", () => {
    let nombre = document.getElementById("nombre-comercial-encabezado");
    if (mostrarNombreComercial.checked && !nombre) {
        const textoNombre = window.innerWidth <= 768
            ? nombreComercialMovil
            : nombreComercialEscritorio;
        if (textoNombre) {
            nombre = document.createElement("div");
            nombre.id = "nombre-comercial-encabezado";
            nombre.textContent = textoNombre;
            franjaSuperior.appendChild(nombre);
            aplicarAjusteNombreComercial();
        }
    }
    nombre?.classList.toggle("oculto", !mostrarNombreComercial.checked);
});


/* ================================================= */
/*                  MOSTRAR LOGOTIPO                  */
/* ================================================= */

// Se reutiliza esMovil, declarado en el bloque anterior.

const logotipoUrl = esMovil
    ? configuracionGuardada?.logotipo_url_movil
    : configuracionGuardada?.logotipo_url_escritorio;

if (
    configuracionGuardada &&
    logotipoUrl &&
    configuracionGuardada.mostrar_logotipo !== false
) {

    const imagenLogotipo = document.createElement("img");

    imagenLogotipo.src = logotipoUrl;
    imagenLogotipo.id = "logotipo-franja";

    franjaSuperior.appendChild(imagenLogotipo);

    aplicarAjusteLogotipo();
}


/* ================================================= */
/*             MOSTRAR NOMBRE COMERCIAL               */
/* ================================================= */

const esMovilActual =
    window.innerWidth <= 768;

const nombreParaMostrar =
    esMovilActual
        ? nombreComercialMovil
        : nombreComercialEscritorio;


if (
    configuracionGuardada &&
    nombreParaMostrar &&
    configuracionGuardada.mostrar_nombre_comercial !== false
) {

    const nombreEncabezado =
        document.createElement("div");

    nombreEncabezado.id =
        "nombre-comercial-encabezado";

    nombreEncabezado.textContent =
        nombreParaMostrar;

    franjaSuperior.appendChild(nombreEncabezado);

    aplicarAjusteNombreComercial();
}


/* ================================================= */
/*               TERMINÓ LA CARGA                    */
/* ================================================= */

franjaSuperior.classList.remove("cargando");
franjaInferior?.classList.remove("cargando");


/* ================================================= */
/*                    MENÚ                           */
/* ================================================= */

botonMenu.addEventListener("click", function () {

    panelMenu.classList.toggle("menu-abierto");
});


/* ================================================= */
/*                OPCIÓN INICIO                      */
/* ================================================= */

if (opcionInicio) {

    opcionInicio.addEventListener("click", function () {

        panelMenu.classList.remove("menu-abierto");

        setTimeout(function () {

            formularioInicio.classList.add(
                "formulario-abierto"
            );

        }, 250);
    });
}


/* ================================================= */
/*               OPCIÓN CABECERA                     */
/* ================================================= */

if (opcionesMenu[1]) {

    opcionesMenu[1].addEventListener("click", function () {

        panelMenu.classList.remove("menu-abierto");

        setTimeout(function () {

            formularioCabecera.classList.add(
                "formulario-abierto"
            );

        }, 250);
    });
}


/* ================================================= */
/*             OPCIÓN CATEGORÍAS                     */
/* ================================================= */

const botonCategorias =
    document.getElementById("boton-categorias");

const formularioCategorias =
    document.getElementById("formulario-categorias");

const cerrarCategorias =
    document.getElementById("cerrar-categorias");

const nombreCategoria =
    document.getElementById("nombre-categoria");

const aceptarCategoria =
    document.getElementById("aceptar-categoria");

const nombreCategoriaBorrar =
    document.getElementById("nombre-categoria-borrar");

const borrarCategoria =
    document.getElementById("borrar-categoria");

const mensajeCategorias =
    document.getElementById("mensaje-categorias");

const tituloAccionCategoria =
    document.getElementById("titulo-accion-categoria");

const listaCategoriasGestion =
    document.getElementById("lista-categorias-gestion");

const botonConfiguracion =
    document.getElementById("boton-configuracion");

const listaCategorias =
    document.getElementById("panel-menu");

let categorias = [];


/* ============================================= */
/* CARGAR CATEGORÍAS GUARDADAS                    */
/* ============================================= */

try {
    const categoriasGuardadas =
        localStorage.getItem("codmar_categorias");

    categorias = categoriasGuardadas
        ? JSON.parse(categoriasGuardadas)
        : [];

    if (!Array.isArray(categorias)) {
        categorias = [];
    }

    categorias = categorias.filter(function (categoria) {
        return typeof categoria === "string";
    });

} catch (error) {
    categorias = [];
}


/* ============================================= */
/* GUARDAR CATEGORÍAS EN SUPABASE                 */
/* ============================================= */

async function guardarCategorias() {

    try {

        const { error } = await clienteSupabase
            .from("configuracion_inicio")
            .update({
                categorias: categorias
            })
            .eq("cliente_id", clienteId);

        if (error) {
            throw error;
        }

        if (configuracionGuardada) {
            configuracionGuardada.categorias = [...categorias];
        }

        return true;

    } catch (error) {

        console.error(
            "Error al guardar categorías en Supabase:",
            error
        );

        mensajeCategorias.textContent =
            "No se pudieron guardar las categorías.";

        return false;
    }
}


/* ============================================= */
/* MOSTRAR CATEGORÍAS EN EL MENÚ                  */
/* ============================================= */

function mostrarCategorias() {

    if (!listaCategorias || !botonConfiguracion) {
        return;
    }

    listaCategorias
        .querySelectorAll(".opcion-categoria")
        .forEach(function (elemento) {
            elemento.remove();
        });

    categorias.forEach(function (categoria) {

        const opcion = document.createElement("div");

        opcion.className =
            "opcion-menu opcion-categoria";

        opcion.textContent = categoria;

        /* ABRIR REGISTRO DINÁMICO DE PRODUCTOS */

        opcion.addEventListener("click", function () {

            const categoriaActual = categoria.trim();

            if (!categoriaActual) {
                return;
            }

            panelMenu.classList.remove("menu-abierto");

            const ventanaAnterior =
                document.getElementById("ventana-captura-medicamento");

            if (ventanaAnterior) {
                ventanaAnterior.remove();
            }

            const ventana = document.createElement("div");
            ventana.id = "ventana-captura-medicamento";
            ventana.className = "formulario-inicio formulario-abierto";

            const titulo = document.createElement("h2");
            titulo.textContent =
                "REGISTRAR: " + categoriaActual.toLocaleUpperCase();

            const nombre = document.createElement("input");
            nombre.type = "text";
            nombre.placeholder = esNegocioCodmar ? "Nombre del medicamento" : "";
            nombre.autocomplete = "off";
            nombre.maxLength = 150;

           
const archivo = document.createElement("input");
archivo.type = "file";
archivo.accept = "image/*";
// Sin atributo capture: permite abrir el selector del teléfono para elegir Cámara, Fotos/Galería o Archivos.
archivo.className = "input-fotografia-oculto";
archivo.style.display = "none";

// FILA DEL SELECTOR Y LA VISTA PREVIA

const filaFotografia = document.createElement("div");

filaFotografia.className = "fila-fotografia-producto";

// BOTÓN PARA SELECCIONAR FOTOGRAFÍA

const botonSeleccionarFoto = document.createElement("button");
botonSeleccionarFoto.type = "button";
botonSeleccionarFoto.textContent = "ELEGIR FOTO / GALERÍA";

botonSeleccionarFoto.className =
    "boton-seleccionar-fotografia";

botonSeleccionarFoto.addEventListener("click", function () {
    archivo.click();
});

// RECUADRO PEQUEÑO PARA LA FOTOGRAFÍA

const contenedorVistaPrevia =
    document.createElement("div");

contenedorVistaPrevia.className =
    "contenedor-vista-previa-producto";

// IMAGEN DE VISTA PREVIA

// IMAGEN DE VISTA PREVIA

const vistaPrevia = document.createElement("img");

vistaPrevia.className = "vista-previa-producto";

contenedorVistaPrevia.appendChild(vistaPrevia);

// AGREGAR LOS ELEMENTOS A LA FILA

filaFotografia.appendChild(archivo);
filaFotografia.appendChild(botonSeleccionarFoto);
filaFotografia.appendChild(contenedorVistaPrevia);


  // =============================================
// MENSAJE Y BOTONES
// =============================================

const mensaje = document.createElement("p");
mensaje.setAttribute("aria-live", "polite");

const guardar = document.createElement("button");
guardar.type = "button";
guardar.textContent = "GUARDAR";
guardar.className = "boton-guardar-captura";

const cancelar = document.createElement("button");
cancelar.type = "button";
cancelar.textContent = "CERRAR";
cancelar.className = "boton-cancelar-captura";

const botones = document.createElement("div");
botones.className = "contenedor-botones-captura";

botones.appendChild(guardar);
botones.appendChild(cancelar);


           // =============================================
// AGREGAR ELEMENTOS A LA VENTANA

ventana.appendChild(titulo);
ventana.appendChild(nombre);
ventana.appendChild(filaFotografia);

// CARGA MASIVA debajo del selector de fotografía,
// limitada a la categoría desde la que se abrió.
const bloqueImportarCategoria = document.createElement("div");
bloqueImportarCategoria.className = "bloque-importar-productos-categoria";

const etiquetaImportarCategoria = document.createElement("span");
etiquetaImportarCategoria.className = "etiqueta-importar-productos-categoria";
etiquetaImportarCategoria.textContent = "CARGA MASIVA";

const botonImportarCategoria = document.createElement("button");
botonImportarCategoria.type = "button";
botonImportarCategoria.textContent = "IMPORTAR PRODUCTOS";
botonImportarCategoria.className = "boton-accion-carga-masiva-codmar boton-importar-productos-categoria";
botonImportarCategoria.addEventListener("click", function () {
    abrirCargaMasivaProductos(categoriaActual);
});

bloqueImportarCategoria.appendChild(etiquetaImportarCategoria);
bloqueImportarCategoria.appendChild(botonImportarCategoria);
ventana.appendChild(bloqueImportarCategoria);

ventana.appendChild(mensaje);
ventana.appendChild(botones);

document.body.appendChild(ventana);

hacerVentanaMovible(ventana, titulo);
            // =============================================
            // VISTA PREVIA DE LA FOTOGRAFÍA
            // =============================================

            let urlPrevia = null;

            archivo.addEventListener("change", function () {

                const imagen = archivo.files[0];

                if (urlPrevia) {
                    URL.revokeObjectURL(urlPrevia);
                    urlPrevia = null;
                }

                vistaPrevia.removeAttribute("src");
                vistaPrevia.style.display = "none";

                if (!imagen) {
                    return;
                }

                if (!imagen.type.startsWith("image/")) {
                    archivo.value = "";
                    mensaje.textContent =
                        "Selecciona un archivo de imagen válido.";
                    return;
                }

                urlPrevia = URL.createObjectURL(imagen);
                vistaPrevia.src = urlPrevia;
                vistaPrevia.style.display = "block";
                mensaje.textContent = "";
            });

            // =============================================
            // GUARDAR PRODUCTO
            // =============================================

            guardar.addEventListener("click", async function () {

                const nombreMedicamento = nombre.value.trim();

                if (!nombreMedicamento) {
                    mensaje.textContent =
                        "Escribe el nombre del medicamento.";
                    nombre.focus();
                    return;
                }

                if (!archivo.files.length) {
                    mensaje.textContent =
                        "Selecciona o toma una fotografía.";
                    return;
                }

                const imagenMedicamento = archivo.files[0];




    /* CERRAR PRIMERA VENTANA */

    ventana.remove();

    /* CREAR SEGUNDA VENTANA */

    const ventanaPrecios = document.createElement("div");

    ventanaPrecios.id = "ventana-precios-medicamento";
    ventanaPrecios.className =
        "formulario-inicio formulario-abierto";

    const tituloPrecios = document.createElement("h2");
    tituloPrecios.textContent = "DATOS DEL MEDICAMENTO";

    const nombreMostrado = document.createElement("p");
    nombreMostrado.textContent =
        "Medicamento: " + nombreMedicamento;

    const precioPublico = document.createElement("input");
    precioPublico.type = "number";
    precioPublico.min = "0";
    precioPublico.step = "0.01";
    precioPublico.placeholder = "Precio público";

    const precioCodmar = document.createElement("input");
    precioCodmar.type = "number";
    precioCodmar.min = "0";
    precioCodmar.step = "0.01";
    precioCodmar.placeholder = "Precio CODMAR";

    const precioCosto = document.createElement("input");
    precioCosto.type = "number";
    precioCosto.min = "0";
    precioCosto.step = "0.01";
    precioCosto.placeholder = "Precio de costo (opcional)";

    const existenciaInicial = document.createElement("input");
    existenciaInicial.type = "number";
    existenciaInicial.min = "0";
    existenciaInicial.step = "1";
    existenciaInicial.placeholder = "Existencia inicial (piezas)";

    const caducidadInicial = document.createElement("input");
    caducidadInicial.type = "text";
    caducidadInicial.maxLength = 30;
    caducidadInicial.placeholder = "Caducidad (ej. JUN.27)";

    const codigoBarras = document.createElement("input");
    codigoBarras.type = "text";
    codigoBarras.inputMode = "numeric";
    codigoBarras.autocomplete = "off";
    codigoBarras.maxLength = 32;
    codigoBarras.placeholder = "Código de barras EAN (opcional)";

    const opcionTacharPrecio = document.createElement("label");

opcionTacharPrecio.className = "opcion-tachar-precio";

const tacharPrecioPublico = document.createElement("input");

tacharPrecioPublico.type = "checkbox";
tacharPrecioPublico.checked = false;

opcionTacharPrecio.appendChild(tacharPrecioPublico);

opcionTacharPrecio.appendChild(
    document.createTextNode(" Tachar precio público")
);

    const mensajePrecios = document.createElement("p");
    mensajePrecios.setAttribute("aria-live", "polite");

    const botonGuardarProducto =
        document.createElement("button");

    botonGuardarProducto.type = "button";
    botonGuardarProducto.textContent = "GUARDAR PRODUCTO";

    const botonRegresar = document.createElement("button");

    botonRegresar.type = "button";
    botonRegresar.textContent = "REGRESAR";

    const botonesPrecios = document.createElement("div");

    botonesPrecios.style.display = "flex";
    botonesPrecios.style.justifyContent = "center";
    botonesPrecios.style.flexWrap = "wrap";
    botonesPrecios.style.gap = "10px";
    botonesPrecios.style.marginTop = "15px";

    botonesPrecios.appendChild(botonGuardarProducto);
    botonesPrecios.appendChild(botonRegresar);

    ventanaPrecios.appendChild(tituloPrecios);
ventanaPrecios.appendChild(nombreMostrado);
ventanaPrecios.appendChild(precioPublico);
ventanaPrecios.appendChild(precioCodmar);
ventanaPrecios.appendChild(precioCosto);
ventanaPrecios.appendChild(existenciaInicial);
ventanaPrecios.appendChild(caducidadInicial);
ventanaPrecios.appendChild(codigoBarras);
// OPCIÓN PARA TACHAR EL PRECIO PÚBLICO

ventanaPrecios.appendChild(opcionTacharPrecio);

ventanaPrecios.appendChild(mensajePrecios);
ventanaPrecios.appendChild(botonesPrecios);

    document.body.appendChild(ventanaPrecios);

   
    hacerVentanaMovible(ventanaPrecios, tituloPrecios);

    /* REGRESAR A LA CAPTURA */

    botonRegresar.addEventListener("click", function () {

        ventanaPrecios.remove();
        document.body.appendChild(ventana);

    });

/* GUARDAR MEDICAMENTO EN SUPABASE */

botonGuardarProducto.addEventListener(
    "click",
    async function () {

        const publico = precioPublico.value.trim();
        const codmar = precioCodmar.value.trim();
        const costoTexto = precioCosto.value.trim();
        const costo = costoTexto === "" ? null : Number(costoTexto);
        const existenciaTexto = existenciaInicial.value.trim();
        const existencia = existenciaTexto === "" ? null : Number(existenciaTexto);
        const caducidad = caducidadInicial.value.trim();
        const ean = codigoBarras.value.trim().replace(/\s+/g, "");

        if (costoTexto !== "" && (!Number.isFinite(costo) || costo < 0)) {
            mensajePrecios.textContent = "Escribe un precio de costo válido o deja el campo vacío.";
            precioCosto.focus();
            return;
        }

        if (existenciaTexto !== "" && (!Number.isInteger(existencia) || existencia < 0)) {
            mensajePrecios.textContent = "La existencia debe ser un número entero igual o mayor que cero.";
            existenciaInicial.focus();
            return;
        }

        if (ean !== "" && !/^\d+$/.test(ean)) {
            mensajePrecios.textContent = "El código de barras debe contener únicamente números.";
            codigoBarras.focus();
            return;
        }

        // VALIDAR PRECIOS

        if (
            publico === "" ||
            codmar === "" ||
            !Number.isFinite(Number(publico)) ||
            !Number.isFinite(Number(codmar)) ||
            Number(publico) < 0 ||
            Number(codmar) < 0
        ) {
            mensajePrecios.textContent =
                "Escribe ambos precios correctamente.";
            return;
        }

        if (Number(codmar) > Number(publico)) {
            mensajePrecios.textContent =
                "El precio CODMAR no puede ser mayor al precio público.";
            return;
        }

        if (!imagenMedicamento) {
            mensajePrecios.textContent =
                "No se encontró la fotografía del medicamento.";
            return;
        }

        botonGuardarProducto.disabled = true;

        mensajePrecios.textContent =
            "Guardando medicamento...";

        let rutaImagen = null;

        try {

            // PREPARAR NOMBRE DE LA IMAGEN

            const extension =
                imagenMedicamento.name.split(".").pop().toLowerCase();

            const nombreArchivo =
                `${Date.now()}_${crypto.randomUUID()}.${extension}`;

            // RUTA EN STORAGE SEGÚN LA CATEGORÍA

const carpetaCategoria = categoriaActual
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");

rutaImagen =
    `productos/${clienteId}/${carpetaCategoria}/${nombreArchivo}`;
              


            // SUBIR FOTOGRAFÍA

            const { error: errorImagen } =
                    await clienteSupabase.storage
                    .from("imagenes")
                    .upload(
                        rutaImagen,
                        imagenMedicamento,
                        {
                            upsert: false,
                            contentType: imagenMedicamento.type
                        }
                    );

            if (errorImagen) {
                throw errorImagen;
            }

            // OBTENER URL PÚBLICA

            const { data: urlImagen } =
                 
               clienteSupabase.storage
              .from("imagenes")
              .getPublicUrl(rutaImagen);   
                   
            // PREPARAR REGISTRO

           
            const nuevoProducto = {

    cliente_id: clienteId,

    nombre: nombreMedicamento,

    categoria: categoriaActual,

    precio_publico: Number(publico),

    precio_codmar: Number(codmar),
    precio_costo: costo,
    existencia: existencia,
    caducidad: caducidad || null,
    codigo_barras: ean || null,
    tachar_precio_publico: tacharPrecioPublico.checked,

    imagen_url: urlImagen.publicUrl,

    imagen_path: rutaImagen,

    activo: true

};


            // GUARDAR EN LA TABLA CORRECTA

            const { data, error } = await clienteSupabase
                .from("catalogo_codmar")
                .insert(nuevoProducto)
                .select()
                .single();

            if (error) {
                throw error;
            }

            console.log(
                "Medicamento guardado correctamente:",
                data
            );

            mensajePrecios.textContent =
                "¡Medicamento guardado correctamente!";

             // ACTUALIZAR EL CATÁLOGO SIN RECARGAR LA PÁGINA
            await cargarMedicamentosCatalogo();


            // CERRAR VENTANA DESPUÉS DE GUARDAR

            setTimeout(function () {

                if (urlPrevia) {
                    URL.revokeObjectURL(urlPrevia);
                }

                ventana.remove();

            }, 1200);

        } catch (error) {

            console.error(
                "Error al guardar medicamento:",
                error
            );

            // ELIMINAR IMAGEN SI FALLÓ EL REGISTRO

            if (rutaImagen) {

                     await clienteSupabase.storage
                    .from("imagenes")
                    .remove([rutaImagen]);

            }

            mensajePrecios.textContent =
                "No se pudo guardar: " + error.message;

        } finally {

            botonGuardarProducto.disabled = false;

        }

    }
);
    precioPublico.focus();

});


            cancelar.addEventListener("click", function () {

                if (urlPrevia) {
                    URL.revokeObjectURL(urlPrevia);
                }

                ventana.remove();
            });

            nombre.focus();
        });

        listaCategorias.insertBefore(
            opcion,
            botonConfiguracion
        );

        // Las categorías dinámicas se mantienen juntas, antes de
        // Configuración. Tienda pública permanece antes de Salir.
    });
}


/* ============================================= */
/* PREPARAR EL FORMULARIO DE CATEGORÍAS           */
/* ============================================= */

function prepararNuevaCategoria() {

    nombreCategoria.value = "";

    tituloAccionCategoria.textContent =
        "Escribe el nombre de la nueva categoría:";

    aceptarCategoria.textContent = "ACEPTAR";

    mensajeCategorias.textContent = "";
    if (nombreCategoriaBorrar) nombreCategoriaBorrar.value = "";
}

/* ============================================= */
/* CONTENEDOR DE ADMINISTRACIÓN DE CATEGORÍAS     */
/* ============================================= */

function mostrarCategoriasParaAdministrar() {
    listaCategoriasGestion.innerHTML = "";
}


/* ============================================= */
/* EVENTOS DE CONFIGURACIÓN DE CATEGORÍAS         */
/* ============================================= */

if (
    botonCategorias &&
    formularioCategorias &&
    nombreCategoria &&
    aceptarCategoria &&
    nombreCategoriaBorrar &&
    borrarCategoria &&
    cerrarCategorias &&
    mensajeCategorias &&
    tituloAccionCategoria &&
    listaCategoriasGestion
) {

    /* ABRIR VENTANA */

    botonCategorias.addEventListener(
        "click",
        function () {

            panelMenu.classList.remove("menu-abierto");

            prepararNuevaCategoria();

            mostrarCategoriasParaAdministrar();

            setTimeout(function () {

                formularioCategorias.classList.add(
                    "formulario-abierto"
                );

                nombreCategoria.focus();

            }, 250);
        }
    );


    /* ACEPTAR O GUARDAR CATEGORÍA */

       aceptarCategoria.addEventListener(
        "click",
         async function () {
            const nombre =
                nombreCategoria.value.trim();

            if (!nombre) {

                mensajeCategorias.textContent =
                    "Escribe el nombre de la categoría.";

                nombreCategoria.focus();
                return;
            }

            const repetida = categorias.some(
                function (categoria) {
                    return categoria.toLocaleLowerCase() ===
                        nombre.toLocaleLowerCase();
                }
            );

            if (repetida) {

                mensajeCategorias.textContent =
                    "Ya existe una categoría con ese nombre.";

                nombreCategoria.focus();
                return;
            }

            const categoriasAnteriores = [...categorias];

            categorias.push(nombre);
     

             if (!(await guardarCategorias())) {
              
            

                categorias = categoriasAnteriores;
                return;
            }

            mostrarCategorias();
            cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);

            mostrarCategoriasParaAdministrar();

            prepararNuevaCategoria();

            mensajeCategorias.textContent =
                "Categoría guardada correctamente.";
        }
    );



/* BORRAR CATEGORÍA DESDE LA MISMA VENTANA */

borrarCategoria.addEventListener("click", async function () {
    const nombre = nombreCategoriaBorrar.value.trim();

    if (!nombre) {
        mensajeCategorias.textContent =
            "Escribe el nombre de la categoría que deseas borrar.";
        nombreCategoriaBorrar.focus();
        return;
    }

    const normalizar = valor => valor
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLocaleLowerCase();

    const indice = categorias.findIndex(
        categoria => normalizar(categoria) === normalizar(nombre)
    );

    if (indice === -1) {
        mensajeCategorias.textContent =
            "No se encontró esa categoría en la lista guardada.";
        nombreCategoriaBorrar.focus();
        return;
    }

    const confirmar = window.confirm(
        '¿Deseas borrar la categoría "' + categorias[indice] +
        '" del menú? Los productos y sus fotografías se conservarán.'
    );

    if (!confirmar) return;

    const categoriasAnteriores = [...categorias];
    categorias.splice(indice, 1);

    if (!(await guardarCategorias())) {
        categorias = categoriasAnteriores;
        return;
    }

    mostrarCategorias();
    cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);
    mostrarCategoriasParaAdministrar();
    nombreCategoriaBorrar.value = "";
    mensajeCategorias.textContent =
        "Categoría borrada del menú. Los productos y las fotografías se conservaron.";
});

    /* CERRAR VENTANA */

    cerrarCategorias.addEventListener(
        "click",
        function () {

            formularioCategorias.classList.remove(
                "formulario-abierto"
            );

            prepararNuevaCategoria();
        }
    );


    /* GUARDAR CON ENTER */

    nombreCategoria.addEventListener(
        "keydown",
        function (evento) {

            if (evento.key === "Enter") {

                evento.preventDefault();

                aceptarCategoria.click();
            }
        }
    );
}


/* ============================================= */
/* CARGAR CATEGORÍAS AL INICIAR                   */
/* ============================================= */

if (configuracionGuardada) {

    categorias = Array.isArray(configuracionGuardada.categorias)
        ? configuracionGuardada.categorias.filter(
            categoria => typeof categoria === "string"
        )
        : [];

} else {

    categorias = [];
}

console.log(
    "CATEGORÍAS RECUPERADAS DEL CLIENTE:",
    clienteId,
    categorias
);

mostrarCategorias();

// MOSTRAR LOS MEDICAMENTOS DEL NEGOCIO AL ABRIR EL CATÁLOGO
cargarMedicamentosCatalogo();


/* ================================================= */
/*          CONFIGURAR NOMBRE COMERCIAL               */
/* ================================================= */

botonNombreComercial.addEventListener("click", function () {

    formularioCabecera.classList.remove(
        "formulario-abierto"
    );

    formularioNombreComercial.classList.add(
        "formulario-abierto"
    );
});


/* ================================================= */
/*              CONFIGURAR CARRITO                   */
/* ================================================= */

botonConfigurarCarrito.addEventListener("click", function () {

    formularioCabecera.classList.remove(
        "formulario-abierto"
    );

    formularioCarrito.classList.add(
        "formulario-abierto"
    );
});


/* ================================================= */
/*              CONFIGURAR BUSCADOR                  */
/* ================================================= */

botonConfigurarBuscador.addEventListener("click", function () {

    formularioCabecera.classList.remove(
        "formulario-abierto"
    );

    formularioBuscador.classList.add(
        "formulario-abierto"
    );
});


/* ================================================= */
/*              CONFIGURAR LOGOTIPO                  */
/* ================================================= */

botonConfigurarLogotipo.addEventListener("click", function () {

    formularioCabecera.classList.remove(
        "formulario-abierto"
    );

    formularioLogotipo.classList.add(
        "formulario-abierto"
    );
});


/* ================================================= */
/*              BOTÓN SELECCIONAR LOGO               */
/* ================================================= */

botonLogotipo.addEventListener("click", function () {

    archivoLogotipo.click();
});


/* ================================================= */
/*              VISTA PREVIA DEL LOGO                */
/* ================================================= */

archivoLogotipo.addEventListener("change", function () {

    const archivo = archivoLogotipo.files[0];

    if (!archivo) {
        return;
    }

    const imagen = new Image();

    imagen.onload = function () {

        const canvas = document.createElement("canvas");
        const contexto = canvas.getContext("2d");

        canvas.width = imagen.width;
        canvas.height = imagen.height;

        contexto.drawImage(
            imagen,
            0,
            0
        );

        const datos = contexto.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        );

        for (
            let i = 0;
            i < datos.data.length;
            i += 4
        ) {

            const rojo = datos.data[i];
            const verde = datos.data[i + 1];
            const azul = datos.data[i + 2];

            if (
                rojo > 240 &&
                verde > 240 &&
                azul > 240
            ) {
                datos.data[i + 3] = 0;
            }
        }

        contexto.putImageData(datos, 0, 0);

        const imagenTransparente =
            document.createElement("img");

        imagenTransparente.src =
            canvas.toDataURL("image/png");

        vistaLogotipo.innerHTML = "";

        vistaLogotipo.appendChild(
            imagenTransparente
        );
    };

    imagen.src = URL.createObjectURL(archivo);
});


/* ================================================= */
/*             MOVIMIENTO DEL LOGOTIPO               */
/* ================================================= */

function configurarFlechaLogotipo(boton, direccionX, direccionY = 0) {

    if (!boton) {
        return;
    }

    boton.addEventListener("pointerdown", function (evento) {

        evento.preventDefault();

        detenerMovimientoLogotipo();
        iniciarMovimientoLogotipo(direccionX, direccionY);
    });
}


configurarFlechaLogotipo(
    flechaLogotipoIzquierda,
    -1,
    0
);

configurarFlechaLogotipo(
    flechaLogotipoDerecha,
    1,
    0
);

configurarFlechaLogotipo(
    flechaLogotipoArriba,
    0,
    -1
);

configurarFlechaLogotipo(
    flechaLogotipoAbajo,
    0,
    1
);


document.addEventListener(
    "pointerup",
    detenerMovimientoLogotipo
);

document.addEventListener(
    "pointercancel",
    detenerMovimientoLogotipo
);


/* ================================================= */
/*          MOVIMIENTO DEL NOMBRE COMERCIAL           */
/* ================================================= */

let intervaloNombreComercial = null;


/* ------------------------------------------------- */
/* LIMITAR POSICIÓN DEL NOMBRE DENTRO DE LA FRANJA   */
/* ------------------------------------------------- */

function limitarAjusteNombreComercial() {

    const nombreEncabezado =
        document.getElementById(
            "nombre-comercial-encabezado"
        );

    if (!nombreEncabezado) {
        return;
    }

    const anchoFranja =
        franjaSuperior.clientWidth;

    const altoFranja =
        franjaSuperior.clientHeight;

    const anchoNombre =
        nombreEncabezado.offsetWidth;

    const altoNombre =
        nombreEncabezado.offsetHeight;


    const limiteX = Math.floor(
        Math.max(
            0,
            (anchoFranja - anchoNombre) / 2
        )
    );

    const limiteY = Math.floor(
        Math.max(
            0,
            (altoFranja - altoNombre) / 2
        )
    );


    ajusteNombreComercialX = Math.round(
        Math.max(
            -limiteX,
            Math.min(
                limiteX,
                ajusteNombreComercialX
            )
        )
    );

    ajusteNombreComercialY = Math.round(
        Math.max(
            -limiteY,
            Math.min(
                limiteY,
                ajusteNombreComercialY
            )
        )
    );
}


/* ------------------------------------------------- */
/* APLICAR POSICIÓN                                  */
/* ------------------------------------------------- */

function aplicarAjusteNombreComercial() {

    limitarAjusteNombreComercial();

    actualizarVariableCSS(
        "--ajuste-x",
        `${ajusteNombreComercialX}px`
    );

    actualizarVariableCSS(
        "--ajuste-y",
        `${ajusteNombreComercialY}px`
    );
}


/* ------------------------------------------------- */
/* MOVER NOMBRE                                      */
/* ------------------------------------------------- */

function moverNombreComercial(direccionX, direccionY) {

    ajusteNombreComercialX += direccionX * 10;
    ajusteNombreComercialY += direccionY * 10;

    aplicarAjusteNombreComercial();
}


/* ------------------------------------------------- */
/* INICIAR MOVIMIENTO                                */
/* ------------------------------------------------- */

function iniciarMovimientoNombreComercial(
    direccionX,
    direccionY
) {

    detenerMovimientoNombreComercial();

    moverNombreComercial(
        direccionX,
        direccionY
    );

    intervaloNombreComercial = setInterval(function () {

        moverNombreComercial(
            direccionX,
            direccionY
        );

    }, 80);
}


/* ------------------------------------------------- */
/* DETENER MOVIMIENTO                                */
/* ------------------------------------------------- */

function detenerMovimientoNombreComercial() {

    if (intervaloNombreComercial) {

        clearInterval(intervaloNombreComercial);

        intervaloNombreComercial = null;
    }
}


/* ------------------------------------------------- */
/* BOTONES DE MOVIMIENTO                             */
/* ------------------------------------------------- */

function configurarFlechaNombreComercial(
    boton,
    direccionX,
    direccionY
) {

    if (!boton) {
        return;
    }

    boton.addEventListener("pointerdown", function (evento) {

        evento.preventDefault();

        iniciarMovimientoNombreComercial(
            direccionX,
            direccionY
        );
    });

    boton.addEventListener(
        "pointerup",
        detenerMovimientoNombreComercial
    );

    boton.addEventListener(
        "pointerleave",
        detenerMovimientoNombreComercial
    );

    boton.addEventListener(
        "pointercancel",
        detenerMovimientoNombreComercial
    );
}


/* ------------------------------------------------- */
/* CONFIGURAR LAS CUATRO DIRECCIONES                 */
/* ------------------------------------------------- */

configurarFlechaNombreComercial(
    flechaNombreComercialIzquierda,
    -1,
    0
);

configurarFlechaNombreComercial(
    flechaNombreComercialDerecha,
    1,
    0
);

configurarFlechaNombreComercial(
    flechaNombreComercialArriba,
    0,
    -1
);

configurarFlechaNombreComercial(
    flechaNombreComercialAbajo,
    0,
    1
);


/* ------------------------------------------------- */
/* SOLTAR EN CUALQUIER PARTE                         */
/* ------------------------------------------------- */

document.addEventListener(
    "pointerup",
    detenerMovimientoNombreComercial
);

document.addEventListener(
    "pointercancel",
    detenerMovimientoNombreComercial
);


/* ================================================= */
/*             MOVIMIENTO DEL CARRITO                */
/* ================================================= */

function limitarAjusteCarrito() {

    if (!botonCarrito || !franjaSuperior) {
        return;
    }

    const franjaRect =
        franjaSuperior.getBoundingClientRect();

    const carritoRect =
        botonCarrito.getBoundingClientRect();


    const limiteIzquierdo =
        franjaRect.left - carritoRect.left;

    const limiteDerecho =
        franjaRect.right - carritoRect.right;

    const limiteSuperior =
        franjaRect.top - carritoRect.top;

    const limiteInferior =
        franjaRect.bottom - carritoRect.bottom;


    // Mantener el carrito dentro de los límites de la franja.

    ajusteCarritoX = Math.max(
        ajusteCarritoX + limiteIzquierdo,
        Math.min(
            ajusteCarritoX + limiteDerecho,
            ajusteCarritoX
        )
    );

    ajusteCarritoY = Math.max(
        ajusteCarritoY + limiteSuperior,
        Math.min(
            ajusteCarritoY + limiteInferior,
            ajusteCarritoY
        )
    );
}


/* --------------------------------------------- */
/* APLICAR POSICIÓN DEL CARRITO                  */
/* --------------------------------------------- */

function aplicarAjusteCarrito() {

    const esMovilCarrito =
        window.matchMedia("(max-width: 768px)").matches;

    if (esMovilCarrito) {

        ajusteCarritoX = ajusteCarritoXMovil;
        ajusteCarritoY = ajusteCarritoYMovil;

    } else {

        ajusteCarritoX = ajusteCarritoXEscritorio;
        ajusteCarritoY = ajusteCarritoYEscritorio;
    }

    actualizarVariableCSS(
        "--ajuste-carrito-x",
        `${ajusteCarritoX}px`
    );

    actualizarVariableCSS(
        "--ajuste-carrito-y",
        `${ajusteCarritoY}px`
    );
}


/* ============================================= */
/*       APLICAR TAMAÑO DEL BUSCADOR              */
/* ============================================= */


function aplicarTamanoBuscador() {

    if (!buscador) {
        return;
    }

    buscador.style.boxSizing = "border-box";

    buscador.style.width =
        anchoBuscadorSeleccionado + "px";

    buscador.style.height =
        altoBuscadorSeleccionado + "px";

    buscador.style.flex = "0 0 auto";
    buscador.style.minWidth = "0";
    buscador.style.maxWidth = "none";

    const campoBusqueda =
        document.getElementById("campo-busqueda");

    const botonBusqueda =
        document.getElementById("boton-busqueda");

    if (campoBusqueda) {
        campoBusqueda.style.boxSizing = "border-box";
        campoBusqueda.style.height = "100%";
        campoBusqueda.style.minWidth = "0";
    }

    if (botonBusqueda) {
        botonBusqueda.style.boxSizing = "border-box";
        botonBusqueda.style.height = "100%";
        botonBusqueda.style.width = "35px";
        botonBusqueda.style.flex = "0 0 35px";
    }
}


/* ============================================= */
/*       FLECHAS PARA CAMBIAR EL ANCHO            */
/* ============================================= */

let intervaloTamanoBuscador = null;


function cambiarAnchoBuscador(direccion) {

    const anchoMaximo =
        Math.floor(window.innerWidth * 0.75);

    anchoBuscadorSeleccionado = Math.max(
        100,
        Math.min(
            anchoMaximo,
            anchoBuscadorSeleccionado + direccion * 20
        )
    );

    aplicarTamanoBuscador();

    // Guarda también el tamaño para que la Tienda lo reciba sin pulsar ACEPTAR.
    window.clearTimeout(temporizadorGuardarPosicionBuscador);
    temporizadorGuardarPosicionBuscador = window.setTimeout(
        guardarPosicionBuscadorAutomatica,
        450
    );
}


function iniciarCambioTamanoBuscador(direccion) {

    detenerCambioTamanoBuscador();

    cambiarAnchoBuscador(direccion);

    intervaloTamanoBuscador = setInterval(function () {

        cambiarAnchoBuscador(direccion);

    }, 80);
}


function detenerCambioTamanoBuscador() {

    if (intervaloTamanoBuscador !== null) {

        clearInterval(intervaloTamanoBuscador);

        intervaloTamanoBuscador = null;
    }
}








/* --------------------------------------------- */
/* BOTÓN REDUCIR                                 */
/* --------------------------------------------- */

if (reducirBuscador) {

    reducirBuscador.addEventListener(
        "pointerdown",
        function (evento) {

            evento.preventDefault();

            iniciarCambioTamanoBuscador(-1);
        }
    );
}


/* --------------------------------------------- */
/* BOTÓN AGRANDAR                                */
/* --------------------------------------------- */

if (agrandarBuscador) {

    agrandarBuscador.addEventListener(
        "pointerdown",
        function (evento) {

            evento.preventDefault();

            iniciarCambioTamanoBuscador(1);
        }
    );
}


document.addEventListener(
    "pointerup",
    detenerCambioTamanoBuscador
);

document.addEventListener(
    "pointercancel",
    detenerCambioTamanoBuscador
);


/* ============================================= */
/*       POSICIÓN DEL BUSCADOR                   */
/* ============================================= */

function aplicarAjusteBuscador() {

    actualizarVariableCSS(
        "--ajuste-buscador-x",
        `${ajusteBuscadorX}px`
    );

    actualizarVariableCSS(
        "--ajuste-buscador-y",
        `${ajusteBuscadorY}px`
    );
}


/* ============================================= */
/*       MOVER EL BUSCADOR                       */
/* ============================================= */

let temporizadorGuardarPosicionBuscador = null;

async function guardarPosicionBuscadorAutomatica() {
    try {
        const esMovilActual = window.matchMedia("(max-width: 768px)").matches;
        const datosPosicion = esMovilActual
            ? {
                ajuste_buscador_x_movil: ajusteBuscadorX,
                ajuste_buscador_y_movil: ajusteBuscadorY,
                ancho_buscador_movil: anchoBuscadorSeleccionado,
                alto_buscador_movil: altoBuscadorSeleccionado
            }
            : {
                ajuste_buscador_x_escritorio: ajusteBuscadorX,
                ajuste_buscador_y_escritorio: ajusteBuscadorY,
                ancho_buscador_escritorio: anchoBuscadorSeleccionado,
                alto_buscador_escritorio: altoBuscadorSeleccionado
            };

        const { data, error } = await clienteSupabase
            .from("configuracion_inicio")
            .update(datosPosicion)
            .eq("cliente_id", clienteId)
            .select("cliente_id");

        if (error || !data || data.length === 0) {
            console.error(
                "No se pudo guardar automáticamente la posición del buscador:",
                error || "No se encontró la configuración del negocio."
            );
            return;
        }

        if (configuracionGuardada) {
            Object.assign(configuracionGuardada, datosPosicion);
        }
    } catch (error) {
        console.error("Error inesperado al guardar la posición del buscador:", error);
    }
}

function moverBuscador(direccionX, direccionY) {

    const paso = 4;

    ajusteBuscadorX += direccionX * paso;
    ajusteBuscadorY += direccionY * paso;

    aplicarAjusteBuscador();

    // Guarda la última posición al terminar de usar las flechas.
    // El pequeño retraso evita enviar una consulta por cada repetición del botón.
    window.clearTimeout(temporizadorGuardarPosicionBuscador);
    temporizadorGuardarPosicionBuscador = window.setTimeout(
        guardarPosicionBuscadorAutomatica,
        450
    );
}


/* ============================================= */
/*       INICIAR MOVIMIENTO                      */
/* ============================================= */

function iniciarMovimientoBuscador(
    direccionX,
    direccionY
) {

    detenerMovimientoBuscador();

    moverBuscador(
        direccionX,
        direccionY
    );

    intervaloBuscador = setInterval(function () {

        moverBuscador(
            direccionX,
            direccionY
        );

    }, 80);
}


/* ============================================= */
/*       DETENER MOVIMIENTO                      */
/* ============================================= */

function detenerMovimientoBuscador() {

    if (intervaloBuscador !== null) {

        clearInterval(intervaloBuscador);

        intervaloBuscador = null;
    }
}


/* ============================================= */
/*       CONFIGURAR FLECHAS DEL BUSCADOR         */
/* ============================================= */

function configurarFlechaBuscador(
    boton,
    direccionX,
    direccionY
) {

    if (!boton) {
        return;
    }

    boton.addEventListener(
        "pointerdown",
        function (evento) {

            evento.preventDefault();

            iniciarMovimientoBuscador(
                direccionX,
                direccionY
            );
        }
    );

    boton.addEventListener(
        "pointerup",
        detenerMovimientoBuscador
    );

    boton.addEventListener(
        "pointerleave",
        detenerMovimientoBuscador
    );

    boton.addEventListener(
        "pointercancel",
        detenerMovimientoBuscador
    );
}


/* --------------------------------------------- */
/* CUATRO DIRECCIONES                            */
/* --------------------------------------------- */

configurarFlechaBuscador(
    flechaBuscadorArriba,
    0,
    -1
);

configurarFlechaBuscador(
    flechaBuscadorIzquierda,
    -1,
    0
);

configurarFlechaBuscador(
    flechaBuscadorDerecha,
    1,
    0
);

configurarFlechaBuscador(
    flechaBuscadorAbajo,
    0,
    1
);


document.addEventListener(
    "pointerup",
    detenerMovimientoBuscador
);

document.addEventListener(
    "pointercancel",
    detenerMovimientoBuscador
);


/* ============================================= */
/*       APLICAR CONFIGURACIÓN INICIAL           */
/* ============================================= */

aplicarTamanoBuscador();
aplicarAjusteBuscador();



/* ============================================= */
/*              MOVIMIENTO DEL CARRITO           */
/* ============================================= */

function moverCarrito(direccionX, direccionY) {

    ajusteCarritoX += direccionX * 10;
    ajusteCarritoY += direccionY * 10;

    const esMovilCarrito =
        window.matchMedia("(max-width: 768px)").matches;

    if (esMovilCarrito) {

        ajusteCarritoXMovil = ajusteCarritoX;
        ajusteCarritoYMovil = ajusteCarritoY;

    } else {

        ajusteCarritoXEscritorio = ajusteCarritoX;
        ajusteCarritoYEscritorio = ajusteCarritoY;
    }

    aplicarAjusteCarrito();
}


/* --------------------------------------------- */
/* INICIAR MOVIMIENTO DEL CARRITO                */
/* --------------------------------------------- */

function iniciarMovimientoCarrito(
    direccionX,
    direccionY
) {

    detenerMovimientoCarrito();

    moverCarrito(
        direccionX,
        direccionY
    );

    intervaloCarrito = setInterval(function () {

        moverCarrito(
            direccionX,
            direccionY
        );

    }, 80);
}


/* --------------------------------------------- */
/* DETENER MOVIMIENTO DEL CARRITO                */
/* --------------------------------------------- */

function detenerMovimientoCarrito() {

    if (intervaloCarrito !== null) {

        clearInterval(intervaloCarrito);

        intervaloCarrito = null;
    }
}


/* --------------------------------------------- */
/* CONFIGURAR FLECHAS DEL CARRITO                */
/* --------------------------------------------- */

function configurarFlechaCarrito(
    boton,
    direccionX,
    direccionY
) {

    if (!boton) {
        return;
    }

    boton.addEventListener(
        "pointerdown",
        function (evento) {

            evento.preventDefault();

            iniciarMovimientoCarrito(
                direccionX,
                direccionY
            );
        }
    );

    boton.addEventListener(
        "pointerup",
        detenerMovimientoCarrito
    );

    boton.addEventListener(
        "pointerleave",
        detenerMovimientoCarrito
    );

    boton.addEventListener(
        "pointercancel",
        detenerMovimientoCarrito
    );
}


/* --------------------------------------------- */
/* CUATRO DIRECCIONES DEL CARRITO                */
/* --------------------------------------------- */

configurarFlechaCarrito(
    flechaCarritoIzquierda,
    -1,
    0
);

configurarFlechaCarrito(
    flechaCarritoDerecha,
    1,
    0
);

configurarFlechaCarrito(
    flechaCarritoArriba,
    0,
    -1
);

configurarFlechaCarrito(
    flechaCarritoAbajo,
    0,
    1
);


document.addEventListener(
    "pointerup",
    detenerMovimientoCarrito
);

document.addEventListener(
    "pointercancel",
    detenerMovimientoCarrito
);


/* ================================================= */
/*              CAMBIO DE FUENTE                     */
/* ================================================= */

fuenteNombreComercial.addEventListener(
    "change",
    function () {

        actualizarVariableCSS(
            "--fuente-nombre-comercial",
            fuenteNombreComercial.value
        );
    }
);


/* ================================================= */
/*              CAMBIO DE TAMAÑO                     */
/* ================================================= */

tamanoNombreComercial.addEventListener(
    "change",
    function () {

        actualizarVariableCSS(
            "--tamano-nombre-comercial",
            tamanoNombreComercial.value
        );
    }
);


function obtenerRutaLogotipoPropio(url) {
    if (!url) return null;
    const marcador = "/storage/v1/object/public/imagenes/";
    const posicion = url.indexOf(marcador);
    if (posicion === -1) return null;
    let ruta = url.slice(posicion + marcador.length).split("?")[0];
    try { ruta = decodeURIComponent(ruta); } catch (_) {}
    return ruta.startsWith(`negocios/${clienteId}/logotipo/`) ? ruta : null;
}

/* ================================================= */
/*         ACEPTAR CONFIGURACIÓN DEL LOGOTIPO         */
/* ================================================= */

aceptarLogotipo.addEventListener(
    "click",
    async function () {

        const archivo = archivoLogotipo.files[0];

        const esMovilLogo =
            window.matchMedia("(max-width: 768px)").matches;

        const columnaLogotipo = esMovilLogo
            ? "logotipo_url_movil"
            : "logotipo_url_escritorio";

        let logotipoUrl = esMovilLogo
            ? configuracionGuardada?.logotipo_url_movil || null
            : configuracionGuardada?.logotipo_url_escritorio || null;

        const urlLogotipoAnterior = logotipoUrl;
        let rutaLogotipoNueva = null;

        /* SUBIR IMAGEN SI SE SELECCIONÓ UN ARCHIVO */

        if (archivo) {

    const nombreArchivo =
        `logotipo_${Date.now()}_${archivo.name}`;

    const rutaLogotipo =
        `negocios/${clienteId}/logotipo/${nombreArchivo}`;

    rutaLogotipoNueva = rutaLogotipo;

    const { error: errorSubida } = await clienteSupabase
        .storage
        .from("imagenes")
        .upload(
            rutaLogotipo,
            archivo
        );

    if (errorSubida) {

        console.error(
            "Error al subir el logotipo:",
            errorSubida
        );

        return;
    }

    const { data } = clienteSupabase
        .storage
        .from("imagenes")
        .getPublicUrl(
            rutaLogotipo
        );

    logotipoUrl = data.publicUrl;
}



     
/* PREPARAR DATOS */

const datosLogo = {

    [columnaLogotipo]: logotipoUrl,

    mostrar_logotipo:
        mostrarLogotipo.checked,

    ajuste_logotipo_x:
        ajusteLogotipoEscritorio,

    ajuste_logotipo_x_movil:
        ajusteLogotipoMovil,

    ajuste_logotipo_y_escritorio:
        ajusteLogotipoYEscritorio,

    ajuste_logotipo_y_movil:
        ajusteLogotipoYMovil
};



        /* GUARDAR EN SUPABASE */

        const { error } = await clienteSupabase
            .from("configuracion_inicio")
            .update(datosLogo)
            .eq("cliente_id", clienteId);

        if (error) {

            console.error(
                "Error al guardar el logotipo:",
                error
            );

            if (rutaLogotipoNueva) {
                await clienteSupabase.storage.from("imagenes").remove([rutaLogotipoNueva]);
            }
            return;
        }

        const rutaLogotipoAnterior = obtenerRutaLogotipoPropio(urlLogotipoAnterior);
        if (rutaLogotipoNueva && rutaLogotipoAnterior && rutaLogotipoAnterior !== rutaLogotipoNueva) {
            const { error: errorEliminar } = await clienteSupabase.storage
                .from("imagenes")
                .remove([rutaLogotipoAnterior]);
            if (errorEliminar) {
                console.error("El nuevo logotipo quedó guardado, pero no se pudo borrar el anterior:", errorEliminar);
            }
        }

        /* ACTUALIZAR CONFIGURACIÓN EN MEMORIA */

        if (configuracionGuardada) {

            Object.assign(
                configuracionGuardada,
                datosLogo
            );
        }


        /* ACTUALIZAR LOGOTIPO EN LA FRANJA */

        let imagen =
            document.getElementById("logotipo-franja");

        if (logotipoUrl) {

            if (!imagen) {

                imagen = document.createElement("img");

                imagen.id = "logotipo-franja";

                franjaSuperior.appendChild(imagen);
            }

            imagen.src = logotipoUrl;

            aplicarAjusteLogotipo();

            imagen.classList.toggle(
                "oculto",
                !mostrarLogotipo.checked
            );

        } else if (imagen) {

            imagen.classList.add("oculto");
        }


        /* CERRAR FORMULARIO */

        archivoLogotipo.value = "";

        formularioLogotipo.classList.remove(
            "formulario-abierto"
        );

        formularioCabecera.classList.add(
            "formulario-abierto"
        );
    }
);



/* ================================================= */
/*         ACEPTAR CONFIGURACIÓN DEL CARRITO          */
/* ================================================= */

aceptarCarrito.addEventListener(
    "click",
    async function () {

        // Identificar el dispositivo al guardar.
        const esMovilCarrito =
            window.matchMedia("(max-width: 768px)").matches;

        // Actualizar únicamente la posición del dispositivo actual.
        if (esMovilCarrito) {

            ajusteCarritoXMovil = ajusteCarritoX;
            ajusteCarritoYMovil = ajusteCarritoY;

        } else {

            ajusteCarritoXEscritorio = ajusteCarritoX;
            ajusteCarritoYEscritorio = ajusteCarritoY;
        }

        
        // Guardar la configuración del dispositivo actual.
        const datosCarrito = {

            mostrar_carrito:
                mostrarCarrito.checked,

            tipo_carrito:
                tipoCarritoSeleccionado,

            tipo_carrito_escritorio:
                esMovilCarrito
                    ? (
                        configuracionGuardada?.tipo_carrito_escritorio
                        ?? configuracionGuardada?.tipo_carrito
                        ?? "bolsita"
                    )
                    : tipoCarritoSeleccionado,

            tipo_carrito_movil:
                esMovilCarrito
                    ? tipoCarritoSeleccionado
                    : (
                        configuracionGuardada?.tipo_carrito_movil
                        ?? configuracionGuardada?.tipo_carrito
                        ?? "bolsita"
                    ),

            ajuste_carrito_x_escritorio:
                ajusteCarritoXEscritorio,

            ajuste_carrito_y_escritorio:
                ajusteCarritoYEscritorio,

            ajuste_carrito_x_movil:
                ajusteCarritoXMovil,

            ajuste_carrito_y_movil:
                ajusteCarritoYMovil,

            // Mantener los campos generales por compatibilidad.
            ajuste_carrito_x:
                ajusteCarritoX,

            ajuste_carrito_y:
                ajusteCarritoY
        };



        const { data: filasCarrito, error } = await clienteSupabase
            .from("configuracion_inicio")
            .update(datosCarrito)
            .eq("cliente_id", clienteId)
            .select("cliente_id");

        if (error || !filasCarrito || filasCarrito.length === 0) {

            console.error(
                "Error al guardar configuración del carrito:",
                error || "No se encontró la configuración de este negocio."
            );

            alert(
                "No se pudo guardar la configuración del carrito."
            );

            return;
        }

        // Actualizar la configuración que está en memoria.
        if (configuracionGuardada) {

            Object.assign(
                configuracionGuardada,
                datosCarrito
            );
        }

        if (botonCarrito) {
            botonCarrito.classList.toggle(
                "oculto",
                !mostrarCarrito.checked
            );
        }

        aplicarTipoCarrito();

        formularioCarrito.classList.remove(
            "formulario-abierto"
        );

        formularioCabecera.classList.add(
            "formulario-abierto"
        );

        console.log(
            "Configuración del carrito guardada:",
            datosCarrito
        );
    }
);


/* ================================================= */
/*         ACEPTAR CONFIGURACIÓN DEL BUSCADOR         */
/* ================================================= */

aceptarBuscador.addEventListener(
    "click",
    async function () {

        window.clearTimeout(temporizadorGuardarPosicionBuscador);

        /* IDENTIFICAR DISPOSITIVO */

        const esMovilBuscador =
            window.matchMedia("(max-width: 768px)").matches;


        /* PREPARAR DATOS DEL DISPOSITIVO ACTUAL */

        const datosBuscador = {
            // La casilla de visibilidad también debe persistirse para que Tienda
            // reciba el mismo estado que Administración.
            mostrar_buscador: mostrarBuscador.checked,
            ...(esMovilBuscador
            ? {
                ajuste_buscador_x_movil:
                    ajusteBuscadorX,

                ajuste_buscador_y_movil:
                    ajusteBuscadorY,

                ancho_buscador_movil:
                    anchoBuscadorSeleccionado,

                alto_buscador_movil:
                    altoBuscadorSeleccionado
            }
            : {
                ajuste_buscador_x_escritorio:
                    ajusteBuscadorX,

                ajuste_buscador_y_escritorio:
                    ajusteBuscadorY,

                ancho_buscador_escritorio:
                    anchoBuscadorSeleccionado,

                alto_buscador_escritorio:
                    altoBuscadorSeleccionado
            })
        };


        /* GUARDAR EN SUPABASE */

        const { data: filasActualizadas, error: errorBuscador } =
            await clienteSupabase
                .from("configuracion_inicio")
                .update(datosBuscador)
                .eq("cliente_id", clienteId)
                .select("cliente_id");


        if (errorBuscador || !filasActualizadas || filasActualizadas.length === 0) {

            console.error(
                "Error al guardar configuración del buscador:",
                errorBuscador
            );

            alert(
                errorBuscador
                    ? "No se pudo guardar la configuración del buscador."
                    : "No se encontró la configuración de este negocio para guardar la posición."
            );

            return;
        }


        /* ACTUALIZAR CONFIGURACIÓN EN MEMORIA */

        if (configuracionGuardada) {

            Object.assign(
                configuracionGuardada,
                datosBuscador
            );
        }


        /* CERRAR FORMULARIO */

        formularioBuscador.classList.remove(
            "formulario-abierto"
        );

        formularioCabecera.classList.add(
            "formulario-abierto"
        );


        console.log(
            "Configuración del buscador guardada:",
            datosBuscador
        );
    }
);




/* ================================================= */
/*       COLOR DEL NOMBRE COMERCIAL EN TIEMPO REAL   */
/* ================================================= */

let temporizadorColorNombreComercial = null;

async function guardarColorNombreComercial() {
    if (!colorNombreComercial) return;

    const colorSeleccionado = colorNombreComercial.value;
    const { error: errorColor } = await clienteSupabase
        .from("configuracion_inicio")
        .update({ color_nombre_comercial: colorSeleccionado })
        .eq("cliente_id", clienteId);

    if (errorColor) {
        console.error("No se pudo guardar el color del nombre comercial:", errorColor);
        return;
    }

    if (configuracionGuardada) {
        configuracionGuardada.color_nombre_comercial = colorSeleccionado;
    }
}

if (colorNombreComercial) {
    colorNombreComercial.addEventListener("input", function () {
        actualizarVariableCSS("--color-nombre-comercial", colorNombreComercial.value);

        const nombreVisible = document.getElementById("nombre-comercial-encabezado");
        if (nombreVisible) nombreVisible.style.color = colorNombreComercial.value;

        clearTimeout(temporizadorColorNombreComercial);
        temporizadorColorNombreComercial = setTimeout(
            guardarColorNombreComercial,
            300
        );
    });

    colorNombreComercial.addEventListener("change", function () {
        clearTimeout(temporizadorColorNombreComercial);
        guardarColorNombreComercial();
    });
}


/* ================================================= */
/*         ACEPTAR NOMBRE COMERCIAL                   */
/* ================================================= */

aceptarNombreComercial.addEventListener(
    "click",
    async function () {

        let nombreEncabezado =
            document.getElementById(
                "nombre-comercial-encabezado"
            );


        if (!nombreEncabezado) {

            nombreEncabezado =
                document.createElement("div");

            nombreEncabezado.id =
                "nombre-comercial-encabezado";

            franjaSuperior.appendChild(
                nombreEncabezado
            );
        }


        /* IDENTIFICAR DISPOSITIVO */

        const esMovilNombre =
            window.innerWidth <= 768;


        /* GUARDAR NOMBRE */

        if (esMovilNombre) {

            nombreComercialMovil =
                nombreComercial.value;

        } else {

            nombreComercialEscritorio =
                nombreComercial.value;
        }


        nombreEncabezado.textContent =
            nombreComercial.value;


        /* ACTUALIZAR FUENTE Y TAMAÑO */

        actualizarVariableCSS(
            "--fuente-nombre-comercial",
            fuenteNombreComercial.value
        );

        actualizarVariableCSS(
            "--tamano-nombre-comercial",
            tamanoNombreComercial.value
        );


        /* APLICAR POSICIÓN */

        aplicarAjusteNombreComercial();


        /* MOSTRAR U OCULTAR */

        nombreEncabezado.classList.toggle(
            "oculto",
            !mostrarNombreComercial.checked
        );


        /* GUARDAR AJUSTES SEGÚN DISPOSITIVO */

        if (esMovilNombre) {

            tamanoNombreComercialMovil =
                tamanoNombreComercial.value;

            ajusteNombreComercialXMovil =
                ajusteNombreComercialX;

            ajusteNombreComercialYMovil =
                ajusteNombreComercialY;

        } else {

            tamanoNombreComercialEscritorio =
                tamanoNombreComercial.value;

            ajusteNombreComercialXEscritorio =
                ajusteNombreComercialX;

            ajusteNombreComercialYEscritorio =
                ajusteNombreComercialY;
        }


        /* DATOS GENERALES */

        const datosNombreComercial = {

            fuente_nombre_comercial:
                fuenteNombreComercial.value,

            color_nombre_comercial:
                colorNombreComercial?.value || "#000000",

            mostrar_nombre_comercial:
                mostrarNombreComercial.checked
        };


        /* GUARDAR NOMBRE SEGÚN DISPOSITIVO */

        if (esMovilNombre) {

            datosNombreComercial.nombre_comercial_movil =
                nombreComercialMovil;

            datosNombreComercial.tamano_nombre_comercial_movil =
                tamanoNombreComercialMovil;

            datosNombreComercial.ajuste_nombre_comercial_x_movil =
                ajusteNombreComercialXMovil;

            datosNombreComercial.ajuste_nombre_comercial_y_movil =
                ajusteNombreComercialYMovil;

        } else {

            datosNombreComercial.nombre_comercial_escritorio =
                nombreComercialEscritorio;

            datosNombreComercial.tamano_nombre_comercial_escritorio =
                tamanoNombreComercialEscritorio;

            datosNombreComercial.ajuste_nombre_comercial_x_escritorio =
                ajusteNombreComercialXEscritorio;

            datosNombreComercial.ajuste_nombre_comercial_y_escritorio =
                ajusteNombreComercialYEscritorio;
        }


        /* POSICIÓN DEL BOTÓN ACEPTAR EN ESCRITORIO */

        if (window.innerWidth > 768) {

            datosNombreComercial.aceptar_nombre_comercial_top_escritorio =
                parseInt(
                    getComputedStyle(
                        aceptarNombreComercial
                    ).top,
                    10
                ) || 315;
        }


        /* GUARDAR EN SUPABASE */

        const { error } = await clienteSupabase
            .from("configuracion_inicio")
            .update(datosNombreComercial)
            .eq("cliente_id", clienteId);


        if (error) {

            console.error(
                "Error al guardar nombre comercial:",
                error
            );

            return;
        }


        if (configuracionGuardada) {

            Object.assign(
                configuracionGuardada,
                datosNombreComercial
            );
        }

        // Mantener el nombre general de la cuenta sincronizado con el encabezado.
        const { error: errorActualizarNombreCuenta } = await clienteSupabase
            .from("clientes")
            .update({ nombre_comercial: nombreComercial.value.trim() })
            .eq("id", clienteId);

        if (errorActualizarNombreCuenta) {
            console.error("No se pudo sincronizar el nombre comercial de la cuenta:", errorActualizarNombreCuenta);
        } else if (datosNegocioActual) {
            datosNegocioActual.nombre_comercial = nombreComercial.value.trim();
        }

        formularioNombreComercial.classList.remove(
            "formulario-abierto"
        );

        formularioCabecera.classList.add(
            "formulario-abierto"
        );
    }
);



/* ================================================= */
/*          ACEPTAR CONFIGURACIÓN DE INICIO           */
/* ================================================= */

aceptarInicio.addEventListener(
    "click",
    async function () {

        const archivo = archivoLogotipo.files[0];

        let logotipoUrl =
            configuracionGuardada?.logotipo_url || null;

        const urlLogotipoAnteriorInicio = logotipoUrl;
        let rutaLogotipoNuevaInicio = null;

        /* SUBIR LOGOTIPO SI SE SELECCIONÓ */

        if (archivo) {

            const nombreArchivo =
                `logotipo_${Date.now()}_${archivo.name}`;

            const rutaLogotipo =
                `negocios/${clienteId}/logotipo/${nombreArchivo}`;

            rutaLogotipoNuevaInicio = rutaLogotipo;

            const { error: errorSubida } = await clienteSupabase
                .storage
                .from("imagenes")
                .upload(
                    rutaLogotipo,
                    archivo,
                    {
                        upsert: false
                    }
                );

            if (errorSubida) {

                console.error(
                    "Error al subir logotipo:",
                    errorSubida
                );

                return;
            }

            const { data: urlLogotipo } = clienteSupabase
                .storage
                .from("imagenes")
                .getPublicUrl(
                    rutaLogotipo
                );

            logotipoUrl = urlLogotipo.publicUrl;

            let imagenFranja =
                document.getElementById("logotipo-franja");

            if (!imagenFranja) {

                imagenFranja =
                    document.createElement("img");

                imagenFranja.id = "logotipo-franja";

                franjaSuperior.appendChild(imagenFranja);
            }

            imagenFranja.src = logotipoUrl;
        }


        /* PREPARAR CONFIGURACIÓN */

        const configuracion = {
            cliente_id: clienteId,

            color_franjas_escritorio: esMovil
                ? (configuracionGuardada?.color_franjas_escritorio || "#ffffff")
                : colorFranjas.value,

            color_franjas_movil: esMovil
                ? colorFranjas.value
                : (configuracionGuardada?.color_franjas_movil || "#ffffff"),

            color_boton_menu_escritorio: esMovil
                ? (configuracionGuardada?.color_boton_menu_escritorio || "#159c96")
                : colorBotonMenu.value,

            color_boton_menu_movil: esMovil
                ? colorBotonMenu.value
                : (configuracionGuardada?.color_boton_menu_movil || "#159c96"),

            color_texto_menu_escritorio: esMovil
                ? (configuracionGuardada?.color_texto_menu_escritorio || "#f2f2f2")
                : colorTextoMenu.value,

            color_texto_menu_movil: esMovil
                ? colorTextoMenu.value
                : (configuracionGuardada?.color_texto_menu_movil || "#f2f2f2"),

            color_panel_menu_escritorio: esMovil
                ? (configuracionGuardada?.color_panel_menu_escritorio || "#D8E2EE")
                : colorPanelMenu.value,

            color_panel_menu_movil: esMovil
                ? colorPanelMenu.value
                : (configuracionGuardada?.color_panel_menu_movil || "#D8E2EE"),

            logotipo_url: logotipoUrl
        };


        /* GUARDAR EN SUPABASE */

        const { error } = await clienteSupabase
            .from("configuracion_inicio")
            .update(configuracion)
            .eq("cliente_id", clienteId);

        if (error) {

            console.error(
                "Error al guardar configuración:",
                error
            );

            if (rutaLogotipoNuevaInicio) {
                await clienteSupabase.storage.from("imagenes").remove([rutaLogotipoNuevaInicio]);
            }
            return;
        }

        const rutaLogotipoAnteriorInicio = obtenerRutaLogotipoPropio(urlLogotipoAnteriorInicio);
        if (rutaLogotipoNuevaInicio && rutaLogotipoAnteriorInicio && rutaLogotipoAnteriorInicio !== rutaLogotipoNuevaInicio) {
            const { error: errorEliminarInicio } = await clienteSupabase.storage
                .from("imagenes")
                .remove([rutaLogotipoAnteriorInicio]);
            if (errorEliminarInicio) {
                console.error("El nuevo logotipo quedó guardado, pero no se pudo borrar el anterior:", errorEliminarInicio);
            }
        }

        if (configuracionGuardada) {

            Object.assign(
                configuracionGuardada,
                configuracion
            );
        }


        /* APLICAR COLORES DEL DISPOSITIVO ACTUAL */

        aplicarColorFranjasEnEncabezados(colorFranjas.value);

        actualizarVariableCSS(
            "--color-boton-menu",
            colorBotonMenu.value
        );

        actualizarVariableCSS(
            "--color-texto-menu",
            colorTextoMenu.value
        );

        actualizarVariableCSS(
            "--color-panel-menu",
            colorPanelMenu.value
        );


        /* CERRAR CONFIGURACIÓN Y REGRESAR AL MENÚ */

        formularioInicio.classList.remove(
            "formulario-abierto"
        );

        panelMenu.classList.remove(
            "menu-abierto"
        );

    }
);



/* ================================================= */
/*                 BOTÓN DE BÚSQUEDA                  */
/* ================================================= */

if (botonBusqueda && buscador) {
    const campoBusqueda = document.getElementById("campo-busqueda");

    botonBusqueda.addEventListener("click", function () {
        buscador.classList.toggle("expandido");
        campoBusqueda?.focus();
    });

    if (campoBusqueda) {
        const ejecutarBusquedaCatalogo = function () {
            terminoBusquedaCatalogo = campoBusqueda.value.trim();
            clearTimeout(temporizadorBusquedaCatalogo);
            temporizadorBusquedaCatalogo = setTimeout(function () {
                cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);
            }, 300);
        };

        campoBusqueda.addEventListener("input", ejecutarBusquedaCatalogo);

        // Sugerencias visuales del catálogo administrativo: fotografía, nombre y precio.
        const listaSugerenciasAdmin = document.createElement("div");
        listaSugerenciasAdmin.className = "sugerencias-busqueda-admin";
        listaSugerenciasAdmin.setAttribute("role", "listbox");
        listaSugerenciasAdmin.hidden = true;
        buscador.appendChild(listaSugerenciasAdmin);

        let temporizadorSugerenciasAdmin = null;
        let secuenciaSugerenciasAdmin = 0;
        const formatoPrecioSugerenciaAdmin = new Intl.NumberFormat("es-MX", {
            style: "currency",
            currency: "MXN"
        });

        function ocultarSugerenciasAdmin() {
            listaSugerenciasAdmin.hidden = true;
            listaSugerenciasAdmin.innerHTML = "";
        }

        async function buscarSugerenciasAdmin(texto) {
            const actual = ++secuenciaSugerenciasAdmin;
            const palabras = String(texto || "").trim().toLocaleLowerCase("es")
                .replace(/[,%()\\]/g, " ")
                .split(/\s+/)
                .filter(Boolean);

            if (!palabras.length) {
                ocultarSugerenciasAdmin();
                return;
            }

            try {
                const primera = palabras[0].replace(/[\\]/g, "");
                const { data, error } = await clienteSupabase
                    .from("catalogo_codmar")
                    .select("id,nombre,presentacion,precio_codmar,imagen_url")
                    .eq("cliente_id", clienteId)
                    .eq("activo", true)
                    .or("nombre.ilike.%"+primera+"%,presentacion.ilike.%"+primera+"%")
                    .order("nombre", { ascending: true })
                    .limit(300);

                if (error) throw error;
                if (actual !== secuenciaSugerenciasAdmin ||
                    campoBusqueda.value.trim() !== String(texto || "").trim()) return;

                const coincidencias = (data || []).filter(producto => {
                    const normalizarSugerencia = valor => String(valor || "")
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                        .toLocaleLowerCase("es")
                        .replace(/[^a-z0-9]+/g, "");
                    const textoProducto = normalizarSugerencia(
                        String(producto.nombre || "") + " " + String(producto.presentacion || "")
                    );
                    return palabras.every(palabra =>
                        textoProducto.includes(normalizarSugerencia(palabra))
                    );
                }).slice(0, 8);

                listaSugerenciasAdmin.innerHTML = "";
                if (!coincidencias.length) {
                    ocultarSugerenciasAdmin();
                    return;
                }

                coincidencias.forEach(producto => {
                    const opcion = document.createElement("button");
                    opcion.type = "button";
                    opcion.className = "sugerencia-admin-producto";
                    opcion.setAttribute("role", "option");

                    const imagen = document.createElement("img");
                    imagen.className = "sugerencia-admin-imagen";
                    imagen.alt = "";
                    imagen.loading = "lazy";
                    if (producto.imagen_url) {
                        imagen.src = producto.imagen_url;
                        imagen.onerror = function () {
                            this.classList.add("sin-foto");
                            this.removeAttribute("src");
                        };
                    } else {
                        imagen.classList.add("sin-foto");
                    }

                    const datos = document.createElement("span");
                    datos.className = "sugerencia-admin-datos";
                    const nombre = document.createElement("strong");
                    nombre.textContent = producto.nombre || "Producto sin nombre";
                    const presentacion = document.createElement("small");
                    presentacion.textContent = producto.presentacion || "";
                    datos.append(nombre, presentacion);

                    const precio = document.createElement("b");
                    precio.className = "sugerencia-admin-precio";
                    precio.textContent = formatoPrecioSugerenciaAdmin.format(
                        Number(producto.precio_codmar) || 0
                    );

                    opcion.append(imagen, datos, precio);
                    opcion.addEventListener("click", function () {
                        campoBusqueda.value = producto.nombre || "";
                        terminoBusquedaCatalogo = campoBusqueda.value.trim();
                        clearTimeout(temporizadorBusquedaCatalogo);
                        clearTimeout(temporizadorSugerenciasAdmin);
                        ocultarSugerenciasAdmin();
                        cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);
                    });
                    listaSugerenciasAdmin.appendChild(opcion);
                });
                listaSugerenciasAdmin.hidden = false;
            } catch (error) {
                console.error("Error al buscar sugerencias en Administración:", error);
                if (actual === secuenciaSugerenciasAdmin) ocultarSugerenciasAdmin();
            }
        }

        campoBusqueda.addEventListener("input", function () {
            clearTimeout(temporizadorSugerenciasAdmin);
            const texto = campoBusqueda.value.trim();
            if (!texto) {
                ocultarSugerenciasAdmin();
                return;
            }
            temporizadorSugerenciasAdmin = setTimeout(
                () => buscarSugerenciasAdmin(texto), 180
            );
        });

        document.addEventListener("click", function (evento) {
            if (!buscador.contains(evento.target)) ocultarSugerenciasAdmin();
        });

        campoBusqueda.addEventListener("keydown", function (evento) {
            if (evento.key === "Enter") {
                evento.preventDefault();
                clearTimeout(temporizadorBusquedaCatalogo);
                terminoBusquedaCatalogo = campoBusqueda.value.trim();
                cargarMedicamentosCatalogo(0, false, terminoBusquedaCatalogo);
                campoBusqueda.blur();
            }

            if (evento.key === "Escape") {
                campoBusqueda.value = "";
                terminoBusquedaCatalogo = "";
                clearTimeout(temporizadorBusquedaCatalogo);
                cargarMedicamentosCatalogo(0, false, "");
                campoBusqueda.blur();
            }
        });
    }
}




/* ================================================= */
/*          FIN DEL BLOQUE PRINCIPAL                  */
/* ================================================= */

});

/* =========================================
   PERMITIR ARRASTRAR LAS VENTANAS CODMAR
========================================= */

function hacerVentanaMovible(ventana, encabezado) {

    if (!ventana || !encabezado) return;

    let moviendo = false;
    let posicionX = 0;
    let posicionY = 0;

    encabezado.style.cursor = "move";

    encabezado.addEventListener("mousedown", function(e) {

        if (e.target.closest("button, input, select, textarea")) return;

        moviendo = true;

        const rect = ventana.getBoundingClientRect();

        posicionX = e.clientX - rect.left;
        posicionY = e.clientY - rect.top;

       ventana.style.position = "fixed";
       ventana.style.left = rect.left + "px";
       ventana.style.top = rect.top + "px";
       ventana.style.margin = "0";
       ventana.style.transform = "none";

        e.preventDefault();
    });

    document.addEventListener("mousemove", function(e) {

        if (!moviendo) return;

        ventana.style.left = (e.clientX - posicionX) + "px";
        ventana.style.top = (e.clientY - posicionY) + "px";
    });

    document.addEventListener("mouseup", function() {
        moviendo = false;
    });
}

// =============================================
// HACER MOVIBLES LAS VENTANAS DE CONFIGURACIÓN
// =============================================

hacerVentanaMovible(
    document.getElementById("formulario-inicio"),
    document.querySelector("#formulario-inicio h2")
);

hacerVentanaMovible(
    document.getElementById("formulario-cabecera"),
    document.querySelector("#formulario-cabecera h2")
);

hacerVentanaMovible(
    document.getElementById("formulario-categorias"),
    document.querySelector("#formulario-categorias h2")
);

// La ventana de precios usa arrastre compatible con ratón y pantalla táctil.
configurarArrastreVentanaPrecios(
    document.getElementById("formulario-actualizar-precios"),
    document.querySelector("#formulario-actualizar-precios h2")
);

function configurarArrastreVentanaPrecios(ventana, encabezado) {
    if (!ventana || !encabezado) return;

    let arrastrando = false;
    let desplazamientoX = 0;
    let desplazamientoY = 0;

    encabezado.style.cursor = "move";
    encabezado.style.touchAction = "none";

    encabezado.addEventListener("pointerdown", function(evento) {
        if (evento.pointerType === "mouse" && evento.button !== 0) return;
        if (evento.target.closest("button, input, select, textarea, a")) return;

        const rect = ventana.getBoundingClientRect();
        desplazamientoX = evento.clientX - rect.left;
        desplazamientoY = evento.clientY - rect.top;

        ventana.style.position = "fixed";
        ventana.style.left = rect.left + "px";
        ventana.style.top = rect.top + "px";
        ventana.style.right = "auto";
        ventana.style.bottom = "auto";
        ventana.style.margin = "0";
        ventana.style.transform = "none";

        arrastrando = true;
        encabezado.setPointerCapture(evento.pointerId);
        evento.preventDefault();
    });

    encabezado.addEventListener("pointermove", function(evento) {
        if (!arrastrando) return;

        const maxX = Math.max(0, window.innerWidth - ventana.offsetWidth);
        const maxY = Math.max(0, window.innerHeight - ventana.offsetHeight);
        const nuevoX = Math.min(maxX, Math.max(0, evento.clientX - desplazamientoX));
        const nuevoY = Math.min(maxY, Math.max(0, evento.clientY - desplazamientoY));

        ventana.style.left = nuevoX + "px";
        ventana.style.top = nuevoY + "px";
    });

    function detenerArrastre() {
        arrastrando = false;
    }

    encabezado.addEventListener("pointerup", detenerArrastre);
    encabezado.addEventListener("pointercancel", detenerArrastre);
}

