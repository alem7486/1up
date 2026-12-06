const EN_BLOG=document.documentElement.lang==='en';const toggle=document.querySelector('.menu-toggle');const menu=document.getElementById('nav-menu');function closeMenu(){if(menu&&toggle){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label',EN_BLOG?'Open menu':'Abrir menú');}}if(toggle&&menu){toggle.addEventListener('click',()=>{const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?(EN_BLOG?'Close menu':'Cerrar menú'):(EN_BLOG?'Open menu':'Abrir menú'));});menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});}const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();

document.addEventListener("DOMContentLoaded", () => {

  const articulos = Array.from(document.querySelectorAll(".bp-list article"));
  if (!articulos.length) return;

  const btn = document.getElementById("showMoreBtn");
  const wrapper = btn ? btn.closest(".blog-more") : null;
  const buscador = document.getElementById("bp-buscar");
  const chips = document.querySelectorAll(".bp-chip[data-tema]");
  const sugerencias = document.querySelectorAll(".bp-sugerencia");
  const resultado = document.getElementById("bp-resultado");
  const vacio = document.getElementById("bp-vacio");
  const limpiar = document.getElementById("bp-limpiar");

  // Los artículos se leen de más nuevo a más antiguo.
  // Sin búsqueda, se muestran los primeros 3 y el resto queda detrás de "Ver más".
  const LIMITE_VISIBLE = 3;
  let mostrarTodos = false;
  let temaActual = "";

  // Pasa a minúsculas y quita tildes, para que "ia" encuentre "IA" y "tecnica" encuentre "técnica"
  function normalizar(texto) {
    return (texto || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  // Texto en el que se busca: título, resumen, categoría y palabras clave de cada artículo
  articulos.forEach((articulo) => {
    articulo.dataset.texto = " " + normalizar(articulo.textContent + " " + (articulo.dataset.keywords || "")).replace(/[^a-z0-9ñ]+/g, " ") + " ";
  });

  function aplicarFiltros() {
    const consulta = buscador ? normalizar(buscador.value.trim()) : "";
    const palabras = consulta.replace(/[^a-z0-9ñ]+/g, " ").split(" ").filter(Boolean);
    const filtrando = palabras.length > 0 || temaActual !== "";
    let visibles = 0;

    articulos.forEach((articulo, indice) => {
      const coincideTema = !temaActual || articulo.dataset.tema === temaActual;
      // Cada palabra buscada tiene que coincidir con el comienzo de alguna palabra del artículo
      // (así "ia" encuentra "IA" pero no "historia")
      const coincideTexto = palabras.every((p) => articulo.dataset.texto.includes(" " + p));
      let mostrar = coincideTema && coincideTexto;

      // Sin filtros, se respeta el límite de "Ver más"
      if (!filtrando && !mostrarTodos && indice >= LIMITE_VISIBLE) mostrar = false;

      articulo.classList.toggle("hidden-post", !mostrar);
      if (mostrar) visibles++;
    });

    const quedanOcultos = !filtrando && !mostrarTodos && articulos.length > LIMITE_VISIBLE;
    if (wrapper) wrapper.style.display = quedanOcultos ? "" : "none";
    if (vacio) vacio.hidden = !(filtrando && visibles === 0);

    if (resultado) {
      resultado.textContent = filtrando
        ? (EN_BLOG
          ? (visibles === 1 ? "1 post found" : visibles + " posts found")
          : (visibles === 1 ? "1 artículo encontrado" : visibles + " artículos encontrados"))
        : "";
    }
  }

  if (buscador) buscador.addEventListener("input", aplicarFiltros);

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      temaActual = chip.dataset.tema;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      aplicarFiltros();
    });
  });

  sugerencias.forEach((sugerencia) => {
    sugerencia.addEventListener("click", () => {
      if (!buscador) return;
      buscador.value = sugerencia.textContent.trim();
      aplicarFiltros();
      buscador.focus();
    });
  });

  if (limpiar) {
    limpiar.addEventListener("click", () => {
      if (buscador) buscador.value = "";
      temaActual = "";
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.tema === "")));
      aplicarFiltros();
      if (buscador) buscador.focus();
    });
  }

  if (btn) {
    btn.addEventListener("click", () => {
      mostrarTodos = true;
      aplicarFiltros();
    });
  }

  aplicarFiltros();

});
