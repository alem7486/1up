(() => {

  const PAISES = {
    AR: { moneda: "ARS", nombre: "pesos argentinos", nombreEn: "Argentine pesos", redondeo: 1000, fijos: {} },
    CL: { moneda: "CLP", nombre: "pesos chilenos", nombreEn: "Chilean pesos", redondeo: 1000, fijos: {} }
  };
  const MANTIENEN_VOSEO = ["AR", "UY"];

  /* ---------- TEXTOS ---------- */

  const FRASES = [
    ["Se abona por adelantado", "Se paga por adelantado"],
    ["una chance", "una oportunidad"],
    ["el primer posteo", "la primera publicación"],
    ["Sesión de arranque", "Sesión inicial"],
    ["para arrancar", "para empezar"],
    ["una lapicera", "un bolígrafo"],
    ["en la compu o celu", "en la computadora o el celular"],
    ["Publicidad paga", "Publicidad de pago"],
    ["la versión paga", "la versión de pago"],
    ["¿La tenés más clara con los videos?", "¿Se te dan mejor los videos?"],
    ["por mail", "por correo"],
    ["tu email", "tu correo"],
    ["recibir emails", "recibir correos"],
    ["con vos", "contigo"],
    ["para vos", "para ti"],
    ["en vos", "en ti"],
    ["a vos", "a ti"],
    ["una marca chica", "una marca pequeña"],
    ["acá", "aquí"],
    ["mirá", "mira"],
    ["abrí", "abre"],
    ["compará", "compara"],
    ["sacá", "saca"],

  ];


  const PALABRAS = `
    vos:tú sos:eres
    agendá:agenda completás:completas cerrás:cierras confirmás:confirmas dejás:dejas demostrás:demuestras aceptás:aceptas acordás:acuerdas animás:animas armás:armas buscás:buscas cancelás:cancelas comprás:compras
    comunicás:comunicas confiás:confías contás:cuentas conversás:conversas creás:creas empezás:empiezas
    encontrás:encuentras escuchás:escuchas estudiás:estudias ganás:ganas hablás:hablas llamás:llamas
    llegás:llegas llevás:llevas mandás:mandas mirás:miras mostrás:muestras necesitás:necesitas pagás:pagas
    pasás:pasas pensás:piensas probás:pruebas publicás:publicas quedás:quedas trabajás:trabajas usás:usas
    aprendés:aprendes conocés:conoces creés:crees entendés:entiendes hacés:haces leés:lees ofrecés:ofreces
    perdés:pierdes podés:puedes ponés:pones querés:quieres respondés:respondes sabés:sabes tenés:tienes
    vendés:vendes volvés:vuelves
    conseguís:consigues decidís:decides decís:dices definís:defines elegís:eliges escribís:escribes
    pedís:pides preferís:prefieres recibís:recibes seguís:sigues sentís:sientes subís:subes venís:vienes
    anotá:anota armá:arma buscá:busca calculá:calcula comprá:compra contá:cuenta contestá:contesta copiá:copia creá:crea
    dejá:deja descargá:descarga detectá:detecta empezá:empieza entrá:entra guardá:guarda hablá:habla
    investigá:investiga llevá:lleva mandá:manda mirá:mira mostrá:muestra pensá:piensa probá:prueba
    publicá:publica recordá:recuerda reservá:reserva revisá:revisa sumá:suma tomá:toma transformá:transforma usá:usa
    aprendé:aprende conocé:conoce hacé:haz leé:lee poné:pon respondé:responde tené:ten vendé:vende
    definí:define elegí:elige escribí:escribe recibí:recibe subí:sube
    animate:anímate aplicala:aplícala avisame:avísame capacitate:capacítate contactame:contáctame
    contame:cuéntame creeme:créeme decime:dime dejame:déjame escribime:escríbeme fijate:fíjate
    filtralas:fíltralas leelo:léelo mandame:mándame miralas:míralas seguime:sígueme sumale:súmale
    sumate:súmate suscribite:suscríbete
  `;

  const DICCIONARIO = new Map(PALABRAS.trim().split(/\s+/).map(par => par.split(":")));

  // Mantiene mayúsculas: tenés->tienes, Tenés->Tienes, TENÉS->TIENES
  function igualarMayusculas(original, nuevo) {
    if (original.length > 1 && original === original.toUpperCase()) return nuevo.toUpperCase();
    if (original[0] !== original[0].toLowerCase()) return nuevo[0].toUpperCase() + nuevo.slice(1);
    return nuevo;
  }

  function crearAdaptador() {
    const frases = FRASES.map(([original, neutro]) => [
      new RegExp("(^|[^\\p{L}@])(" + original.replace(/[.?]/g, "\\$&").replace(/ /g, "\\s+") + ")(?![\\p{L}])", "giu"),
      neutro
    ]);
    return texto => {
      frases.forEach(([patron, nuevo]) => {
        texto = texto.replace(patron, (_, antes, hallado) =>
          antes + (/^\p{Lu}/u.test(hallado) ? nuevo[0].toUpperCase() + nuevo.slice(1) : hallado[0] === "¿" ? nuevo : nuevo[0].toLowerCase() + nuevo.slice(1)));
      });
      return texto.replace(/\p{L}+/gu, palabra => {
        const nuevo = DICCIONARIO.get(palabra.toLowerCase());
        return nuevo ? igualarMayusculas(palabra, nuevo) : palabra;
      });
    };
  }

  // Guarda cómo volver al texto original, por si la persona cambia de país
  let deshacer = null;

  function restaurarTextos() {
    if (!deshacer) return;
    deshacer.forEach(volver => volver());
    deshacer = null;
  }

  function adaptarTextos() {
    if (deshacer) return; // ya está en neutro
    const vueltas = deshacer = [];
    const adaptar = crearAdaptador();
    const ATRIBUTOS = ["placeholder", "aria-label", "alt", "title"];

    function nodoTexto(nodo) {
      const padre = nodo.parentNode && nodo.parentNode.nodeName;
      if (nodo.parentElement && nodo.parentElement.closest(".c1, [data-textual]")) return; // el chat (boti.js) tiene sus propios textos y los testimonios no se tocan
      if (padre === "SCRIPT" || padre === "STYLE" || padre === "TEXTAREA") return;
      const nuevo = adaptar(nodo.data);
      if (nuevo === nodo.data) return;
      const original = nodo.data;
      nodo.data = nuevo;
      vueltas.push(() => { if (nodo.data === nuevo) nodo.data = original; });
    }

    function recorrer(raiz) {
      if (raiz.nodeType === Node.TEXT_NODE) return nodoTexto(raiz);
      const textos = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
      while (textos.nextNode()) nodoTexto(textos.currentNode);
      if (!raiz.querySelectorAll) return;
      raiz.querySelectorAll(ATRIBUTOS.map(a => "[" + a + "]").join(",")).forEach(el => {
        if (el.closest(".c1, [data-textual]")) return;
        ATRIBUTOS.forEach(a => {
          const valor = el.getAttribute(a);
          if (!valor || adaptar(valor) === valor) return;
          el.setAttribute(a, adaptar(valor));
          vueltas.push(() => el.setAttribute(a, valor));
        });
      });
      raiz.querySelectorAll("template").forEach(t => recorrer(t.content));
    }

    const titulo = document.title;
    document.title = adaptar(titulo);
    vueltas.push(() => { document.title = titulo; });
    recorrer(document.body);

    // Mensajes que aparecen después (avisos de los formularios, por ejemplo)
    const vigia = new MutationObserver(cambios => cambios.forEach(c => {
      if (c.type === "characterData") nodoTexto(c.target);
      else c.addedNodes.forEach(recorrer);
    }));
    vigia.observe(document.body, { childList: true, characterData: true, subtree: true });
    vueltas.unshift(() => vigia.disconnect());
  }

  /* ---------- MONEDA ---------- */

  const PRECIO = /USD\s?(\d+)/;

  // Los precios se cambian en los <template> de cada nivel; la ficha visible se arma con ellos
  function preciosDeNiveles() {
    const lugares = [];
    document.querySelectorAll("template").forEach(t => lugares.push(...t.content.querySelectorAll('[data-campo="precio"]')));
    lugares.forEach(el => { if (!el.dataset.usd) el.dataset.usd = el.textContent; });
    return lugares.filter(el => PRECIO.test(el.dataset.usd));
  }

  function refrescarFicha() {
    const ficha = document.getElementById("nivel-panel");
    // mostrarNivel está en script.js
    if (ficha && ficha.dataset.nivel && typeof mostrarNivel === "function") mostrarNivel(ficha.dataset.nivel);
  }

  function mostrarDolares() {
    preciosDeNiveles().forEach(el => { el.textContent = el.dataset.usd; });
    document.querySelectorAll(".nivel-panel__cambio").forEach(nota => nota.remove());
  }

  async function mostrarMoneda(config, sigueVigente) {
    const precios = preciosDeNiveles();
    if (!precios.length) return;

    const todosFijos = precios.every(el => config.fijos[el.dataset.usd.match(PRECIO)[1]]);
    const tasa = todosFijos ? null : await obtenerTasa(config.moneda);
    if (!sigueVigente()) return; // eligió otro país mientras llegaba el dato
    if (!todosFijos && !tasa) return; // sin cambio disponible quedan los USD: nunca un precio equivocado

    precios.forEach(el => {
      el.textContent = el.dataset.usd.replace(PRECIO, (_, usd) => {
        const valor = config.fijos[usd] || Math.round(usd * tasa / config.redondeo) * config.redondeo;
        return "$" + String(valor).replace(/\B(?=(\d{3})+$)/g, ".") + " " + config.moneda;
      });
    });
    refrescarFicha();

    const panel = document.querySelector('.nivel-panel__datos [data-campo="precio"]');
    if (!panel || todosFijos) return;
    const en = document.documentElement.lang === "en";
    const nota = document.createElement("small");
    nota.className = "nivel-panel__cambio";
    nota.append(en ? "In " + config.nombreEn + ", at today's rate. " : "En " + config.nombre + ", al cambio del día. ");
    // El servicio gratuito de tipo de cambio pide mostrar este enlace
    const credito = document.createElement("a");
    credito.href = "https://www.exchangerate-api.com";
    credito.target = "_blank";
    credito.rel = "noopener noreferrer";
    credito.textContent = "Rates By Exchange Rate API";
    nota.append(credito);
    panel.parentNode.append(nota);
  }

  /* ---------- DATOS EXTERNOS (se guardan para no pedirlos en cada página) ---------- */

  const HORA = 3600000;

  function leer(clave, horas) {
    try {
      const dato = JSON.parse(localStorage.getItem(clave));
      return dato && Date.now() - dato.fecha < horas * HORA ? dato.valor : null;
    } catch (e) { return null; }
  }
  function guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify({ valor, fecha: Date.now() })); } catch (e) {}
  }
  async function pedir(url) {
    const corte = new AbortController();
    const reloj = setTimeout(() => corte.abort(), 4000);
    try {
      const r = await fetch(url, { signal: corte.signal });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally { clearTimeout(reloj); }
  }

  async function obtenerTasa(moneda) {
    let tasas = leer("1up-tasas", 12);
    if (!tasas || !tasas[moneda]) {
      try {
        const { rates } = await pedir("https://open.er-api.com/v6/latest/USD");
        tasas = Object.fromEntries(Object.values(PAISES).map(p => [p.moneda, rates[p.moneda]]));
        guardar("1up-tasas", tasas);
      } catch (e) { tasas = leer("1up-tasas", 72); }
    }
    return tasas && tasas[moneda];
  }

  function paisDePrueba() {
    const p = new URLSearchParams(location.search).get("pais");
    return p && /^[a-z]{2}$/i.test(p) ? p.toUpperCase() : null;
  }

  async function pedirPais() {
    for (const url of ["https://get.geojs.io/v1/ip/country.json", "https://api.country.is/"]) {
      try {
        const { country } = await pedir(url);
        if (country) { guardar("1up-pais", country); return country; }
      } catch (e) { /* prueba con el siguiente */ }
    }
    return null; // no se pudo saber: la web queda como está
  }

  let paisActual = null;

  function aplicar(pais) {
    if (!pais || pais === paisActual) return;
    paisActual = pais;
    document.documentElement.dataset.pais = pais; // lo lee el chat (boti.js)
    if (MANTIENEN_VOSEO.includes(pais) || document.documentElement.lang === "en") restaurarTextos();
    else adaptarTextos();
    mostrarDolares();
    refrescarFicha();
    if (PAISES[pais]) mostrarMoneda(PAISES[pais], () => paisActual === pais);
  }

  // País elegido en el formulario. Los que no están acá van en neutro y USD.
  const CODIGOS = { Argentina: "AR", Chile: "CL", Uruguay: "UY" };
  let eligio = false;
  const selector = document.getElementById("country");
  if (selector) {
    selector.addEventListener("change", () => {
      if (!selector.value) return;
      eligio = true;
      const codigo = CODIGOS[selector.value] || "OTRO";
      guardar("1up-elegido", codigo);
      aplicar(codigo);
    });
  }

  const conocido = paisDePrueba() || leer("1up-elegido", 24 * 30) || leer("1up-pais", 24);
  if (conocido) aplicar(conocido);
  else pedirPais().then(pais => { if (!eligio) aplicar(pais); });
})();