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
    const canon = valor => String(valor || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es")
      .replace(/miligramos?|miligramas?/g, "mg")
      .replace(/microgramos?/g, "mcg")
      .replace(/gramos?/g, "g")
      .replace(/mililitros?/g, "ml")
      .replace(/tabletas?/g, "tableta")
      .replace(/capsulas?/g, "capsula")
      .replace(/cajas?/g, "caja")
      .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
    const originales = String(presentacion || "").trim().split(/\s+/).filter(Boolean);
    const baseNombre = canon(nombre).split(" ").filter(Boolean);
    let tokens = originales.map(palabra => ({ original: palabra, clave: canon(palabra) }));
    const clavesNombre = " " + baseNombre.join(" ") + " ";
    // Quita de la presentación las frases de dos o más palabras que ya aparecen en el nombre.
    for (let largo = Math.min(7, tokens.length); largo >= 2; largo--) {
      for (let i = 0; i <= tokens.length - largo;) {
        const frase = tokens.slice(i, i + largo).map(t => t.clave).join(" ");
        if (frase && clavesNombre.includes(" " + frase + " ")) tokens.splice(i, largo);
        else i++;
      }
    }
    // Elimina frases repetidas dentro de la propia presentación.
    for (let largo = Math.min(7, Math.floor(tokens.length / 2)); largo >= 2; largo--) {
      for (let i = 0; i <= tokens.length - largo;) {
        const frase = tokens.slice(i, i + largo).map(t => t.clave).join(" ");
        let repetida = -1;
        for (let j = i + largo; j <= tokens.length - largo; j++) {
          if (tokens.slice(j, j + largo).map(t => t.clave).join(" ") === frase) { repetida = j; break; }
        }
        if (repetida >= 0) tokens.splice(repetida, largo);
        else i++;
      }
    }
    let resultado = tokens.map(t => t.original).join(" ").replace(/^[,;:.\s]*(?:de|del|con|y|en|por|para)\\b\s*/i, "").replace(/\s+(?:de|del|con|y|en|por|para)[,;:.\s]*$/i, "").replace(/\s+([,;.])/g, "$1").trim();
    return resultado;
  }

  function textoSeguro(valor) {
    return String(valor ?? "").trim();
  }

  function crearTarjeta(producto, indice = 0) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "producto-tienda";

    const zonaImagen = document.createElement("div");
    zonaImagen.className = "imagen-producto";
    if (producto.imagen_url) {
      const imagen = document.createElement("img");
      imagen.src = producto.imagen_url;
      imagen.alt = textoSeguro(producto.nombre) || "Producto CODMAR";
      imagen.loading = indice < 12 ? "eager" : "lazy";
      imagen.decoding = "async";
      imagen.onerror = () => {
        imagen.remove();
        zonaImagen.classList.add("sin-imagen");
        zonaImagen.textContent = "Imagen no disponible";
      };
      zonaImagen.appendChild(imagen);
    } else {
      zonaImagen.classList.add("sin-imagen");
      zonaImagen.textContent = "Imagen no disponible";
    }

    const datos = document.createElement("div");
    datos.className = "datos-producto";
    const nombre = document.createElement("h2");
    nombre.textContent = textoSeguro(producto.nombre) || "Producto sin nombre";
    datos.appendChild(nombre);

    const presentacionLimpia = limpiarPresentacionDuplicada(producto.nombre, producto.presentacion);
    if (presentacionLimpia) {
      const presentacion = document.createElement("p");
      presentacion.className = "presentacion-producto";
      presentacion.textContent = presentacionLimpia;
      datos.appendChild(presentacion);
    }

    const precioReferencia = document.createElement("p");
    precioReferencia.className = "precio-referencia";
    precioReferencia.textContent =
      formatoPrecio.format(Number(producto.precio_publico) || 0);
    if (producto.tachar_precio_publico === true) {
      precioReferencia.classList.add("precio-tachado");
    }
    datos.appendChild(precioReferencia);

    const precio = document.createElement("p");
    precio.className = "precio-producto";
    precio.textContent = "Precio: " +
      formatoPrecio.format(Number(producto.precio) || 0);
    datos.appendChild(precio);

    const agregar = document.createElement("button");
    agregar.type = "button";
    agregar.className = "boton-agregar";
    agregar.textContent = "Agregar al carrito";
    agregar.addEventListener("click", () => abrirSelectorProducto(producto));
    datos.appendChild(agregar);

    tarjeta.append(zonaImagen, datos);
    return tarjeta;
  }

  function mostrarEstado(mensaje, tipo = "") {
    estado.textContent = mensaje;
    estado.className = "estado-tienda" + (tipo ? " " + tipo : "");
  }

  async function cargarCategorias() {
    // Leer configuración y aplicar la identidad de la tienda.
    const respuestaConfig = await supabase
      .from("configuracion_tienda_codmar_publica")
      .select("*")
      .eq("negocio_slug", negocioSlugTienda)
      .maybeSingle();

    if (respuestaConfig.error) {
      console.error("No se pudo cargar la identidad de la tienda:", respuestaConfig.error);
    } else if (respuestaConfig.data) {
      aplicarIdentidad(respuestaConfig.data);
    } else {
      console.error("La vista pública no devolvió la configuración de la tienda.");
    }

    const categoriasUnicas = new Map();
    const agregarCategoria = valor => {
      const categoria = textoSeguro(valor);
      if (!categoria) return;
      const clave = categoria.toLocaleLowerCase("es");
      if (clave === "todos") return;
      if (!categoriasUnicas.has(clave)) categoriasUnicas.set(clave, categoria);
    };

    const categoriasConfiguradas = respuestaConfig.data?.categorias;
    if (Array.isArray(categoriasConfiguradas)) {
      categoriasConfiguradas.forEach(agregarCategoria);
    }

    // Compatibilidad con tiendas que aún no tienen categorías configuradas.
    if (!categoriasUnicas.size) {
      const respuestaProductos = await supabase
        .from("catalogo_codmar_publico")
        .select("categoria")
        .eq("negocio_slug", negocioSlugTienda)
        .order("categoria");

      if (respuestaProductos.error) throw respuestaProductos.error;
      (respuestaProductos.data || []).forEach(item => agregarCategoria(item.categoria));
    }

    const categorias = [...categoriasUnicas.values()];

    categoriasEl.innerHTML = "";

    // La tienda abre directamente en Medicamentos. No se agrega una categoría
    // "Todos": cada sección conserva su filtro propio.
    categoriaActiva = categorias.find(categoria =>
      normalizarCategoriaTienda(categoria) === "medicamentos"
    ) || "Medicamentos";

    categorias.forEach(categoria => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "categoria";
      boton.dataset.categoria = categoria;
      boton.textContent = categoria;
      boton.classList.toggle("activa", categoria.toLocaleLowerCase("es") === categoriaActiva.toLocaleLowerCase("es"));
      boton.addEventListener("click", () => seleccionarCategoria(categoria));
      categoriasEl.appendChild(boton);
    });
  }

  let configuracionTiendaActiva = null;

  function valorNumerico(config, campoMovil, campoEscritorio, campoGeneral, defecto = 0, movil = false) {
    const valor = movil
      ? (config[campoMovil] ?? config[campoGeneral] ?? defecto)
      : (config[campoEscritorio] ?? config[campoGeneral] ?? defecto);
    const numero = Number.parseFloat(valor);
    return Number.isFinite(numero) ? numero : defecto;
  }

  function aplicarIdentidad(config) {
    if (!config) return;
    configuracionTiendaActiva = config;
    telefonoPedidosTienda = String(config.telefono_pedidos || "").replace(/\D/g, "");
    nombreTiendaActiva = textoSeguro(config.nombre_comercial) || "CODMAR";

    // Administración trabaja con un ajuste distinto para computadora y celular.
    const movil = window.matchMedia("(max-width: 768px)").matches;
    const raiz = document.documentElement.style;
    const encabezado = porId("encabezado-tienda");
    const nombreEl = porId("nombre-tienda");
    const logo = porId("logo-tienda");
    const buscadorEl = porId("busqueda-tienda");
    const carritoEl = porId("abrir-carrito");
    const iconoBolsa = porId("icono-bolsita-tienda");
    const iconoCarrito = porId("icono-carrito-tienda");

    const nombre = (movil
      ? config.nombre_comercial_movil
      : config.nombre_comercial_escritorio) || config.nombre_comercial || "CODMAR";
    nombreEl.textContent = textoSeguro(nombre) || "CODMAR";
    document.title = (textoSeguro(nombre) || "CODMAR") + " | Tienda";
    const pieTienda = document.querySelector(".pie-tienda");
    if (pieTienda) pieTienda.textContent = (textoSeguro(nombre) || "CODMAR") + " · Catálogo en línea";
    nombreEl.hidden = config.mostrar_nombre_comercial === false;

    const fuente = textoSeguro(config.fuente_nombre_comercial) || "Arial";
    const tamanoNombre = (movil
      ? config.tamano_nombre_comercial_movil
      : config.tamano_nombre_comercial_escritorio) || config.tamano_nombre_comercial || "20px";
    raiz.setProperty("--fuente-nombre-comercial", fuente);
    const colorNombre = /^#[0-9a-f]{6}$/i.test(String(config.color_nombre_comercial || ""))
      ? config.color_nombre_comercial : "#000000";
    raiz.setProperty("--color-nombre-comercial", colorNombre);
    raiz.setProperty("--tamano-nombre-comercial", /^\d+(\.\d+)?(px|rem|em|%)$/i.test(String(tamanoNombre)) ? tamanoNombre : "20px");
    raiz.setProperty("--ajuste-x", valorNumerico(config, "ajuste_nombre_comercial_x_movil", "ajuste_nombre_comercial_x_escritorio", "ajuste_nombre_comercial_x", 0, movil) + "px");
    raiz.setProperty("--ajuste-y", valorNumerico(config, "ajuste_nombre_comercial_y_movil", "ajuste_nombre_comercial_y_escritorio", "ajuste_nombre_comercial_y", 0, movil) + "px");

    const logoUrl = (movil
      ? (config.logotipo_url_movil || config.logotipo_url_escritorio)
      : (config.logotipo_url_escritorio || config.logotipo_url_movil)) || config.logotipo_url || "";
    const posicionLogo = movil
      ? (config.posicion_logotipo_movil || config.posicion_logotipo)
      : (config.posicion_logotipo_escritorio || config.posicion_logotipo);
    logo.dataset.posicion = ["izquierda", "centro", "derecha"].includes(posicionLogo)
      ? posicionLogo : "centro";
    const mostrarLogo = config.mostrar_logotipo !== false && Boolean(logoUrl);
    if (mostrarLogo) {
      if (logo.src !== logoUrl) logo.src = logoUrl;
      logo.hidden = false;
      logo.onerror = () => { logo.hidden = true; };
    } else {
      logo.hidden = true;
    }
    raiz.setProperty("--ajuste-logotipo-x", valorNumerico(
      config, "ajuste_logotipo_x_movil", "ajuste_logotipo_x", "ajuste_logotipo_x", 0, movil
    ) + "px");
    raiz.setProperty("--ajuste-logotipo-y", valorNumerico(
      config, "ajuste_logotipo_y_movil", "ajuste_logotipo_y_escritorio", null, 0, movil
    ) + "px");

    // La franja de Tienda usa exactamente el color guardado por Administración.
    // Tienda usa el mismo color específico que Administración para cada dispositivo.
    // No recurrir a color_franjas general: conserva un azul marino antiguo.
    const colorConfigurado = movil
      ? config.color_franjas_movil
      : config.color_franjas_escritorio;
    const color = /^#[0-9a-f]{6}$/i.test(String(colorConfigurado || "").trim())
      ? String(colorConfigurado).trim()
      : "#ffffff";
    raiz.setProperty("--color-marca", color);
    raiz.setProperty("--color-franjas", color);
    if (encabezado) {
      encabezado.style.setProperty("background-color", color, "important");
    }
    // La barra del navegador permanece blanca, como en Administración.

    buscadorEl.hidden = config.mostrar_buscador === false;
    buscadorEl.style.display = config.mostrar_buscador === false ? "none" : "flex";
    const anchoBuscador = valorNumerico(config, "ancho_buscador_movil", "ancho_buscador_escritorio", "ancho_buscador", 150, movil);
    const altoBuscador = valorNumerico(config, "alto_buscador_movil", "alto_buscador_escritorio", "alto_buscador", 25, movil);
    raiz.setProperty("--buscador-ancho", Math.max(100, anchoBuscador) + "px");
    raiz.setProperty("--buscador-alto", Math.max(20, altoBuscador) + "px");
    raiz.setProperty("--ajuste-buscador-x", valorNumerico(config, "ajuste_buscador_x_movil", "ajuste_buscador_x_escritorio", "ajuste_buscador_x", 0, movil) + "px");
    raiz.setProperty("--ajuste-buscador-y", valorNumerico(config, "ajuste_buscador_y_movil", "ajuste_buscador_y_escritorio", "ajuste_buscador_y", 0, movil) + "px");

    carritoEl.hidden = config.mostrar_carrito === false;
    carritoEl.style.display = config.mostrar_carrito === false ? "none" : "flex";
    const tipoCarrito = (movil
      ? (config.tipo_carrito_movil || config.tipo_carrito)
      : (config.tipo_carrito_escritorio || config.tipo_carrito)) || "bolsita";
    iconoBolsa.hidden = tipoCarrito !== "bolsita";
    iconoCarrito.hidden = tipoCarrito !== "carrito";
    carritoEl.setAttribute("aria-label", tipoCarrito === "carrito" ? "Abrir carrito de compras" : "Abrir bolsa de compras");
    raiz.setProperty("--ajuste-carrito-x", valorNumerico(config, "ajuste_carrito_x_movil", "ajuste_carrito_x_escritorio", "ajuste_carrito_x", 0, movil) + "px");
    raiz.setProperty("--ajuste-carrito-y", valorNumerico(config, "ajuste_carrito_y_movil", "ajuste_carrito_y_escritorio", "ajuste_carrito_y", 0, movil) + "px");

    // Se conserva background-color con prioridad !important, aplicado arriba.
  }

  window.addEventListener("resize", () => {
    if (configuracionTiendaActiva) aplicarIdentidad(configuracionTiendaActiva);
  });

  function seleccionarCategoria(categoria) {
    categoriaActiva = textoSeguro(categoria);
    categoriasEl.querySelectorAll(".categoria").forEach(boton => {
      boton.classList.toggle("activa", normalizarCategoriaTienda(boton.dataset.categoria) === normalizarCategoriaTienda(categoriaActiva));
    });
    reiniciarCatalogo();
  }

  function normalizarCategoriaTienda(valor) {
    return textoSeguro(valor)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase("es");
  }

  function reiniciarCatalogo() {
    // Cambiar de categoría solo vuelve a dibujar la lista filtrada.
    // El catálogo completo se consulta una sola vez y queda en memoria.
    secuenciaCargaProductos += 1;
    cargando = false;
    contenedor.querySelectorAll(".producto-tienda").forEach(tarjeta => tarjeta.remove());
    mostrarEstado("");
    cargarProductos();
  }

  async function cargarProductos() {
    if (cargando) return;
    cargando = true;
    const secuenciaActual = secuenciaCargaProductos;
    const categoriaConsultada = categoriaActiva;
    const terminoConsultado = termino;
    mostrarEstado("Cargando productos…");

    try {
      if (!Array.isArray(catalogoCompletoTienda)) {
        const { data, error } = await supabase
          .from("catalogo_codmar_publico")
          .select("id,nombre,presentacion,categoria,precio_publico,tachar_precio_publico,precio,imagen_url,caducidad,existencia")
          .eq("negocio_slug", negocioSlugTienda)
          .order("nombre", { ascending: true });

        if (error) throw error;
        if (secuenciaActual !== secuenciaCargaProductos) return;
        catalogoCompletoTienda = Array.isArray(data) ? data : [];
      }

      if (secuenciaActual !== secuenciaCargaProductos) return;

      const categoriaNormalizada = normalizarCategoriaTienda(categoriaConsultada);
      const palabrasBusqueda = terminoConsultado
        .replace(/[,%()*._]/g, " ")
        .split(/\s+/)
        .map(palabra => palabra.trim().toLocaleLowerCase("es"))
        .filter(Boolean);

      const productos = catalogoCompletoTienda.filter(producto => {
        const coincideCategoria = !categoriaNormalizada ||
          normalizarCategoriaTienda(producto.categoria) === categoriaNormalizada;
        if (!coincideCategoria) return false;
        if (!palabrasBusqueda.length) return true;
        const textoProducto = (textoSeguro(producto.nombre) + " " +
          textoSeguro(producto.presentacion)).toLocaleLowerCase("es");
        return palabrasBusqueda.every(palabra => textoProducto.includes(palabra));
      });

      // Reconstruir la cuadrícula de una sola vez evita conservar nodos
      // antiguos o estados de presentación que oculten las tarjetas.
      const tarjetas = document.createDocumentFragment();
      productos.forEach((producto, indice) => {
        tarjetas.appendChild(crearTarjeta(producto, indice));
      });
      contenedor.replaceChildren(tarjetas);

      // Reforzar la zona visible y desplazable del catálogo. Las categorías
      // permanecen arriba y únicamente esta cuadrícula contiene los productos.
      contenedor.style.display = "grid";
      contenedor.style.visibility = "visible";
      contenedor.style.opacity = "1";
      contenedor.style.position = "relative";
      contenedor.style.flex = "1 1 auto";
      contenedor.style.minHeight = "0";
      contenedor.style.width = "100%";
      contenedor.style.overflowX = "hidden";
      contenedor.style.overflowY = "auto";
      contenedor.style.gridAutoFlow = "row";
      contenedor.style.alignContent = "start";
      contenedor.style.gridTemplateColumns = window.matchMedia("(max-width: 768px)").matches
        ? "repeat(2, minmax(0, 1fr))"
        : "repeat(auto-fill, minmax(205px, 1fr))";

      if (!productos.length) {
        mostrarEstado("No encontramos productos con esos criterios.", "vacio");
      } else {
        mostrarEstado("");
      }
      // El catálogo se carga completo; no hay paginación ni aviso de final.
    } catch (error) {
      console.error("Error al cargar tienda CODMAR:", error);
      mostrarEstado("No se pudo cargar el catálogo. Actualiza la página para intentarlo de nuevo.", "error");
    } finally {
      if (secuenciaActual === secuenciaCargaProductos) cargando = false;
    }
  }

  let productoSeleccionado = null;
  let cantidadSeleccionada = 1;

  function abrirSelectorProducto(producto) {
    productoSeleccionado = producto;
    cantidadSeleccionada = 1;
    const urlImagen = textoSeguro(producto.imagen_url);
    const imagen = porId("imagen-selector-producto");
    imagen.removeAttribute("src");
    if (urlImagen) imagen.src = urlImagen;
    imagen.alt = textoSeguro(producto.nombre) || "Producto CODMAR";
    porId("titulo-selector-producto").textContent = textoSeguro(producto.nombre) || "Producto sin nombre";
    porId("presentacion-selector-producto").textContent = textoSeguro(producto.presentacion);
    porId("precio-selector-producto").textContent = formatoPrecio.format(Number(producto.precio) || 0);
    porId("caducidad-selector-producto").textContent = textoSeguro(producto.caducidad) || "No registrada";
    const existencia = producto.existencia;
    porId("existencia-selector-producto").textContent = existencia === null || existencia === undefined || existencia === ""
      ? "No registrada"
      : `${existencia} ${Number(existencia) === 1 ? "pieza" : "piezas"}`;
    actualizarSelectorProducto();
    porId("fondo-selector-producto").hidden = false;
    document.body.classList.add("selector-producto-abierto");
  }

  function actualizarSelectorProducto() {
    const precio = Number(productoSeleccionado && productoSeleccionado.precio) || 0;
    porId("cantidad-selector-producto").textContent = String(cantidadSeleccionada);
    porId("importe-selector-producto").textContent = formatoPrecio.format(precio * cantidadSeleccionada);
  }

  function cerrarSelectorProducto() {
    porId("fondo-selector-producto").hidden = true;
    document.body.classList.remove("selector-producto-abierto");
    productoSeleccionado = null;
  }

  function agregarAlCarrito(producto, cantidadAgregar) {
    const existente = carrito.find(item => item.id === producto.id);
    if (existente) existente.cantidad += cantidadAgregar;
    else carrito.push({
      id: producto.id,
      nombre: textoSeguro(producto.nombre),
      presentacion: textoSeguro(producto.presentacion),
      imagen_url: textoSeguro(producto.imagen_url),
      precio: Number(producto.precio) || 0,
      cantidad: cantidadAgregar
    });
    actualizarCarrito();
    porId("abrir-carrito").classList.add("carrito-actualizado");
    window.setTimeout(() => porId("abrir-carrito").classList.remove("carrito-actualizado"), 450);
  }

  porId("menos-selector-producto").addEventListener("click", () => {
    cantidadSeleccionada = Math.max(1, cantidadSeleccionada - 1);
    actualizarSelectorProducto();
  });
  porId("mas-selector-producto").addEventListener("click", () => {
    cantidadSeleccionada += 1;
    actualizarSelectorProducto();
  });
  porId("cerrar-selector-producto").addEventListener("click", cerrarSelectorProducto);
  porId("fondo-selector-producto").addEventListener("click", evento => {
    if (evento.target === porId("fondo-selector-producto")) cerrarSelectorProducto();
  });
  porId("confirmar-agregar-producto").addEventListener("click", () => {
    if (!productoSeleccionado) return;
    agregarAlCarrito(productoSeleccionado, cantidadSeleccionada);
    cerrarSelectorProducto();
  });

  function actualizarCarrito() {
    const items = porId("items-carrito");
    items.innerHTML = "";
    let total = 0;
    let piezas = 0;

    const encabezados = document.createElement("div");
    encabezados.className = "encabezados-nota-tienda";
    encabezados.innerHTML = "<span>CANTIDAD</span><span>PRODUCTO</span><span>PRECIO</span><span>IMPORTE</span>";
    items.appendChild(encabezados);

    carrito.forEach(item => {
      const importe = item.precio * item.cantidad;
      const fila = document.createElement("div");
      fila.className = "fila-nota-tienda";

      const cantidadColumna = document.createElement("div");
      cantidadColumna.className = "cantidad-nota-tienda";
      const cantidad = document.createElement("b");
      cantidad.textContent = String(item.cantidad);
      cantidadColumna.append(cantidad);

      const productoColumna = document.createElement("div");
      productoColumna.className = "producto-nota-tienda";
      if (item.imagen_url) {
        const miniatura = document.createElement("img");
        miniatura.className = "miniatura-nota-tienda";
        miniatura.src = item.imagen_url;
        miniatura.alt = "";
        miniatura.loading = "lazy";
        miniatura.onerror = () => miniatura.remove();
        productoColumna.appendChild(miniatura);
      }
      const datosProducto = document.createElement("span");
      datosProducto.className = "datos-nota-tienda";
      const nombreProducto = document.createElement("strong");
      nombreProducto.textContent = item.nombre;
      const presentacionProducto = document.createElement("small");
      presentacionProducto.textContent = item.presentacion || "";
      datosProducto.append(nombreProducto, presentacionProducto);
      productoColumna.appendChild(datosProducto);

      const precioColumna = document.createElement("span");
      precioColumna.textContent = formatoPrecio.format(item.precio);

      const importeColumna = document.createElement("span");
      importeColumna.textContent = formatoPrecio.format(importe);

      fila.append(cantidadColumna, productoColumna, precioColumna, importeColumna);
      items.appendChild(fila);
      total += importe;
      piezas += item.cantidad;
    });

    if (!carrito.length) {
      const vacio = document.createElement("p");
      vacio.className = "carrito-vacio";
      vacio.textContent = "Tu carrito está vacío.";
      items.appendChild(vacio);
    }
    porId("total-carrito").textContent = formatoPrecio.format(total);
    porId("contador-carrito").textContent = String(piezas);
    porId("enviar-pedido").disabled = !carrito.length || compraPagada;
    const botonTarjeta = porId("pagar-con-tarjeta");
    if (botonTarjeta) botonTarjeta.disabled = !carrito.length || compraPagada;
    const botonEfectivo = porId("mostrar-pedido-efectivo");
    if (botonEfectivo) botonEfectivo.disabled = !carrito.length || compraPagada || pedidoEfectivoRegistrado;
  }

  let mercadoPago = null;
  let controladorBrickTarjeta = null;
  let intentoPagoEnCurso = false;
  let compraPagada = false;
  const MERCADO_PAGO_PUBLIC_KEY = "APP_USR-31fa38e3-5f1d-40c4-906e-668e648f3a9b";

  function mostrarEstadoPago(mensaje, tipo = "") {
    const elemento = porId("estado-pago-tarjeta");
    elemento.textContent = mensaje;
    elemento.className = tipo;
  }

  async function desmontarBrickTarjeta() {
    if (controladorBrickTarjeta) {
      try { await controladorBrickTarjeta.unmount(); } catch (error) {
        console.warn("No se pudo desmontar el formulario de tarjeta:", error);
      }
      controladorBrickTarjeta = null;
    }
    porId("cardPaymentBrick_container").innerHTML = "";
  }

  async function abrirPagoTarjeta() {
    if (!carrito.length || intentoPagoEnCurso || compraPagada) return;
    const zona = porId("zona-pago-tarjeta");
    if (window.matchMedia("(max-width: 760px)").matches) {
      porId("fondo-carrito").classList.add("pago-movil-activo");
      // Agregar un paso al historial para que la flecha Atrás vuelva a Mi compra.
      if (!history.state || history.state.codmarPago !== true) {
        history.pushState({ ...(history.state || {}), codmarPago: true }, "", window.location.href);
      }
    }
    zona.hidden = false;
    porId("introduccion-pago-tienda").hidden = true;
    porId("cardPaymentBrick_container").hidden = false;
    porId("pagar-con-tarjeta").disabled = true;
    mostrarEstadoPago("Preparando formulario seguro…");

    try {
      if (!window.MercadoPago) throw new Error("No se pudo cargar el formulario de Mercado Pago. Actualiza la página.");
      if (!mercadoPago) {
        mercadoPago = new window.MercadoPago(MERCADO_PAGO_PUBLIC_KEY, { locale: "es-MX" });
      }
      await desmontarBrickTarjeta();

      const total = carrito.reduce((suma, item) => suma + (Number(item.precio) || 0) * item.cantidad, 0);
      const bricksBuilder = mercadoPago.bricks();
      controladorBrickTarjeta = await bricksBuilder.create(
        "cardPayment",
        "cardPaymentBrick_container",
        {
          initialization: { amount: Number(total.toFixed(2)) },
          customization: {
            paymentMethods: {
              minInstallments: 1,
              maxInstallments: 1
            },
            visual: {
              texts: {
                installmentsSectionTitle: "Forma de pago",
                selectInstallments: "Pago en una sola exhibición"
              }
            }
          },
          callbacks: {
            onReady: () => mostrarEstadoPago("Ingresa los datos de tu tarjeta para continuar."),
            onSubmit: (formData, additionalData) => new Promise(async (resolve, reject) => {
              if (intentoPagoEnCurso) return reject(new Error("Ya estamos procesando este intento."));
              intentoPagoEnCurso = true;
              mostrarEstadoPago("Procesando tu pago de forma segura…");
              try {
                const paymentType = String(additionalData?.paymentTypeId || "");
                if (!["credit_card", "debit_card"].includes(paymentType)) {
                  throw new Error("No pudimos identificar el tipo de tarjeta. Verifica los datos e inténtalo nuevamente.");
                }
                const intentoId = crypto.randomUUID();
                const solicitud = {
                  action: "create_order",
                  environment: "production",
                  attempt_id: intentoId,
                  negocio_slug: negocioSlugTienda,
                  items: carrito.map(item => ({ id: item.id, quantity: item.cantidad })),
                  card_token: formData.token,
                  payment_method_id: formData.payment_method_id,
                  payment_type: paymentType,
                  installments: Number(formData.installments || 1),
                  payer: {
                    email: formData.payer?.email || "",
                    identification: formData.payer?.identification || null
                  }
                };
                const { data, error } = await supabase.functions.invoke("codmar-mercadopago", {
                  body: solicitud
                });
                if (error) {
                  let detalle = "";
                  try {
                    const respuestaError = error.context?.clone
                      ? await error.context.clone().json()
                      : null;
                    detalle = respuestaError?.error || respuestaError?.message || "";
                  } catch (_) {
                    // La respuesta puede no contener JSON legible.
                  }
                  console.error("Respuesta de Supabase al crear la orden:", error, detalle);
                  throw new Error(detalle || "Supabase rechazó la solicitud (" +
                    (error.context?.status || "sin código HTTP") + "). Revisa los datos e inténtalo nuevamente.");
                }
                if (!data || data.error) throw new Error(data?.error || "No se pudo iniciar el pago.");

                let resultadoPago = data;
                let estadoPago = String(resultadoPago.status || "").toLowerCase();
                let detallePago = String(resultadoPago.status_detail || "").toLowerCase();

                // Consultar brevemente si Mercado Pago todavía está actualizando la orden.
                for (let intento = 0; intento < 3 && !(
                  estadoPago === "processed" && detallePago === "accredited"
                ) && !["rejected", "failed", "cancelled"].includes(estadoPago); intento++) {
                  await new Promise(resolve => window.setTimeout(resolve, 1800));
                  const { data: actualizado, error: errorEstado } = await supabase.functions.invoke(
                    "codmar-mercadopago",
                    { body: { action: "status", environment: "production", order_id: resultadoPago.order_id } }
                  );
                  if (!errorEstado && actualizado && !actualizado.error) {
                    resultadoPago = { ...resultadoPago, ...actualizado };
                    estadoPago = String(resultadoPago.status || "").toLowerCase();
                    detallePago = String(resultadoPago.status_detail || "").toLowerCase();
                  }
                }

                if (estadoPago === "processed" && detallePago === "accredited") {
                  // Conservar el carrito como comprobante visual de la compra aprobada.
                  compraPagada = true;
                  const indicacionTarjeta = porId("indicacion-datos-tarjeta");
                  if (indicacionTarjeta) indicacionTarjeta.hidden = true;
                  mostrarEstadoPago("¡Pago aprobado! Tu compra quedó registrada. Número de orden: " + resultadoPago.order_id, "exito");
                  actualizarCarrito();
                  porId("cardPaymentBrick_container").hidden = true;
                } else if (estadoPago === "rejected" || estadoPago === "failed") {
                  throw new Error("Mercado Pago no aprobó la operación. Puedes revisar los datos e intentar nuevamente.");
                } else {
                  mostrarEstadoPago("Tu pago está " + (estadoPago || "en revisión") +
                    ". Conserva este número de orden: " + data.order_id +
                    ". Confirmaremos el resultado cuando Mercado Pago actualice el estado.");
                }
                resolve();
              } catch (error) {
                console.error("Error al procesar pago CODMAR:", error);
                mostrarEstadoPago(error.message || "No se pudo procesar el pago. Inténtalo nuevamente.", "error");
                reject(error);
              } finally {
                intentoPagoEnCurso = false;
                porId("pagar-con-tarjeta").disabled = !carrito.length;
              }
            }),
            onError: (error) => {
              console.error("Error del formulario de Mercado Pago:", error);
              mostrarEstadoPago("No se pudo cargar o validar el formulario de pago. Inténtalo nuevamente.", "error");
            }
          }
        }
      );
    } catch (error) {
      console.error("No se pudo abrir el pago con tarjeta:", error);
      mostrarEstadoPago(error.message || "No se pudo preparar el formulario de pago.", "error");
      porId("pagar-con-tarjeta").disabled = !carrito.length;
    }
  }

  async function cerrarPagoTarjeta() {
    if (intentoPagoEnCurso) return;
    await desmontarBrickTarjeta();
    porId("zona-pago-tarjeta").hidden = true;
    porId("introduccion-pago-tienda").hidden = false;
    porId("fondo-carrito").classList.remove("pago-movil-activo");
    mostrarEstadoPago("");
    porId("pagar-con-tarjeta").disabled = !carrito.length;
  }

  function abrirCarrito() {
    porId("fondo-carrito").hidden = false;
    document.body.classList.add("carrito-abierto");
  }

  function cerrarCarrito() {
    porId("fondo-carrito").hidden = true;
    document.body.classList.remove("carrito-abierto");
  }

  async function registrarPedidoEfectivo() {
    if (!carrito.length || pedidoEfectivoEnCurso || pedidoEfectivoRegistrado) return;
    const nombre = porId("nombre-pedido-efectivo").value.trim();
    const telefono = porId("telefono-pedido-efectivo").value.trim();
    const estadoPedido = porId("estado-pedido-efectivo");
    if (nombre.length < 2) {
      estadoPedido.textContent = "Escribe el nombre de quien recibirá el pedido.";
      estadoPedido.className = "error";
      return;
    }
    const digitosTelefono = telefono.replace(/\D/g, "");
    if (digitosTelefono.length < 10 || digitosTelefono.length > 15) {
      estadoPedido.textContent = "Escribe un teléfono válido de 10 a 15 dígitos.";
      estadoPedido.className = "error";
      return;
    }
    pedidoEfectivoEnCurso = true;
    const botonConfirmar = porId("confirmar-pedido-efectivo");
    botonConfirmar.disabled = true;
    estadoPedido.textContent = "Registrando tu pedido…";
    estadoPedido.className = "";
    try {
      const { data, error } = await supabase.functions.invoke("codmar-mercadopago", {
        body: {
          action: "create_cash_order",
          negocio_slug: negocioSlugTienda,
          customer_name: nombre,
          customer_phone: digitosTelefono,
          items: carrito.map(item => ({ id: item.id, quantity: item.cantidad }))
        }
      });
      if (error) {
        let detalle = "";
        try {
          const respuesta = error.context?.clone ? await error.context.clone().json() : null;
          detalle = respuesta?.error || "";
        } catch (_) {}
        throw new Error(detalle || "No se pudo registrar el pedido. Inténtalo nuevamente.");
      }
      if (!data?.success || !data?.order?.id) throw new Error(data?.error || "No se pudo confirmar el registro del pedido.");
      pedidoEfectivoRegistrado = true;
      const folio = String(data.order.external_reference || data.order.id).slice(-8).toUpperCase();
      const total = Number(data.order.total_amount || 0);
      estadoPedido.textContent = "Pedido registrado. Folio: " + folio + ". Total pendiente de cobro: " + formatoPrecio.format(total) + ". El negocio podrá verlo en Administración.";
      estadoPedido.className = "exito";
      porId("mostrar-pedido-efectivo").disabled = true;
      porId("enviar-pedido").disabled = true;
      actualizarCarrito();
    } catch (error) {
      console.error("Error al registrar pedido en efectivo:", error);
      estadoPedido.textContent = error.message || "No se pudo registrar el pedido.";
      estadoPedido.className = "error";
      botonConfirmar.disabled = false;
    } finally {
      pedidoEfectivoEnCurso = false;
    }
  }

  async function enviarPedido() {
    if (!carrito.length) return;
    if (!telefonoPedidosTienda) {
      mostrarEstado("Esta tienda aún no ha configurado su WhatsApp para recibir pedidos.", "error");
      return;
    }
    // Abrir una pestaña durante el gesto del usuario para evitar que el navegador bloquee WhatsApp.
    mostrarEstado("Registrando el pedido en CODMAR...", "info");
    const ventanaWhatsApp = window.open("about:blank", "_blank");
    const total = carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
    const fecha = new Date().toLocaleString("es-MX", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
    try {
      const requestId = crypto.randomUUID();
      const { data, error } = await supabase.functions.invoke("codmar-mercadopago", {
        body: {
          action: "create_whatsapp_order",
          negocio_slug: negocioSlugTienda,
          request_id: requestId,
          items: carrito.map(item => ({ id: item.id, quantity: item.cantidad }))
        }
      });
      if (error) {
        let detalle = "";
        try {
          const respuesta = error.context?.clone ? await error.context.clone().json() : null;
          detalle = respuesta?.error || "";
        } catch (_) {}
        throw new Error(detalle || "No se pudo guardar el pedido antes de abrir WhatsApp.");
      }
      if (!data?.success || !data?.order?.id) {
        throw new Error(data?.error || "No se confirmó el registro del pedido.");
      }
      const folio = String(data.order.external_reference || data.order.id).slice(-8).toUpperCase();
      const monedaTicket = valor => "$" + (Number(valor) || 0).toLocaleString("es-MX", {
        maximumFractionDigits: 0
      });
      const anchoCantidad = 8;
      const anchoPrecio = 9;
      const encabezado = "CANTIDAD".padEnd(anchoCantidad) +
        "PRECIO".padStart(anchoPrecio) +
        "IMPORTE".padStart(9);
      const separadorPunteado = "................................";
      const anchoNombre = 26;
      const ajustarNombreTicket = texto => {
        const nombre = String(texto || "").replace(/\s+/g, " ").trim();
        if (nombre.length <= anchoNombre) return nombre;
        const espacioRestante = anchoNombre - 1;
        const caracteresInicio = Math.ceil(espacioRestante / 2);
        const caracteresFinal = Math.floor(espacioRestante / 2);
        return nombre.slice(0, caracteresInicio) + "…" + nombre.slice(-caracteresFinal);
      };
      const lineasProductos = carrito.flatMap(item => {
        const nombreCompleto = (item.nombre + (item.presentacion ? " " + item.presentacion : "")).trim();
        const nombre = ajustarNombreTicket(nombreCompleto);
        const valores = String(item.cantidad).padStart(3).padEnd(anchoCantidad) +
          monedaTicket(item.precio).padStart(anchoPrecio) +
          monedaTicket(item.precio * item.cantidad).padStart(9);
        return [nombre, valores, ""];
      });
      const totalTexto = "TOTAL".padEnd(17) + monedaTicket(total).padStart(9);
      const mensaje = [
        nombreTiendaActiva,
        "TICKET DE PEDIDO",
        "Folio: " + folio,
        "Fecha: " + fecha,
        "",
        "```",
        encabezado,
        "",
        ...lineasProductos,
        separadorPunteado,
        totalTexto,
        "```",
      ].join("\n");
      const urlWhatsApp = "https://wa.me/" + telefonoPedidosTienda + "?text=" + encodeURIComponent(mensaje);
      if (ventanaWhatsApp) ventanaWhatsApp.location.href = urlWhatsApp;
      else window.location.href = urlWhatsApp;
      mostrarEstado("Pedido guardado en CODMAR. Folio: " + folio + ". Ahora confirma el envío en WhatsApp.", "exito");
    } catch (error) {
      if (ventanaWhatsApp && !ventanaWhatsApp.closed) ventanaWhatsApp.close();
      console.error("Error al registrar pedido de WhatsApp:", error);
      mostrarEstado(error.message || "No se pudo registrar el pedido. No se abrió WhatsApp.", "error");
    }
  }

  const listaSugerencias = porId("resultados-busqueda-tienda");
  let temporizadorSugerencias = null;
  let secuenciaSugerencias = 0;

  function posicionarSugerencias() {
    if (!listaSugerencias || listaSugerencias.hidden) return;
    const rect = buscador.getBoundingClientRect();
    listaSugerencias.style.left = Math.max(8, rect.left) + "px";
    listaSugerencias.style.top = (rect.bottom + 6) + "px";
    listaSugerencias.style.width = Math.min(rect.width, window.innerWidth - 16) + "px";
  }

  function ocultarSugerencias() {
    if (listaSugerencias) listaSugerencias.hidden = true;
  }

  function mostrarSugerencias(productos) {
    listaSugerencias.innerHTML = "";
    if (!productos.length) {
      const vacio = document.createElement("div");
      vacio.className = "sugerencia-vacia";
      vacio.textContent = "No encontramos coincidencias.";
      listaSugerencias.appendChild(vacio);
    } else {
      productos.forEach(producto => {
        const opcion = document.createElement("button");
        opcion.type = "button";
        opcion.className = "sugerencia-producto-tienda";
        opcion.setAttribute("role", "option");

        const imagen = document.createElement("img");
        imagen.className = "sugerencia-imagen";
        imagen.alt = "";
        imagen.loading = "lazy";
        if (producto.imagen_url) {
          imagen.src = producto.imagen_url;
          imagen.onerror = () => {
            imagen.removeAttribute("src");
            imagen.classList.add("sin-foto");
          };
        } else {
          imagen.classList.add("sin-foto");
        }

        const datos = document.createElement("span");
        datos.className = "sugerencia-datos";
        const nombre = document.createElement("strong");
        nombre.textContent = textoSeguro(producto.nombre);
        const presentacion = document.createElement("small");
        presentacion.textContent = textoSeguro(producto.presentacion);
        datos.append(nombre, presentacion);

        const precio = document.createElement("b");
        precio.className = "sugerencia-precio";
        precio.textContent = formatoPrecio.format(Number(producto.precio) || 0);
        opcion.append(imagen, datos, precio);
        opcion.addEventListener("click", () => {
          buscador.value = textoSeguro(producto.nombre);
          termino = buscador.value;
          ocultarSugerencias();
          reiniciarCatalogo();
          abrirSelectorProducto(producto);
        });
        listaSugerencias.appendChild(opcion);
      });
    }
    listaSugerencias.hidden = false;
    posicionarSugerencias();
  }

  async function buscarSugerencias(valor) {
    const actual = ++secuenciaSugerencias;
    const texto = textoSeguro(valor);
    if (texto.length < 2) {
      ocultarSugerencias();
      return;
    }
    const palabras = texto
      .replace(/[,%()*]/g, " ")
      .split(/\s+/)
      .map(p => p.trim())
      .filter(p => p.length >= 2);
    if (!palabras.length) {
      ocultarSugerencias();
      return;
    }
    try {
      const primera = palabras[0].replace(/[\\]/g, "");
      const {data,error} = await supabase.from("catalogo_codmar_publico")
        .select("id,nombre,presentacion,categoria,precio,imagen_url")
        .eq("negocio_slug", negocioSlugTienda)
        .or("nombre.ilike.%"+primera+"%,presentacion.ilike.%"+primera+"%")
        .order("nombre", { ascending: true })
        .limit(50);
      if (error) throw error;
      if (actual !== secuenciaSugerencias || textoSeguro(buscador.value) !== texto) return;
      const coincidencias = (data || []).filter(producto => {
        const textoProducto = (textoSeguro(producto.nombre) + " " +
          textoSeguro(producto.presentacion)).toLocaleLowerCase("es");
        return palabras.every(palabra => textoProducto.includes(palabra.toLocaleLowerCase("es")));
      }).slice(0, 8);
      mostrarSugerencias(coincidencias);
    } catch (error) {
      console.error("Error al buscar sugerencias CODMAR:", error);
      if (actual === secuenciaSugerencias) ocultarSugerencias();
    }
  }

  buscador.addEventListener("input", () => {
    window.clearTimeout(temporizadorBusqueda);
    window.clearTimeout(temporizadorSugerencias);
    const valor = buscador.value.trim();
    temporizadorBusqueda = window.setTimeout(() => {
      termino = valor;
      reiniciarCatalogo();
    }, 250);
    temporizadorSugerencias = window.setTimeout(() => buscarSugerencias(valor), 180);
  });
  buscador.addEventListener("focus", () => {
    if (buscador.value.trim().length >= 2) buscarSugerencias(buscador.value);
  });
  document.addEventListener("click", evento => {
    if (evento.target !== buscador && !listaSugerencias.contains(evento.target)) ocultarSugerencias();
  });
  window.addEventListener("resize", posicionarSugerencias);
  window.addEventListener("scroll", posicionarSugerencias, true);
  porId("abrir-carrito").addEventListener("click", abrirCarrito);
  porId("cerrar-carrito").addEventListener("click", cerrarCarrito);
  porId("fondo-carrito").addEventListener("click", evento => {
    if (evento.target === porId("fondo-carrito")) cerrarCarrito();
  });
  porId("enviar-pedido").addEventListener("click", enviarPedido);
  porId("pagar-con-tarjeta").addEventListener("click", abrirPagoTarjeta);
  porId("mostrar-pedido-efectivo").addEventListener("click", () => {
    porId("formulario-pedido-efectivo").hidden = false;
    porId("nombre-pedido-efectivo").focus();
  });
  porId("confirmar-pedido-efectivo").addEventListener("click", registrarPedidoEfectivo);
  porId("cancelar-pago-tarjeta").addEventListener("click", () => {
    const esMovil = window.matchMedia("(max-width: 760px)").matches;
    cerrarPagoTarjeta();
    if (esMovil && history.state && history.state.codmarPago === true) history.back();
  });
  window.addEventListener("popstate", () => {
    if (porId("fondo-carrito").classList.contains("pago-movil-activo")) cerrarPagoTarjeta();
  });
  document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") cerrarCarrito();
  });

  // Mantener la tienda sincronizada con los cambios de Administración.
  let actualizandoConfiguracionTienda = false;

  async function actualizarConfiguracionTienda() {
    // No permitir consultas simultáneas que puedan aplicar respuestas fuera de orden.
    if (actualizandoConfiguracionTienda) return;
    actualizandoConfiguracionTienda = true;

    try {
      const { data, error } = await supabase
        .from("configuracion_tienda_codmar_publica")
        .select("*")
        .eq("negocio_slug", negocioSlugTienda)
        .maybeSingle();

      if (error) throw error;
      if (data) aplicarIdentidad(data);
    } catch (error) {
      console.error("No se pudo actualizar la configuración de la tienda:", error);
    } finally {
      actualizandoConfiguracionTienda = false;
    }
  }

  async function iniciar() {
    try {
      await cargarCategorias();
      await cargarProductos();

      // Actualiza la tienda en cuanto Administración guarda un cambio.
      // Se conserva la consulta periódica como respaldo si Realtime no está disponible.
      supabase
        .channel("sincronizacion-configuracion-tienda")
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "configuracion_inicio"
          },
          () => actualizarConfiguracionTienda()
        )
        .subscribe();

      window.setInterval(actualizarConfiguracionTienda, 2000);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) actualizarConfiguracionTienda();
      });
    } catch (error) {
      console.error("No se pudo iniciar la tienda CODMAR:", error);
      mostrarEstado("No se pudo conectar con la tienda CODMAR.", "error");
    } finally {
      // Mostrar encabezado, buscador, carrito y catálogo juntos, ya con su configuración aplicada.
      document.body.classList.remove("tienda-cargando");
    }
  }
  iniciar();
})();
