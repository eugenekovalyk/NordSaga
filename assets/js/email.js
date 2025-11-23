(function () {
  const form = document.getElementById("contactForm");
  if (!form) return;
  async function sendEmail(payload) {
    const S = window.AURORA_EMAILJS_SERVICE_ID,
      T = window.AURORA_EMAILJS_TEMPLATE_ID,
      P = window.AURORA_EMAILJS_PUBLIC_KEY;
    if (window.emailjs && S && T && P) {
      try {
        emailjs.init(P);
        await emailjs.send(S, T, payload);
        return true;
      } catch (e) {
        console.warn("EmailJS error", e);
      }
    }
    const to = "kovalike7@gmail.com";
    const subject = encodeURIComponent("Запит з сайту Aurora");
    const body = encodeURIComponent(
      Object.entries(payload)
        .map(([k, v]) => `${k}: ${v}`)
        .join("")
    );
    location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    return true;
  }
  const dlg = document.getElementById("formDialog");
  if (dlg) {
    const orig = dlg.showModal?.bind(dlg);
    if (orig) {
      dlg.showModal = async function () {
        try {
          const d = Object.fromEntries(new FormData(form).entries());
          await sendEmail({
            Ім_я: d.name || "",
            Email: d.email || "",
            Телефон: d.phone || "",
            Фільм: d.movie || "",
            Дата: d.date || "",
            Час: d.time || "",
            Квитків: d.tickets || "",
            Коментар: d.message || "",
          });
        } catch (e) {
          console.warn("Send email failed", e);
        }
        return orig();
      };
    }
  }
})();
