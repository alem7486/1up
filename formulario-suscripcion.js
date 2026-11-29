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
    if (honey && honey.value) { setStatus('¡Listo, gracias!', 'success'); form.reset(); return; }

    if (name && !name.value) {
      setStatus('Por favor, escribí tu nombre.', 'error');
      name.focus(); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) {
      setStatus('Por favor, escribí un correo válido.', 'error');
      email.focus(); return;
    }
    if (consent && !consent.checked) {
      setStatus('Necesito tu confirmación para poder escribirte.', 'error');
      consent.focus(); return;
    }
    if (!SUBSCRIBE_URL) {
      setStatus('El formulario todavía no está conectado.', 'error');
      return;
    }

    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = 'Enviando...';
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
      setStatus('¡Bienvenida/o a la partida! Gracias por sumarte. 🎮', 'success');
      form.reset();
      if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'Newsletter 1UP' });
    } catch (error) {
      setStatus('No se pudo completar la suscripción. Probá de nuevo en un momento.', 'error');
      console.error('Suscripción 1UP:', error);
    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  });
})();
