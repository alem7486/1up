/* =========================================================
   1UP: casos y testimonios
   Mientras CASOS esté vacío, la sección no aparece en la web.

   Para sumar uno, copiá este bloque adentro de los corchetes:

   {
     idioma: "es",          // "es" o "en": en qué versión de la web aparece
     texto: "",             // la frase tal cual la escribió la persona
     nombre: "",            // quién lo dice
     negocio: "",           // su emprendimiento
     enlace: "",            // opcional: https:// a su Instagram o web
     autorizado: false      // true solo si te dio permiso para publicarlo
   },

   Sin texto, sin nombre o sin permiso, el caso no se muestra.
   ========================================================= */
(() => {
  const CASOS = [
  ];

  const en = document.documentElement.lang === "en";
  const contacto = document.getElementById("contacto");
  const lista = (window.CASOS_1UP || CASOS).filter(c =>
    c.autorizado === true && c.texto && c.nombre && (c.idioma || "es") === (en ? "en" : "es"));
  if (!contacto || !lista.length) return;

  const crear = (tag, clase, texto) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    return e;
  };

  const seccion = crear("section", "casos section");
  seccion.id = "casos";
  const caja = crear("div", "container");
  const grilla = crear("div", "casos__lista");
  grilla.dataset.textual = ""; // pais.js no cambia las palabras de quien da el testimonio

  lista.forEach(c => {
    const caso = crear("figure", "casos__caso");
    const pie = crear("figcaption");
    pie.append(crear("strong", "", c.nombre));
    if (c.negocio) pie.append(c.negocio);
    if (/^https:\/\//.test(c.enlace || "")) {
      const a = crear("a", "", en ? "See their business" : "Ver su negocio");
      a.href = c.enlace; a.target = "_blank"; a.rel = "noopener noreferrer";
      pie.append(a);
    }
    caso.append(crear("blockquote", "", c.texto), pie);
    grilla.append(caso);
  });

  caja.append(crear("h2", "", en ? "Who I've worked with" : "Con quiénes trabajé"), grilla);
  seccion.append(caja);
  contacto.before(seccion);
})();
