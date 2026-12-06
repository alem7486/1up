/* =========================================================
   Suscripción a la lista de 1UP (banda .sub-band).
   Mismo patrón que formulario-blog.js: POST no-cors a Google
   Apps Script. Mandamos type="subscribe" para separar los
   suscriptores de los mensajes de contacto.

   SUBSCRIBE_URL apunta, por defecto, al MISMO Apps Script que
   ya usás en el formulario de contacto/blog, así captura desde
   el primer día. Si querés mandarlos a otra pestaña del Sheet o
   a una herramienta de email (Mailchimp, Brevo, MailerLite),
   cambiá esta URL.
   ========================================================= */
(() => {
  const SUBSCRIBE_URL = "https://script.google.com/macros/s/AKfycbyFVd72f5Qmi12w6ap_3tSgYTinJw1nOeNSZg_NLmDxSFk5Xj1OjqWIRH9UxDmF220D/exec";

  const form = document.getElementById('sub-form');
  if (!form) return;

  // Textos según el idioma de la página
  const T = document.documentElement.lang === 'en' ? {
    listo: 'All set, thanks!', nombre: 'Please enter your name.', correo: 'Please enter a valid email.',
    consentimiento: 'I need your confirmation to be able to email you.', sinConectar: "The form isn't connected yet.",
    enviando: 'Sending...', bienvenida: 'Welcome to the game! Thanks for joining. 🎮', error: "The subscription couldn't be completed. Please try again in a moment."
  } : {
    listo: '¡Listo, gracias!', nombre: 'Por favor, escribí tu nombre.', correo: 'Por favor, escribí un correo válido.',
    consentimiento: 'Necesito tu confirmación para poder escribirte.', sinConectar: 'El formulario todavía no está conectado.',
    enviando: 'Enviando...', bienvenida: '¡Bienvenida/o a la partida! Gracias por sumarte. 🎮', error: 'No se pudo completar la suscripción. Probá de nuevo en un momento.'
  };

  const button  = document.getElementById('sub-button');
  const status  = document.getElementById('sub-status');
  const email   = form.querySelector('[name="email"]');
  const name    = form.querySelector('[name="name"]');    // requerido
  const consent = form.querySelector('[name="consent"]'); // opcional
  const honey   = form.querySelector('[name="website"]'); // honeypot

  const setStatus = (msg, type = '') => {
    status.className = 'form-status' + (type ? ' ' + type : '');
    status.textContent = msg;
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;

    if (name) name.value = name.value.trim();
    email.value = email.value.trim();

    // Anti-spam: si el honeypot viene lleno, cortamos en silencio.
    if (honey && honey.value) { setStatus(T.listo, 'success'); form.reset(); return; }

    if (name && !name.value) {
      setStatus(T.nombre, 'error');
      name.focus(); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) {
      setStatus(T.correo, 'error');
      email.focus(); return;
    }
    if (consent && !consent.checked) {
      setStatus(T.consentimiento, 'error');
      consent.focus(); return;
    }
    if (!SUBSCRIBE_URL) {
      setStatus(T.sinConectar, 'error');
      return;
    }

    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = T.enviando;
    setStatus('');

    const params = new URLSearchParams();
    params.set('type', 'subscribe');
    params.set('name', name ? name.value : '');
    params.set('email', email.value);
    params.set('lang', document.documentElement.lang || 'es');

    try {
      await fetch(SUBSCRIBE_URL, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      });
      setStatus(T.bienvenida, 'success');
      form.reset();
      if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'Newsletter 1UP' });
    } catch (error) {
      setStatus(T.error, 'error');
      console.error('Suscripción 1UP:', error);
    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  });
})();
