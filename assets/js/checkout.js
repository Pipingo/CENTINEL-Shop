// Checkout simulado — CENTINEL Shop
// No se conecta a ningún banco, tarjeta real, API de pago ni SINPE real.
// Los métodos de pago son únicamente una simulación con fines académicos.
import { formatPrice } from "./data/products.js";
import { readCart, clearCart, getSubtotal, getShipping, getTotal, getAvailableStock, reserveStock } from "./cartStore.js";
import { SHIPPING_METHOD, SHIPPING_ESTIMATE } from "./shipping.js";

const ORDER_SEQ_KEY = "centinel_order_seq";
const LAST_ORDER_KEY = "centinel_last_order";

const checkoutContent = document.querySelector("#checkout-content");
const notification = document.querySelector("#checkout-notification");

// Provincias y algunos cantones representativos de Costa Rica.
// Se usa una lista simplificada: suficiente para validar la selección
// sin depender de un servicio externo.
const PROVINCIAS = {
  "San José": ["San José centro", "Escazú", "Desamparados", "Puriscal", "Tarrazú", "Aserrí", "Mora", "Goicoechea", "Santa Ana", "Alajuelita", "Vázquez de Coronado", "Tibás", "Moravia", "Montes de Oca", "Curridabat", "Pérez Zeledón"],
  "Alajuela": ["Alajuela centro", "San Ramón", "Grecia", "San Mateo", "Atenas", "Naranjo", "Palmares", "Poás", "Orotina", "San Carlos", "Zarcero", "Sarchí", "Upala", "Los Chiles", "Guatuso"],
  "Cartago": ["Cartago centro", "Paraíso", "La Unión", "Jiménez", "Turrialba", "Alvarado", "Oreamuno", "El Guarco"],
  "Heredia": ["Heredia centro", "Barva", "Santo Domingo", "Santa Bárbara", "San Rafael", "San Isidro", "Belén", "Flores", "San Pablo", "Sarapiquí"],
  "Guanacaste": ["Liberia", "Nicoya", "Santa Cruz", "Bagaces", "Carrillo", "Cañas", "Abangares", "Tilarán", "Nandayure", "La Cruz", "Hojancha"],
  "Puntarenas": ["Puntarenas centro", "Esparza", "Buenos Aires", "Montes de Oro", "Osa", "Quepos", "Golfito", "Coto Brus", "Parrita", "Corredores", "Garabito"],
  "Limón": ["Limón centro", "Pococí", "Siquirres", "Talamanca", "Matina", "Guácimo"]
};

const showNotification = (message, type = "success") => {
  notification.textContent = message;
  notification.className = `cart-notification cart-notification--${type}`;
  notification.hidden = false;
  notification.scrollIntoView({ behavior: "smooth", block: "nearest" });
  window.setTimeout(() => {
    notification.hidden = true;
  }, 4000);
};

const renderEmptyCheckout = () => {
  checkoutContent.innerHTML = `
    <div class="empty-state">
      <p>Todavía no tenés productos en el carrito, así que no es posible continuar con el pago.</p>
      <a class="button" href="catalogo.html">Ver catálogo <span aria-hidden="true">&rarr;</span></a>
    </div>
  `;
};

const renderOrderSummary = (cart) => {
  const subtotal = getSubtotal(cart);
  const shipping = getShipping(cart);
  const total = getTotal(cart);

  return `
    <aside class="order-summary" aria-label="Resumen del pedido">
      <h2>Resumen del pedido</h2>
      <div class="order-summary__items">
        ${cart.map((item) => `
          <div class="order-summary__item">
            <span>${item.nombre}<small>${item.cantidad} x ${formatPrice(item.precio)}</small></span>
            <span>${formatPrice(item.precio * item.cantidad)}</span>
          </div>
        `).join("")}
      </div>
      <div class="order-summary__row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
      <div class="order-summary__row"><span>${SHIPPING_METHOD}</span><span>${formatPrice(shipping)}</span></div>
      <div class="order-summary__row order-summary__row--total"><span>Total</span><span>${formatPrice(total)}</span></div>
      <p class="payment-note"><a class="text-link" href="carrito.html">Editar carrito &rarr;</a></p>
    </aside>
  `;
};

