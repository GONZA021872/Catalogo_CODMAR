(() => {
  "use strict";

  const SUPABASE_URL = "https://lkajqjiiqatleydroibw.supabase.co";
  const SUPABASE_KEY = "sb_publishable_tfOFSgp4Rq8Q6WKSWhstaA_VsdxHk9D";
  const TELEFONO_PEDIDOS = "5212282116197";
  // Evitar que el navegador reutilice respuestas antiguas al recargar la tienda.
  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    global: {
      fetch: (input, init = {}) => fetch(input, { ...init, cache: "no-store" })
    }
  });

  const porId = (id) => document.getElementById(id);
  const contenedor = porId("productos-tienda");
  const estado = porId("estado-tienda");
  const categoriasEl = porId("categorias-tienda");
  const buscador = porId("buscar-productos");
  const formatoPrecio = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
  const parametrosTienda = new URLSearchParams(window.location.search);
  const negocioSlugTienda = (parametrosTienda.get("negocio") || "co-d-mar-1").trim();

  let categoriaActiva = "";
  let termino = "";
  let cargando = false;
  let secuenciaCargaProductos = 0;
  let catalogoCompletoTienda = null;
  let temporizadorBusqueda = null;
  let carrito = [];
  let pedidoEfectivoRegistrado = false;
  let pedidoEfectivoEnCurso = false;
  let telefonoPedidosTienda = "";
  let nombreTiendaActiva = "CODMAR";

    function limpiarPresentacionDuplicada(nombre, presentacion) {
      const normalizarTokens = valor => String(valor || "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLocaleLowerCase("es")
          .replace(/c\s*\/\s*(\d+)/g, " caja con $1 ")
          .replace(/(\d+)\s*(miligramos?|miligramas?|mg)\b/g, "$1 mg")
          .replace(/(\d+)\s*(microgramos?|mcg)\b/g, "$1 mcg")
          .replace(/(\d+)\s*(gramos?|g)\b/g, "$1 g")
          .replace(/(\d+)\s*(mililitros?|ml)\b/g, "$1 ml")
          .replace(/miligramos?|miligramas?/g, "mg")
          .replace(/microgramos?/g, "mcg")
          .replace(/gramos?/g, "g")
          .replace(/mililitros?/g, "ml")
          .replace(/tabletas?/g, "tableta")
          .replace(/capsulas?/g, "capsula")
          .replace(/cajas?/g, "caja")
          .replace(/(\d+)\s*amp\b/g, "$1 amp")
          .replace(/ampollas?/g, "amp")
          .replace(/ampulas?/g, "ampula")
          .replace(/tabs?|tbs?/g, "tableta")
          .replace(/frascos?/g, "frasco")
          .replace(/[^a-z0-9]+/g, " ")
          .trim()
          .split(/\s+/)
          .filter(Boolean);
  
      const originales = String(presentacion || "").trim().split(/\s+/).filter(Boolean);
      if (!originales.length) return "";
  
      const tokens = originales.map(original => ({
          original,
          clave: normalizarTokens(original).join(" ")
      }));
      const nombreTokens = normalizarTokens(nombre).join(" ").split(/\s+/).filter(Boolean);
  
      // Convierte cada palabra original en tokens comparables (por ejemplo, 1mg = 1 mg).
      const expandir = lista => lista.flatMap(item => item.clave ? item.clave.split(/\s+/) : []);
      let trabajo = tokens.map(t => ({ original: t.original, clave: t.clave ? t.clave.split(/\s+/).join(" ") : "" }));
  
      // Elimina de la presentación las secuencias completas que ya están en el nombre,
      // incluyendo equivalencias como "C/28" y "caja con 28", o "1MG" y "1 mg".
      for (let i = 0; i < trabajo.length;) {
          let mejor = 0;
          for (let j = i + 1; j <= trabajo.length; j++) {
              const candidato = expandir(trabajo.slice(i, j));
              if (!candidato.length) continue;
              const frase = " " + candidato.join(" ") + " ";
              if ((" " + nombreTokens.join(" ") + " ").includes(frase)) mejor = j - i;
          }
          if (mejor > 0) trabajo.splice(i, mejor);
          else i++;
      }
  
      // Quita secuencias repetidas dentro de la presentación, conservando la primera.
      for (let i = 0; i < trabajo.length; i++) {
          for (let j = trabajo.length - 1; j > i; j--) {
              let largo = 0;
              while (i + largo < j && j + largo < trabajo.length) {
                  const a = expandir(trabajo.slice(i, i + largo + 1)).join(" ");
                  const b = expandir(trabajo.slice(j, j + largo + 1)).join(" ");
                  if (!a || a !== b) break;
                  largo++;
              }
              if (largo >= 2) trabajo.splice(j, largo);
          }
      }
  
      return trabajo.map(t => t.original).join(" ")
          .replace(/^[,;:.\s]*(?:de|del|con|y|en|por|para)\b\s*/i, "")
          .replace(/\s+(?:de|del|con|y|en|por|para)[,;:.\s]*$/i, "")
          .replace(/\s+([,;.])/g, "$1")
          .replace(/\s{2,}/g, " ")
          .trim();
  }

})();
