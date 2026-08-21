// Página de contacto — CENTINEL Shop
// Formulario validado en el cliente; no se conecta a ningún backend.
const form = document.querySelector("#contact-form");
const notification = document.querySelector("#contact-notification");

const showNotification = (message, type = "success") => {
  notification.textContent = message;
  notification.className = `cart-notification cart-notification--${type}`;
  notification.hidden = false;
  notification.scrollIntoView({ behavior: "smooth", block: "nearest" });
};

const setFieldError = (fieldName, message) => {
  const errorEl = document.querySelector(`#error-${fieldName}`);
  const wrapper = document.querySelector(`[data-field="${fieldName}"]`);
  if (errorEl) errorEl.textContent = message || "";
  if (wrapper) wrapper.classList.toggle("form-field--error", Boolean(message));
};

const validators = {
  nombre: (value) => value.trim().length >= 2 ? "" : "Ingresá tu nombre.",
  correo: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? "" : "Ingresá un correo electrónico válido.",
  asunto: (value) => value.trim().length >= 3 ? "" : "Ingresá un asunto para tu consulta.",
  mensaje: (value) => value.trim().length >= 10 ? "" : "Escribí un mensaje con más detalle (mínimo 10 caracteres)."
};

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const values = {
    nombre: document.querySelector("#nombre").value,
    correo: document.querySelector("#correo").value,
    asunto: document.querySelector("#asunto").value,
    mensaje: document.querySelector("#mensaje").value
  };

  const errors = {};
  Object.entries(validators).forEach(([field, validate]) => {
    const message = validate(values[field]);
    setFieldError(field, message);
    if (message) errors[field] = message;
  });

  if (Object.keys(errors).length > 0) {
    showNotification("Revisá los campos marcados antes de enviar tu consulta.", "warning");
    const firstErrorField = document.querySelector(".form-field--error input, .form-field--error textarea");
    firstErrorField?.focus();
    return;
  }

  showNotification("¡Tu consulta fue enviada correctamente! Te responderemos a la brevedad.");
  form.reset();
});
