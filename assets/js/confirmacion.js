// Confirmación de pedido — CENTINEL Shop
// Lee el último pedido simulado guardado por checkout.js en localStorage
// bajo la llave "centinel_last_order" y lo muestra al cliente.
import { formatPrice } from "./data/products.js";

const LAST_ORDER_KEY = "centinel_last_order";
const confirmationContent = document.querySelector("#confirmation-content");

const readLastOrder = () => {
  try {
    return JSON.parse(localStorage.getItem(LAST_ORDER_KEY));
  } catch {
    return null;
  }
};

const renderNoOrder = () => {
  document.title = "Sin pedidos recientes | CENTINEL Shop";
  confirmationContent.innerHTML = `
    <div class="not-found">
      <p class="eyebrow">CENTINEL Shop / Aviso</p>
      <h1>No hay un pedido reciente para mostrar</h1>
      <p>Todavía no completaste ninguna compra en esta sesión, o la información ya no está disponible.</p>
      <a class="button" href="catalogo.html">Ir al catálogo <span aria-hidden="true">&rarr;</span></a>
    </div>
  `;
};

const renderOrder = (order) => {
  document.title = `Pedido ${order.numero} confirmado | CENTINEL Shop`;
  const fecha = new Date(order.fecha).toLocaleString("es-CR", {
    dateStyle: "long",
    timeStyle: "short"
  });

  confirmationContent.innerHTML = `
    <div class="confirmation">
      <span class="confirmation__badge">Compra realizada correctamente</span>
      <p class="eyebrow">Número de pedido</p>
      <p id="confirmation-order-number" class="confirmation__order-number"></p>
      <p>Gracias, <span id="customer-name"></span> <span id="customer-last-name"></span>. Tu pedido fue confirmado el <span id="confirmation-date"></span>.</p>

      <div class="confirmation__details">
        <div class="confirmation__block">
          <h2>Productos</h2>
          <ul id="confirmation-items"></ul>
        </div>

        <div class="confirmation__block">
          <h2>Totales</h2>
          <ul>
            <li><span>Subtotal</span><span id="confirmation-subtotal"></span></li>
            <li><span>Envío</span><span id="confirmation-shipping"></span></li>
            <li><span><strong>Total</strong></span><span><strong id="confirmation-total"></strong></span></li>
          </ul>
        </div>

        <div class="confirmation__block">
          <h2>Pago y entrega</h2>
          <ul>
            <li><span>Método de pago</span><span id="confirmation-payment"></span></li>
            <li><span>Método de entrega</span><span id="confirmation-delivery"></span></li>
            <li><span>Tiempo estimado</span><span id="confirmation-estimate"></span></li>
          </ul>
        </div>

        <div class="confirmation__block">
          <h2>Dirección de entrega</h2>
          <ul>
            <li><span>Contacto</span><span id="confirmation-contact"></span></li>
            <li><span>Ubicación</span><span id="confirmation-location"></span></li>
            <li><span>Dirección</span><span id="confirmation-address"></span></li>
          </ul>
        </div>
      </div>

      <div class="confirmation__actions">
        <a class="button" href="catalogo.html">Seguir comprando <span aria-hidden="true">&rarr;</span></a>
        <a class="button button--secondary" href="index.html">Volver al inicio</a>
        <button id="download-receipt" class="button button--secondary" type="button">Guardar comprobante PDF</button>
      </div>
    </div>
  `;

  const setText = (id, value) => {
    document.querySelector(`#${id}`).textContent = String(value ?? "");
  };

  setText("confirmation-order-number", order.numero);
  setText("customer-name", order.cliente.nombre);
  setText("customer-last-name", order.cliente.apellidos);
  setText("confirmation-date", fecha);
  setText("confirmation-subtotal", formatPrice(order.subtotal));
  setText("confirmation-shipping", formatPrice(order.envio));
  setText("confirmation-total", formatPrice(order.total));
  setText("confirmation-payment", order.metodoPago);
  setText("confirmation-delivery", order.entrega.metodo);
  setText("confirmation-estimate", order.entrega.estimado);
  setText("confirmation-contact", `${order.cliente.telefono} · ${order.cliente.email}`);
  setText("confirmation-location", `${order.cliente.canton}, ${order.cliente.provincia}`);
  setText("confirmation-address", order.cliente.direccion);

  const itemsList = document.querySelector("#confirmation-items");
  order.items.forEach((item) => {
    const listItem = document.createElement("li");
    const itemLabel = document.createElement("span");
    const itemName = document.createTextNode(`${item.nombre} `);
    const itemQuantity = document.createElement("small");
    const itemSubtotal = document.createElement("span");

    itemQuantity.textContent = `(x${item.cantidad})`;
    itemSubtotal.textContent = formatPrice(item.subtotal);
    itemLabel.append(itemName, itemQuantity);
    listItem.append(itemLabel, itemSubtotal);
    itemsList.appendChild(listItem);
  });
};

const order = readLastOrder();
if (order && order.numero) {
  renderOrder(order);
} else {
  renderNoOrder();
}

document.querySelector("#download-receipt")?.addEventListener("click", () => window.print());