const renderProvinciaOptions = () => Object.keys(PROVINCIAS)
  .map((provincia) => `<option value="${provincia}">${provincia}</option>`)
  .join("");

const renderCheckoutForm = (cart) => {
  const shipping = getShipping(cart);

  checkoutContent.innerHTML = `
    <div class="purchase-layout">
      <form id="checkout-form" novalidate>
        <div class="form-grid">
          <label class="form-field" data-field="nombre">
            <span>Nombre</span>
            <input type="text" id="nombre" autocomplete="given-name">
            <span class="form-error-message" id="error-nombre"></span>
          </label>
          <label class="form-field" data-field="apellidos">
            <span>Apellidos</span>
            <input type="text" id="apellidos" autocomplete="family-name">
            <span class="form-error-message" id="error-apellidos"></span>
          </label>
          <label class="form-field" data-field="email">
            <span>Correo electrónico</span>
            <input type="email" id="email" autocomplete="email">
            <span class="form-error-message" id="error-email"></span>
          </label>
          <label class="form-field" data-field="telefono">
            <span>Teléfono</span>
            <input type="tel" id="telefono" placeholder="8888-8888" autocomplete="tel">
            <span class="form-error-message" id="error-telefono"></span>
          </label>
          <label class="form-field" data-field="provincia">
            <span>Provincia</span>
            <select id="provincia">
              <option value="">Seleccioná una provincia</option>
              ${renderProvinciaOptions()}
            </select>
            <span class="form-error-message" id="error-provincia"></span>
          </label>
          <label class="form-field" data-field="canton">
            <span>Cantón</span>
            <select id="canton" disabled>
              <option value="">Seleccioná primero una provincia</option>
            </select>
            <span class="form-error-message" id="error-canton"></span>
          </label>
          <label class="form-field form-field--full" data-field="direccion">
            <span>Dirección exacta</span>
            <textarea id="direccion" placeholder="Barrio, calle, número de casa, punto de referencia"></textarea>
            <span class="form-error-message" id="error-direccion"></span>
          </label>
        </div>

        <div class="delivery-info">
          <h2>Entrega</h2>
          <dl>
            <dt>Método</dt><dd>${SHIPPING_METHOD}</dd>
            <dt>Costo de envío</dt><dd>${formatPrice(shipping)}</dd>
            <dt>Tiempo estimado</dt><dd>${SHIPPING_ESTIMATE}</dd>
          </dl>
        </div>

        <div data-field="metodoPago">
          <h2>Método de pago</h2>
          <div class="payment-methods">
            <label class="payment-method"><input type="radio" name="metodoPago" value="tarjeta" id="pago-tarjeta">Tarjeta</label>
            <label class="payment-method"><input type="radio" name="metodoPago" value="sinpe" id="pago-sinpe">SINPE Móvil</label>
          </div>
          <span class="form-error-message" id="error-metodoPago"></span>

          <div id="panel-tarjeta" class="payment-details" hidden>
            <div class="form-grid">
              <label class="form-field form-field--full" data-field="tarjetaNumero">
                <span>Número de tarjeta (simulado)</span>
                <input type="text" id="tarjetaNumero" inputmode="numeric" placeholder="0000 0000 0000 0000" maxlength="19">
                <span class="form-error-message" id="error-tarjetaNumero"></span>
              </label>
              <label class="form-field" data-field="tarjetaVencimiento">
                <span>Vencimiento (MM/AA)</span>
                <input type="text" id="tarjetaVencimiento" placeholder="MM/AA" maxlength="5">
                <span class="form-error-message" id="error-tarjetaVencimiento"></span>
              </label>
              <label class="form-field" data-field="tarjetaCvv">
                <span>CVV (simulado)</span>
                <input type="text" id="tarjetaCvv" inputmode="numeric" maxlength="4">
                <span class="form-error-message" id="error-tarjetaCvv"></span>
              </label>
            </div>
            <p class="payment-note">Pago 100% simulado con fines académicos. No se procesan pagos reales ni se almacena información bancaria.</p>
          </div>

          <div id="panel-sinpe" class="payment-details" hidden>
            <div class="form-grid">
              <label class="form-field form-field--full" data-field="sinpeNumero">
                <span>Número SINPE Móvil (simulado)</span>
                <input type="text" id="sinpeNumero" inputmode="numeric" placeholder="8888-8888" maxlength="9">
                <span class="form-error-message" id="error-sinpeNumero"></span>
              </label>
            </div>
            <p class="payment-note">Pago 100% simulado con fines académicos. No se procesan transacciones reales.</p>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="button">Confirmar compra <span aria-hidden="true">&rarr;</span></button>
        </div>
      </form>

      ${renderOrderSummary(cart)}
    </div>
  `;
};

