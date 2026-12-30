(function () {
  "use strict";

  const CONFIG = Object.assign({
    base: "/",          // raíz del sitio
    demo: false,        // true = no envía nada
    abrir: false,       // true = arranca abierto
    aviso: 6000,        // ms hasta el aviso "inició sesión"
    email: "contacto@1-up.com.ar",
    // Solo se usa en páginas que no cargan script.js
    endpoint: "https://script.google.com/macros/s/AKfycbyFVd72f5Qmi12w6ap_3tSgYTinJw1nOeNSZg_NLmDxSFk5Xj1OjqWIRH9UxDmF220D/exec"
  }, window.CHAT_1UP || {});

  const BOT = "1UP bot";

  /* ---------- Español según el país ----------
     pais.js anota el país de la visita en <html data-pais="..">.
     Argentina y Uruguay: español argentino. El resto: español neutro.
     v("texto argentino", "texto neutro"). Si se dice igual, va el texto solo. */

  const v = (ar, neutro) => ({ ar, neutro });
  const esNeutro = () => { const p = document.documentElement.dataset.pais; return !!p && !["AR", "UY"].includes(p); };
  const tx = t => typeof t === "string" ? t : esNeutro() ? t.neutro : t.ar;

  /* ---------- Textos ----------
     opciones: [texto del botón, destino]
     destino: nombre de otra respuesta, "lead" (deja sus datos) o "url:pagina.html" */

  const MENU = [
    ["¿En qué nivel estoy?", "nivel"],
    ["Precios", "precios"],
    ["Recursos y blog", "recursos"],
    ["¿Quién está detrás?", "quien"],
    ["Hablar con Alejandra", "lead"],
    [v("Jugar al ta-te-ti", "Jugar al tres en línea"), "tateti"]
  ];
  const RESPUESTAS = {
    inicio: { texto: ["¡Hola! Soy el bot de 1UP :)", v("Te oriento por acá y, si querés hablar con una persona, le paso tu mensaje a Alejandra. ¿Por dónde arrancamos?", "Te oriento por aquí y, si quieres hablar con una persona, le paso tu mensaje a Alejandra. ¿Por dónde empezamos?")], opciones: MENU },
    menu: { texto: [v("¿Qué más querés ver?", "¿Qué más quieres ver?")], opciones: MENU },

    nivel: { texto: [v("Lo sacamos en un ratito. ¿Tu negocio ya tiene redes, web o algún canal digital?", "Lo averiguamos en un momento. ¿Tu negocio ya tiene redes, web o algún canal digital?")], opciones: [["Sí, algo tengo", "nivelB"], ["Todavía no", "n1"]] },
    nivelB: { texto: [v("¿Y sentís que ya armaste una comunidad que te sigue y te responde?", "¿Y sientes que ya tienes una comunidad que te sigue y te responde?")], opciones: [["Sí", "nivelC"], ["No, o no estoy segura/o", "n2"]] },
    nivelC: { texto: [v("Última: ¿ya vendés por esos canales?", "Última: ¿ya vendes por esos canales?")], opciones: [["Sí, vendo", "n4"], ["Todavía no", "n3"]] },
    n1: { nivel: "Nivel 1", texto: ["(*) NIVEL 1: Todavía no empecé", v("Tenés tu emprendimiento, pero te falta la presencia digital. Todos arrancamos por acá.", "Tienes tu emprendimiento, pero te falta la presencia digital. Todos empezamos por aquí.")], opciones: null },
    n2: { nivel: "Nivel 2", texto: ["(*) NIVEL 2: Ya estoy comunicando", v("Abriste canales, pero no sabés si conectan con tu audiencia ni para dónde ir.", "Abriste canales, pero no sabes si conectan con tu audiencia ni hacia dónde ir.")], opciones: null },
    n3: { nivel: "Nivel 3", texto: ["(*) NIVEL 3: ¡Tengo comunidad!", "Hay gente del otro lado. Lo que falta es que esa comunidad también te compre."], opciones: null },
    n4: { nivel: "Nivel 4", texto: ["(*) NIVEL 4: Vendo con marketing digital", v("Ya vendés. Ahora toca vender más o que alguien maneje tu comunicación.", "Ya vendes. Ahora toca vender más o que alguien maneje tu comunicación.")], opciones: null },

    precios: { texto: [v("Los precios dependen del nivel y del país. En la sección de niveles ves los que están publicados. Si el tuyo no figura, dejame tus datos y Alejandra te responde.", "Los precios dependen del nivel y del país. En la sección de niveles puedes ver los que están publicados. Si el tuyo no aparece, déjame tus datos y Alejandra te responde.")], opciones: [["Ver los niveles", "url:index.html#niveles"], ["Dejar mis datos", "lead"], ["Volver al menú", "menu"]] },
    recursos: { texto: ["En Recursos están los descargables y en el blog, los artículos sobre marca y comunicación."], opciones: [["Ir a Recursos", "url:recursos.html"], ["Ir al blog", "url:blog.html"], ["Volver al menú", "menu"]] },
    quien: { texto: ["Alejandra Merlo. Tiene más de 15 años de experiencia en marketing, comunicación y diseño, y creó 1UP para ayudar a marcas y emprendedores a contar lo que hacen."], opciones: [["Conocerla", "url:nosotros.html"], ["Hablar con Alejandra", "lead"], ["Volver al menú", "menu"]] },
    bot: { texto: [v("Soy un bot de respuestas armadas, no una persona. Si preferís hablar con alguien de carne y hueso, le paso tu mensaje a Alejandra.", "Soy un bot de respuestas automáticas, no una persona. Si prefieres hablar con alguien de carne y hueso, le paso tu mensaje a Alejandra.")], opciones: [["Hablar con Alejandra", "lead"], ["Volver al menú", "menu"]] },
    gracias: { texto: ["¡De nada! (L)"], opciones: MENU },
    nose: { texto: [v("Esa no la sé, y prefiero no inventarte. ¿Querés que se la pase a Alejandra? Tocá un botón:", "Esa no la sé, y prefiero no inventar. ¿Quieres que le pase tu consulta a Alejandra? Toca un botón:")], opciones: [[v("Sí, pasásela", "Sí, pásasela"), "lead"], ["Volver al menú", "menu"]] }
  };
  const OPCIONES_NIVEL = [["Quiero avanzar con esto", "lead"], ["Ver los niveles", "url:index.html#niveles"], ["Volver al menú", "menu"]];

  /* Palabras que reconoce cuando escriben libremente (sin tildes) */

  const PALABRAS = [
    [/\bjueg|\bjug|ta-?te-?ti|tres en (linea|raya)|\bgato\b/, "tateti"],
    [/\b(bot|robot|ia|humano)\b/, "bot"],
    [/persona|contact|hablar|reunion|llamada|asesor|whatsapp|correo|e?mail|contratar/, "lead"],
    [/preci|cuanto|cuesta|tarifa|presupuesto|valor|\bpag/, "precios"],
    [/nivel/, "nivel"],
    [/recurso|plantilla|descarg|gratis|guia|blog|articulo/, "recursos"],
    [/quien|alejandra/, "quien"],
    [/gracias|genial|chau|adios/, "gracias"],
    [/hola|buenas|buen dia|menu|ayuda|info/, "menu"]
  ];

  const PASOS = [
    ["nombre", v("Dale, se lo paso. ¿Cómo te llamás?", "Muy bien, le paso tu mensaje. ¿Cómo te llamas?")],
    ["email", "¿A qué correo te responde?"],
    ["pais", v("¿De qué país sos?", "¿De qué país eres?")],
    ["negocio", v("Contame qué vendés y qué te cuesta comunicar. Cuanto más detalle, mejor.", "Cuéntame qué vendes y qué te cuesta comunicar. Cuanto más detalle, mejor.")]
  ];

  /* ---------- Dibujos pixel ---------- */

  const COLOR = { y: "#d7ef4a", d: "#0c1233", c: "#ff674e", o: "#c9402b", h: "#875b3f", s: "#f6c9a0", b: "#5a6de0", l: "#bdb8ff", v: "#8878ea" };
  function pixel(filas) {
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + filas[0].length + " " + filas.length);
    svg.setAttribute("aria-hidden", "true");
    filas.forEach((f, y) => [...f].forEach((k, x) => {
      if (!COLOR[k]) return;
      const r = document.createElementNS(NS, "rect");
      r.setAttribute("x", x); r.setAttribute("y", y);
      r.setAttribute("width", 1); r.setAttribute("height", 1);
      r.setAttribute("fill", COLOR[k]); svg.append(r);
    }));
    return svg;
  }
  // muñequito

  const HEROE = ["....cccccc....", "...cccccccc...", "oooccccccc....", "...hhsssss....", "...hssssds....", "....sssss.....", "...yyyyyyy....",
    ".syyyyyyyyys..", "...yyyyyyy....", "...bbbbbbb....", "...bbb.bbb....", "v.llll.llll..v", "vvvvvvvvvvvvvv", "..hh......hh.."];
  const cara = (a, b, c, d) => ["..yyyyy..", ".yyyyyyy.", a, b, "yyyyyyyyy", c, d, ".yyyyyyy.", "..yyyyy.."];
  const OJOS = "yydyyydyy";
  const EMO = {
    ":)": ["Sonrisa", cara(OJOS, OJOS, "ydyyyyydy", "yydddddyy")],
    ":D": ["Risa", cara(OJOS, OJOS, "ydddddddy", "yydcccdyy")],
    ";)": ["Guiño", cara("yyyyyydyy", "ydddyydyy", "ydyyyyydy", "yydddddyy")],
    ":P": ["Lengua afuera", cara(OJOS, OJOS, "ydddddddy", "yyyyccyyy")],
    "(L)": ["Corazón", [".cc...cc.", "cccc.cccc", "ccccccccc", "ccccccccc", ".ccccccc.", "..ccccc..", "...ccc...", "....c...."]],
    "(*)": ["Estrella", ["....c....", "...ccc...", "...ccc...", "ccccccccc", ".ccccccc.", "..ccccc..", ".ccccccc.", ".ccc.ccc.", ".c.....c."]]
  };
  const RE_EMO = /(:\)|:D|;\)|:P|\(L\)|\(\*\))/;

  /* ---------- Memoria de la visita ---------- */
  const CLAVE = "chat1up-2";
  let S = { msgs: [], opts: null, paso: -1, datos: {}, abierto: false, aviso: false, juego: null, puntos: [0, 0] };
  try { S = Object.assign(S, JSON.parse(sessionStorage.getItem(CLAVE) || "{}")); } catch (e) {}
  const guardar = () => { try { sessionStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) {} };
  let sonido = true;
  try { sonido = localStorage.getItem(CLAVE + "-sonido") !== "no"; } catch (e) {}

  /* ---------- Sonidos de 8 bits ---------- */

  let audio;
  function sonar(notas) {
    if (!sonido || !(navigator.userActivation ? navigator.userActivation.hasBeenActive : true)) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      notas.forEach(([hz, t, dur]) => {
        const o = audio.createOscillator(), g = audio.createGain(), i = audio.currentTime + t;
        o.type = "square"; o.frequency.value = hz;
        g.gain.setValueAtTime(.035, i); g.gain.exponentialRampToValueAtTime(.0001, i + dur);
        o.connect(g).connect(audio.destination); o.start(i); o.stop(i + dur);
      });
    } catch (e) {}
  }
  const SND = {
    msg: [[660, 0, .08], [990, .08, .14]],
    gano: [[523, 0, .09], [659, .09, .09], [784, .18, .09], [1047, .27, .25]],
    ficha: [[440, 0, .06]],
    login: [[392, 0, .1], [523, .1, .1], [784, .2, .2]],
    zumbido: [0, .07, .14, .21, .28, .35].map((t, i) => [i % 2 ? 110 : 165, t, .07])
  };

  /* ---------- Interfaz ---------- */

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    if (tag === "button") e.type = "button";
    return e;
  }
  const raiz = el("div", "c1");
  const boton = el("button", "c1-launch"); boton.append(pixel(HEROE), el("span"));

  const toast = el("div", "c1-toast"); toast.hidden = true; toast.setAttribute("role", "status");
  const tBar = el("div", "c1-toast__bar"), tX = el("button", "", "×"); tX.setAttribute("aria-label", "Cerrar aviso");
  tBar.append(el("span", "", "1UP Messenger"), tX);
  const tOpen = el("button", "c1-toast__open"); tOpen.append(pixel(HEROE), el("span", "", BOT + " acaba de iniciar sesión."));
  toast.append(tBar, tOpen);

  const win = el("section", "c1-win"); win.hidden = true; win.setAttribute("role", "dialog"); win.setAttribute("aria-label", "Chat con el bot de 1UP");
  const bar = el("div", "c1-bar"), min = el("button", "", "_"); min.setAttribute("aria-label", "Minimizar chat");
  bar.append(el("b", "", BOT + " - Conversación"), min);
  const who = el("div", "c1-who"), pic = el("div", "c1-pic"), info = el("div"), estado = el("small");
  pic.append(pixel(HEROE)); estado.append(el("i", "c1-on"), "En línea · bot automático");
  info.append(el("strong", "", "~* 1UP bot *~"), el("em", "", ""), estado);
  who.append(pic, info);
  const log = el("div", "c1-log"); log.setAttribute("role", "log"); log.tabIndex = 0; log.setAttribute("aria-label", "Mensajes");
  const escribe = el("p", "c1-type");
  const tools = el("div", "c1-tools");
  const bEmo = el("button"); bEmo.append(pixel(EMO[":)"][1])); bEmo.setAttribute("aria-label", "Emoticones"); bEmo.setAttribute("aria-expanded", "false");
  const bZum = el("button", "", "Zumbido"), bSon = el("button");
  const panel = el("div", "c1-emo"); panel.hidden = true;
  tools.append(bEmo, bZum, bSon, panel);
  const form = el("form", "c1-form"), input = el("input"), enviar = el("button", "", "Enviar");
  input.id = "chat-1up-texto"; input.setAttribute("aria-label", "Tu mensaje"); input.autocomplete = "off"; input.maxLength = 1000;
  enviar.type = "submit"; form.append(input, enviar);
  const pie = el("p", "c1-foot", "");
  win.append(bar, who, log, escribe, tools, form, pie);
  raiz.append(toast, boton, win);

  const bajar = () => { log.scrollTop = log.scrollHeight; };
  function pintar(m) {
    if (m.de === "sys") log.append(el("p", "c1-sys", m.txt));
    else {
      const d = el("div", "c1-msg" + (m.de === "yo" ? " me" : "")), p = el("p");
      d.append(el("span", "", m.de === "yo" ? (m.nick ? m.nick + " dice:" : tx(v("Vos decís:", "Tú dices:"))) : BOT + " dice:"), p);
      m.txt.split(RE_EMO).forEach(t => {
        if (!EMO[t]) return p.append(t);
        const s = pixel(EMO[t][1]); s.setAttribute("role", "img"); s.removeAttribute("aria-hidden"); s.setAttribute("aria-label", EMO[t][0]); p.append(s);
      });
      log.append(d);
      if (m.de === "bot") pie.textContent = "Último mensaje recibido a las " + m.hora;
    }
    if (S.juego && !S.juego.fin && tablero) log.append(tablero); // el tablero activo queda siempre abajo
    bajar();
  }
  function agregar(de, txt) {
    txt = tx(txt);
    const f = new Date();
    const m = { de, txt, hora: String(f.getHours()).padStart(2, "0") + ":" + String(f.getMinutes()).padStart(2, "0") };
    if (de === "yo" && S.datos.nombre) m.nick = S.datos.nombre;
    S.msgs.push(m); guardar(); pintar(m);
  }
  function quitarOpciones() { log.querySelectorAll(".c1-opts").forEach(o => o.remove()); S.opts = null; guardar(); }
  function opciones(lista) {
    quitarOpciones();
    if (!lista) return;
    lista = lista.map(([t, a]) => [tx(t), a]);
    S.opts = lista; guardar();
    const d = el("div", "c1-opts");
    lista.forEach(([txt, a]) => {
      if (a.startsWith("url:")) {
        const l = el("a", "", txt + " →"); l.href = CONFIG.base + a.slice(4);
        if (CONFIG.demo) { l.target = "_blank"; l.rel = "noopener"; }
        l.addEventListener("click", () => { if (innerWidth <= 520 && !CONFIG.demo) cerrar(); });
        d.append(l);
      } else {
        const b = el("button", "", txt);
        b.addEventListener("click", () => { quitarOpciones(); S.fallas = 0; agregar("yo", txt); input.focus({ preventScroll: true }); ir(a); });
        d.append(b);
      }
    });
    log.append(d); bajar();
  }

  let tablero = null;

  /* El bot contesta de a un mensaje por vez */

  let cola = Promise.resolve();
  const espera = ms => new Promise(r => setTimeout(r, ms));
  function decir(textos, ops) {
    cola = cola.then(async () => {
      for (const t of textos.map(tx)) {
        escribe.textContent = BOT + " está escribiendo…";
        await espera(Math.min(1300, 450 + t.length * 9));
        escribe.textContent = "";
        agregar("bot", t); sonar(SND.msg);
      }
      opciones(ops);
    });
    return cola;
  }

  /* ---------- Ta-te-ti ----------*/

  const FICHA = {
    x: pixel(["cc...cc", "ccc.ccc", ".ccccc.", "..ccc..", ".ccccc.", "ccc.ccc", "cc...cc"]),
    o: pixel([".vvvvv.", "vvvvvvv", "vv...vv", "vv...vv", "vv...vv", "vvvvvvv", ".vvvvv."])
  };
  const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const JUGANDO = [["Dejar de jugar", "menu"]];
  const linea = (t, f) => LINEAS.find(l => l.every(i => t[i] === f));
  const libres = t => t.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  const jugada = (t, f) => libres(t).find(i => linea(t.map((v, k) => k === i ? f : v), f));

  function armarTablero() {
    const g = el("div", "c1-ttt__grid"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Tablero de juego");
    for (let i = 0; i < 9; i++) { const b = el("button"); b.addEventListener("click", () => tocar(i, b)); g.append(b); }
    tablero = el("div", "c1-ttt"); tablero.append(g, el("p")); pintarTablero(); log.append(tablero); bajar();
  }
  function pintarTablero() {
    const j = S.juego, gana = linea(j.t, "x") || linea(j.t, "o") || [];
    tablero.querySelectorAll("button").forEach((b, i) => {
      const f = j.t[i];
      if (f && !b.firstChild) b.append(FICHA[f].cloneNode(true));
      b.classList.toggle("gana", gana.includes(i));
      b.setAttribute("aria-disabled", String(!!(f || j.fin || j.bot)));
      b.setAttribute("aria-label", "Fila " + (Math.floor(i / 3) + 1) + ", columna " + (i % 3 + 1) + ": " + (f === "x" ? "tuya" : f === "o" ? "del bot" : "libre"));
    });
    tablero.lastChild.textContent = (j.fin ? "Partida terminada" : j.bot ? "Juega el bot…" : "Te toca") + " · " + tx(v("Vos", "Tú")) + " " + S.puntos[0] + " - Bot " + S.puntos[1];
  }
  function tocar(i, b) {
    const j = S.juego;
    if (!j || j.fin || j.bot || j.t[i] || !tablero.contains(b)) return;
    j.t[i] = "x"; j.bot = true; sonar(SND.ficha);
    if (!cerrarPartida()) { pintarTablero(); guardar(); turnoBot(); }
  }
  async function turnoBot() {
    const j = S.juego;
    await espera(650);
    if (S.juego !== j || j.fin) return;
    const l = libres(j.t), tapa = jugada(j.t, "x");
    let i = jugada(j.t, "o");
    if (i === undefined && tapa !== undefined && Math.random() < .75) i = tapa;
    if (i === undefined) i = l.includes(4) && Math.random() < .5 ? 4 : l[Math.floor(Math.random() * l.length)];
    j.t[i] = "o"; j.bot = false; sonar(SND.ficha);
    if (!cerrarPartida()) { pintarTablero(); guardar(); }
  }
  function cerrarPartida() {
    const j = S.juego, x = linea(j.t, "x"), o = linea(j.t, "o");
    if (!x && !o && libres(j.t).length) return false;
    j.fin = true;
    if (x) S.puntos[0]++; if (o) S.puntos[1]++;
    pintarTablero(); quitarOpciones();
    if (x) { sonar(SND.gano); agregar("sys", "+1 VIDA"); }
    cola = cola.then(() => espera(900)); // tiempo para ver la jugada final
    decir([x ? "¡Me ganaste! (*) ¿Revancha?" : o ? v("Esta es mía :P Siempre hay una chance más. ¿Revancha?", "Esta es mía :P Siempre hay una oportunidad más. ¿Revancha?") : "Empate. ¿Desempatamos?"],
      [["Otra partida", "tateti"], ["Hablar con Alejandra", "lead"], ["Volver al menú", "menu"]]);
    return true;
  }
  function empezarJuego() {
    S.paso = -1; guardar();
    decir([v("Dale. Vos jugás con la X y arrancás.", "¡Vamos! Tú juegas con la X y empiezas.")]);
    cola = cola.then(() => { S.juego = { t: Array(9).fill(""), bot: false, fin: false }; armarTablero(); opciones(JUGANDO); });
  }
  function dejarJuego() {
    if (!S.juego) return;
    if (!S.juego.fin) { S.juego.fin = true; pintarTablero(); }
    S.juego = null; guardar();
  }

  /* ---------- Conversación ---------- */
  function ir(id) {
    dejarJuego();
    if (id === "tateti") return empezarJuego();
    if (id === "corregir") return decir(["¿Qué dato corregimos?"], [["Nombre", "dato:0"], ["Correo", "dato:1"], ["País", "dato:2"], ["Negocio", "dato:3"], ["Está todo bien", "resumen"]]);
    if (id === "resumen") return resumen();
    if (id.startsWith("dato:")) {
      S.paso = +id.slice(5); S.corrige = true; guardar();
      return decir([v("Escribilo de nuevo.", "Escríbelo de nuevo.")], [["Cancelar", "cancelar"]]);
    }
    if (id === "lead") { S.paso = 0; S.corrige = false; if (S.datos.nombre) delete S.datos.nombre; guardar(); return decir([PASOS[0][1]], [["Cancelar", "cancelar"]]); }
    if (id === "cancelar") { S.paso = -1; guardar(); return decir([v("Listo, no mandé nada.", "Listo, no envié nada.")], MENU); }
    if (id === "enviar") return mandar();
    const r = RESPUESTAS[id];
    S.paso = -1;
    if (r.nivel) S.datos.nivel = r.nivel;
    guardar();
    decir(r.texto, r.opciones || OPCIONES_NIVEL);
  }

  // "Hola, soy Ana" -> "Ana". Si solo saludó, devuelve vacío y el bot vuelve a preguntar
  function limpiarNombre(txt) {
    const saludo = /^(hola+|holis|buenas( tardes| noches)?|buen[oa]?s? d[ií]as?|buenos d[ií]as|qu[eé] tal|c[oó]mo (est[aá]s|va|and[aá]s)|hey|hi|hello)(?![\p{L}])[\s,.!¡¿?:;-]*/iu;
    const presenta = /^(yo )?(soy|me llamo|mi nombre es)\s+/i;
    let antes;
    txt = txt.replace(/^[\s¡¿]+/, "");
    do { antes = txt; txt = txt.replace(saludo, "").replace(presenta, ""); } while (txt !== antes);
    return /\p{L}/u.test(txt) ? txt.replace(/[\s,.!]+$/, "") : "";
  }

  const sinTildes = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¡!¿?.,]/g, "").trim();

  // Si escriben en vez de tocar un botón: "sí", "no" o el texto del botón
  function elegirEscribiendo(txt, ops) {
    const t = sinTildes(txt), lista = (ops || []).filter(o => !o[1].startsWith("url:"));
    const empieza = re => lista.find(o => re.test(sinTildes(o[0])));
    const igual = lista.find(o => sinTildes(o[0]) === t);
    if (igual) return igual;
    if (/^(si+|sip|dale|ok|okey|claro|listo|correcto|perfecto|esta bien|obvio)( |$)/.test(t)) return empieza(/^si( |$)/);
    if (/^no (se|entiendo|entendi)( |$)/.test(t)) return;
    if (/^(no|nop|nono|todavia no|aun no)( |$)/.test(t)) return empieza(/^(no|todavia no|corregir)( |$)/);
  }

  function resumen() {
    const d = S.datos;
    S.paso = PASOS.length; S.corrige = false; guardar();
    return decir([tx(v("Le mando esto", "Le envío esto")) + " a Alejandra:\n\nNombre: " + d.nombre + "\nCorreo: " + d.email + "\nPaís: " + d.pais + (d.nivel ? "\nNivel: " + d.nivel : "") + "\nNegocio: " + d.negocio + "\n\n¿Está bien?"], CONFIRMAR);
  }
  const CONFIRMAR = [[v("Sí, mandalo", "Sí, envíalo"), "enviar"], ["Corregir", "corregir"], ["Cancelar", "cancelar"], ["Política de privacidad", "url:privacidad.html"]];

  // No entendió: repite los mismos botones. A la segunda seguida, ofrece pasarle el mensaje a Alejandra
  function noEntendi(ops) {
    S.fallas = (S.fallas || 0) + 1; guardar();
    if (S.fallas >= 2 && !(S.juego && !S.juego.fin)) { S.fallas = 0; return ir("nose"); }
    decir([v("Perdón, no te entendí. Tocá uno de estos botones para seguir:", "Perdón, no te entendí. Toca uno de estos botones para seguir:")], ops && ops.length ? ops : MENU);
  }

  function recibir(txt, ops) {
    const elegida = elegirEscribiendo(txt, ops);
    if (elegida && !(S.paso >= 0 && S.paso < PASOS.length && elegida[1] !== "cancelar")) { S.fallas = 0; return ir(elegida[1]); }
    if (S.paso === PASOS.length) return decir([v("Todavía no lo mandé. Tocá uno de estos botones para seguir:", "Todavía no lo envié. Toca uno de estos botones para seguir:")], CONFIRMAR);
    if (S.paso >= 0 && S.paso < PASOS.length) {
      const campo = PASOS[S.paso][0];
      if (campo === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(txt))
        return decir([v("Ese correo no me cierra. Escribilo así: nombre@dominio.com", "Ese correo no parece válido. Escríbelo así: nombre@dominio.com")], [["Cancelar", "cancelar"]]);
      if (campo === "nombre") {
        txt = limpiarNombre(txt);
        if (!txt) return decir([v("¡Hola! :) ¿Y tu nombre? Así Alejandra sabe a quién responderle.", "¡Hola! :) ¿Y tu nombre? Así Alejandra sabe a quién responder.")], [["Cancelar", "cancelar"]]);
      }
      S.datos[campo] = txt; S.paso++; guardar();
      if (!S.corrige && S.paso < PASOS.length) return decir([PASOS[S.paso][1]], [["Cancelar", "cancelar"]]);
      return resumen();
    }
    const limpio = txt.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const hit = PALABRAS.find(p => p[0].test(limpio));
    if (hit) { S.fallas = 0; return ir(hit[1]); }
    noEntendi(ops);
  }

  async function mandar() {
    const d = S.datos;
    if (CONFIG.demo) { S.paso = -1; guardar(); return decir(["¡Listo! (*) En la web, este mensaje le llega a Alejandra. Como esto es una demo, no se envió nada."], MENU); }
    // script.js ya define GOOGLE_SCRIPT_URL: si cambia ahí, cambia acá
    const url = typeof GOOGLE_SCRIPT_URL !== "undefined" ? GOOGLE_SCRIPT_URL : CONFIG.endpoint;
    const cuerpo = new URLSearchParams({
      name: d.nombre, email: d.email,
      message: "[Chat web] País: " + d.pais + " | Nivel: " + (d.nivel || "sin definir") + " | " + d.negocio,
      lang: document.documentElement.lang || "es"
    });
    try {
      const respuesta = await fetch(url, { method: "POST", body: cuerpo });
      const datos = await respuesta.json();
      if (!datos.ok) throw new Error(datos.error || "sin confirmación");
      S.paso = -1; guardar();
      if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_name: "Chat 1UP" });
      decir(["¡Listo! (*) Ya salió tu mensaje. Alejandra te escribe a " + d.email + " dentro de 24 horas hábiles.",
        v("Ahora te llega un correo de confirmación. Si no lo ves, mirá en Spam o No deseado.", "Ahora te llega un correo de confirmación. Si no lo ves, revisa Spam o No deseado.")], MENU);
    } catch (e) {
      decir([tx(v("Uy, no pude mandarlo. Probá de nuevo o escribile directo a ", "No pude enviarlo. Inténtalo de nuevo o escríbele directamente a ")) + CONFIG.email + "."], [[v("Probar de nuevo", "Intentar de nuevo"), "enviar"], ["Volver al menú", "menu"]]);
    }
  }

  /* ---------- Acciones ---------- */
  
  function abrir(foco) {
    toast.hidden = true; boton.hidden = true; win.hidden = false; raiz.classList.add("open");
    const primera = !S.msgs.length;
    S.abierto = true; S.aviso = true; guardar(); bajar();
    if (foco) { sonar(SND.login); if (matchMedia("(hover:hover)").matches) input.focus({ preventScroll: true }); else min.focus({ preventScroll: true }); }
    if (primera) ir("inicio");
  }
  function cerrar() {
    win.hidden = true; boton.hidden = false; raiz.classList.remove("open"); S.abierto = false; guardar(); boton.focus({ preventScroll: true });
  }
  function sacudir() {
    win.classList.remove("c1-shake"); void win.offsetWidth; win.classList.add("c1-shake"); sonar(SND.zumbido);
  }
  let ultimoZumbido = 0;
  function zumbido() {
    if (Date.now() - ultimoZumbido < 5000) return agregarAntes(v("No podés mandar zumbidos tan seguido.", "No puedes enviar zumbidos tan seguido."));
    ultimoZumbido = Date.now();
    agregarAntes(v("Mandaste un zumbido.", "Enviaste un zumbido.")); sacudir();
    const ops = S.opts;
    cola = cola.then(async () => { await espera(1300); agregarAntes(BOT + tx(v(" te mandó", " te envió")) + " un zumbido."); sacudir(); });
    decir([v("¡Ey, estoy acá! :P", "¡Hey, aquí estoy! :P")], ops);
  }
  // Mensajes del sistema: quedan arriba de los botones de respuesta
  function agregarAntes(txt) {
    agregar("sys", txt);
    const o = log.querySelector(".c1-opts"); if (o) { log.append(o); bajar(); }
  }
  function pintarSonido() { bSon.textContent = "Sonido: " + (sonido ? "sí" : "no"); bSon.setAttribute("aria-pressed", String(sonido)); }
  function emoticones(ver) { panel.hidden = !ver; bEmo.setAttribute("aria-expanded", String(ver)); }

  Object.keys(EMO).forEach(k => {
    const b = el("button"); b.append(pixel(EMO[k][1])); b.setAttribute("aria-label", EMO[k][0]); b.title = k;
    b.addEventListener("click", () => { input.value += (input.value && !input.value.endsWith(" ") ? " " : "") + k + " "; emoticones(false); input.focus(); });
    panel.append(b);
  });

  boton.addEventListener("click", () => abrir(true));
  tOpen.addEventListener("click", () => abrir(true));
  tX.addEventListener("click", () => { toast.hidden = true; });
  min.addEventListener("click", cerrar);
  bEmo.addEventListener("click", () => emoticones(panel.hidden));
  bZum.addEventListener("click", zumbido);
  bSon.addEventListener("click", () => {
    sonido = !sonido; pintarSonido(); sonar(SND.msg);
    try { localStorage.setItem(CLAVE + "-sonido", sonido ? "si" : "no"); } catch (e) {}
  });
  win.addEventListener("keydown", e => { if (e.key === "Escape") { if (!panel.hidden) emoticones(false); else cerrar(); } });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const t = input.value.trim(); if (!t) return;
    const ops = S.opts;
    input.value = ""; emoticones(false); quitarOpciones(); agregar("yo", t); recibir(t, ops);
  });

  function textosFijos() {
    boton.lastChild.textContent = tx(v("Chateá con 1UP", "Chatea con 1UP"));
    info.querySelector("em").textContent = tx(v("siempre hay una chance de subir de nivel", "siempre hay una oportunidad de subir de nivel"));
    input.placeholder = tx(v("Escribí tu mensaje", "Escribe tu mensaje"));
  }

  function iniciar() {
    textosFijos();
    // Si la persona elige otro país en el formulario, el chat también cambia
    new MutationObserver(textosFijos).observe(document.documentElement, { attributes: true, attributeFilter: ["data-pais"] });
    document.body.append(raiz); pintarSonido();
    S.msgs.forEach(pintar);
    if (S.juego && S.juego.fin) S.juego = null;
    if (S.juego) { armarTablero(); if (S.juego.bot) turnoBot(); }
    if (S.msgs.length) opciones(S.opts || (S.paso >= 0 ? [["Cancelar", "cancelar"]] : MENU));
    if (S.abierto && innerWidth > 520 || CONFIG.abrir) abrir(false);
    else if (!S.aviso) setTimeout(() => { if (win.hidden) { toast.hidden = false; S.aviso = true; guardar(); sonar(SND.login); setTimeout(() => { toast.hidden = true; }, 9000); } }, CONFIG.aviso);
  }
  if (document.body) iniciar(); else document.addEventListener("DOMContentLoaded", iniciar);
})();