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
      <p class="confirmation__order-number">${order.numero}</p>
      <p>Gracias, ${order.cliente.nombre} ${order.cliente.apellidos}. Tu pedido fue confirmado el ${fecha}.</p>

      <div class="confirmation__details">
        <div class="confirmation__block">
          <h2>Productos</h2>
          <ul>
            ${order.items.map((item) => `
              <li><span>${item.nombre} <small>(x${item.cantidad})</small></span><span>${formatPrice(item.subtotal)}</span></li>
            `).join("")}
          </ul>
        </div>

        <div class="confirmation__block">
          <h2>Totales</h2>
          <ul>
            <li><span>Subtotal</span><span>${formatPrice(order.subtotal)}</span></li>
            <li><span>Envío</span><span>${formatPrice(order.envio)}</span></li>
            <li><span><strong>Total</strong></span><span><strong>${formatPrice(order.total)}</strong></span></li>
          </ul>
        </div>

        <div class="confirmation__block">
          <h2>Pago y entrega</h2>
          <ul>
            <li><span>Método de pago</span><span>${order.metodoPago}</span></li>
            <li><span>Método de entrega</span><span>${order.entrega.metodo}</span></li>
            <li><span>Tiempo estimado</span><span>${order.entrega.estimado}</span></li>
          </ul>
        </div>

        <div class="confirmation__block">
          <h2>Dirección de entrega</h2>
          <ul>
            <li><span>Contacto</span><span>${order.cliente.telefono} · ${order.cliente.email}</span></li>
            <li><span>Ubicación</span><span>${order.cliente.canton}, ${order.cliente.provincia}</span></li>
            <li><span>Dirección</span><span>${order.cliente.direccion}</span></li>
          </ul>
        </div>
      </div>

      <div class="confirmation__actions">
        <a class="button" href="catalogo.html">Seguir comprando <span aria-hidden="true">&rarr;</span></a>
        <a class="button button--secondary" href="index.html">Volver al inicio</a>
      </div>
    </div>
  `;
};

const order = readLastOrder();
if (order && order.numero) {
  renderOrder(order);
} else {
  renderNoOrder();
}