const setFieldError = (fieldName, message) => {
  const errorEl = document.querySelector(`#error-${fieldName}`);
  const wrapper = document.querySelector(`[data-field="${fieldName}"]`);
  if (errorEl) errorEl.textContent = message || "";
  if (wrapper) wrapper.classList.toggle("form-field--error", Boolean(message));
};

const clearAllErrors = (fieldNames) => fieldNames.forEach((field) => setFieldError(field, ""));

const validators = {
  nombre: (value) => /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü' -]{2,60}$/.test(value.trim())
    ? "" : "Ingresá un nombre válido (mínimo 2 letras).",
  apellidos: (value) => /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü' -]{2,60}$/.test(value.trim())
    ? "" : "Ingresá los apellidos (mínimo 2 letras).",
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
    ? "" : "Ingresá un correo electrónico válido.",
  telefono: (value) => /^(\+?506)?[2-8]\d{7}$/.test(value.replace(/[\s-]/g, ""))
    ? "" : "Ingresá un teléfono válido de 8 dígitos (ej. 8888-8888).",
  provincia: (value) => value ? "" : "Seleccioná una provincia.",
  canton: (value) => value ? "" : "Seleccioná un cantón.",
  direccion: (value) => value.trim().length >= 10 ? "" : "Describí la dirección con más detalle (mínimo 10 caracteres).",
  metodoPago: (value) => value ? "" : "Seleccioná un método de pago."
};

const validatePaymentDetails = (metodoPago, values) => {
  const errors = {};
  if (metodoPago === "tarjeta") {
    const numero = values.tarjetaNumero.replace(/\s/g, "");
    if (!/^\d{13,19}$/.test(numero)) errors.tarjetaNumero = "Ingresá un número de tarjeta simulado válido (13 a 19 dígitos).";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.tarjetaVencimiento.trim())) errors.tarjetaVencimiento = "Usá el formato MM/AA.";
    if (!/^\d{3,4}$/.test(values.tarjetaCvv.trim())) errors.tarjetaCvv = "Ingresá un CVV simulado de 3 o 4 dígitos.";
  } else if (metodoPago === "sinpe") {
    const numero = values.sinpeNumero.replace(/[\s-]/g, "");
    if (!/^[2-8]\d{7}$/.test(numero)) errors.sinpeNumero = "Ingresá un número SINPE simulado válido de 8 dígitos.";
  }
  return errors;
};

const generateOrderNumber = () => {
  const year = new Date().getFullYear();
  const current = Number(localStorage.getItem(ORDER_SEQ_KEY)) || 1000;
  const next = current >= 9999 ? 1000 : current + 1;
  localStorage.setItem(ORDER_SEQ_KEY, String(next));
  return `CNT-${year}-${String(next).padStart(4, "0")}`;
};

const wireCheckoutForm = () => {
  const form = document.querySelector("#checkout-form");
  const provinciaSelect = document.querySelector("#provincia");
  const cantonSelect = document.querySelector("#canton");
  const panelTarjeta = document.querySelector("#panel-tarjeta");
  const panelSinpe = document.querySelector("#panel-sinpe");
  const baseFields = ["nombre", "apellidos", "email", "telefono", "provincia", "canton", "direccion", "metodoPago"];

  provinciaSelect.addEventListener("change", () => {
    const provincia = provinciaSelect.value;
    const cantones = PROVINCIAS[provincia] || [];
    cantonSelect.disabled = cantones.length === 0;
    cantonSelect.innerHTML = cantones.length
      ? `<option value="">Seleccioná un cantón</option>${cantones.map((canton) => `<option value="${canton}">${canton}</option>`).join("")}`
      : `<option value="">Seleccioná primero una provincia</option>`;
    setFieldError("provincia", "");
    setFieldError("canton", "");
  });

  form.addEventListener("change", (event) => {
    if (event.target.name === "metodoPago") {
      panelTarjeta.hidden = event.target.value !== "tarjeta";
      panelSinpe.hidden = event.target.value !== "sinpe";
      setFieldError("metodoPago", "");
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const cart = readCart();
    if (cart.length === 0) {
      showNotification("Tu carrito quedó vacío. Agregá productos antes de continuar.", "warning");
      renderCheckout();
      return;
    }

    const values = {
      nombre: document.querySelector("#nombre").value,
      apellidos: document.querySelector("#apellidos").value,
      email: document.querySelector("#email").value,
      telefono: document.querySelector("#telefono").value,
      provincia: provinciaSelect.value,
      canton: cantonSelect.value,
      direccion: document.querySelector("#direccion").value,
      metodoPago: form.querySelector('input[name="metodoPago"]:checked')?.value || "",
      tarjetaNumero: document.querySelector("#tarjetaNumero")?.value || "",
      tarjetaVencimiento: document.querySelector("#tarjetaVencimiento")?.value || "",
      tarjetaCvv: document.querySelector("#tarjetaCvv")?.value || "",
      sinpeNumero: document.querySelector("#sinpeNumero")?.value || ""
    };

    clearAllErrors([...baseFields, "tarjetaNumero", "tarjetaVencimiento", "tarjetaCvv", "sinpeNumero"]);

    const errors = {};
    baseFields.forEach((field) => {
      const message = validators[field](values[field]);
      if (message) errors[field] = message;
    });
    Object.assign(errors, validatePaymentDetails(values.metodoPago, values));

    if (Object.keys(errors).length > 0) {
      Object.entries(errors).forEach(([field, message]) => setFieldError(field, message));
      showNotification("Revisá los campos marcados antes de continuar.", "warning");
      const firstErrorField = document.querySelector(".form-field--error input, .form-field--error select, .form-field--error textarea");
      firstErrorField?.focus();
      return;
    }

    const unavailableItem = cart.find((item) => item.cantidad > getAvailableStock(item));
    if (unavailableItem) {
      showNotification(`No hay suficiente stock de "${unavailableItem.nombre}".`, "warning");
      return;
    }

    const subtotal = getSubtotal(cart);
    const shipping = getShipping(cart);
    const total = getTotal(cart);

    const order = {
      numero: generateOrderNumber(),
      fecha: new Date().toISOString(),
      cliente: {
        nombre: values.nombre.trim(),
        apellidos: values.apellidos.trim(),
        email: values.email.trim(),
        telefono: values.telefono.trim(),
        provincia: values.provincia,
        canton: values.canton,
        direccion: values.direccion.trim()
      },
      // Solo se guarda el método elegido, nunca datos de tarjeta o SINPE.
      metodoPago: values.metodoPago === "tarjeta" ? "Tarjeta (simulado)" : "SINPE Móvil (simulado)",
      entrega: { metodo: SHIPPING_METHOD, costo: shipping, estimado: SHIPPING_ESTIMATE },
      items: cart.map((item) => ({
        id: item.id,
        nombre: item.nombre,
        precio: item.precio,
        cantidad: item.cantidad,
        subtotal: item.precio * item.cantidad
      })),
      subtotal,
      envio: shipping,
      total
    };

    const stockError = reserveStock(cart);
    if (stockError) {
      showNotification(`No hay suficiente stock de "${stockError.nombre}".`, "warning");
      return;
    }

    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    clearCart();
    window.location.href = "confirmacion.html";
  });
};

const renderCheckout = () => {
  const cart = readCart();
  if (cart.length === 0) {
    renderEmptyCheckout();
    return;
  }
  renderCheckoutForm(cart);
  wireCheckoutForm();
};

renderCheckout();
