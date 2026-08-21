// Carrito de compras — CENTINEL Shop
// Lee y escribe la llave "centinel_cart" en localStorage, la misma que usa
// producto.js (parte de Edward) al presionar "Agregar al carrito". No se
// modifica esa lógica: este archivo solo consume y actualiza los mismos datos.
import { formatPrice } from "./data/products.js";
import {
  readCart,
  saveCart,
  getAvailableStock,
  getSubtotal,
  getShipping,
  getTotal
} from "./cartStore.js";
import { SHIPPING_METHOD } from "./shipping.js";

const cartContent = document.querySelector("#cart-content");
const notification = document.querySelector("#cart-notification");

const showNotification = (message, type = "success") => {
  notification.textContent = message;
  notification.className = `cart-notification cart-notification--${type}`;
  notification.hidden = false;
  window.setTimeout(() => {
    notification.hidden = true;
  }, 3200);
};

const renderEmptyState = () => {
  cartContent.innerHTML = `
    <div class="empty-state">
      <p>Tu carrito está vacío por ahora.</p>
      <a class="button" href="catalogo.html">Ver catálogo <span aria-hidden="true">&rarr;</span></a>
    </div>
  `;
};

const renderCartItem = (item) => {
  const stock = getAvailableStock(item);
  const atMax = item.cantidad >= stock;
  const atMin = item.cantidad <= 1;
  return `
    <article class="cart-item" data-id="${item.id}">
      <div class="cart-item__image"><img src="${item.imagen}" alt="${item.nombre}" loading="lazy"></div>
      <div class="cart-item__info">
        <h2>${item.nombre}</h2>
        <p>${formatPrice(item.precio)} c/u</p>
      </div>
      <div class="quantity-control" aria-label="Cantidad de ${item.nombre}">
        <button type="button" data-action="decrease" data-id="${item.id}" ${atMin ? "disabled" : ""} aria-label="Disminuir cantidad">-</button>
        <output>${item.cantidad}</output>
        <button type="button" data-action="increase" data-id="${item.id}" ${atMax ? "disabled" : ""} aria-label="Aumentar cantidad">+</button>
      </div>
      <strong class="cart-item__subtotal">${formatPrice(item.precio * item.cantidad)}</strong>
      <button type="button" class="cart-item__remove" data-action="remove" data-id="${item.id}">Eliminar</button>
      ${stock <= 0 ? '<p class="cart-item__stock-note">Este producto ya no tiene stock disponible.</p>' : ""}
    </article>
  `;
};

const renderOrderSummaryItem = (item) => `
  <div class="order-summary__item">
    <span>${item.nombre}<small>${item.cantidad} x ${formatPrice(item.precio)}</small></span>
    <span>${formatPrice(item.precio * item.cantidad)}</span>
  </div>
`;

const renderCart = () => {
  const cart = readCart();

  if (cart.length === 0) {
    renderEmptyState();
    return;
  }

  const subtotal = getSubtotal(cart);
  const shipping = getShipping(cart);
  const total = getTotal(cart);

  cartContent.innerHTML = `
    <div class="purchase-layout">
      <div class="cart-list">${cart.map(renderCartItem).join("")}</div>
      <aside class="order-summary" aria-label="Resumen del pedido">
        <h2>Resumen del pedido</h2>
        <div class="order-summary__items">${cart.map(renderOrderSummaryItem).join("")}</div>
        <div class="order-summary__row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
        <div class="order-summary__row"><span>${SHIPPING_METHOD}</span><span>${formatPrice(shipping)}</span></div>
        <div class="order-summary__row order-summary__row--total"><span>Total</span><span>${formatPrice(total)}</span></div>
        <div class="cart-summary-actions">
          <a class="button" href="checkout.html">Proceder al pago <span aria-hidden="true">&rarr;</span></a>
          <a class="button button--secondary" href="catalogo.html">Seguir comprando</a>
        </div>
      </aside>
    </div>
  `;
};

const handleIncrease = (id) => {
  const cart = readCart();
  const item = cart.find((cartItem) => String(cartItem.id) === id);
  if (!item) return;

  const stock = getAvailableStock(item);
  if (item.cantidad + 1 > stock) {
    showNotification(`Solo hay ${stock} unidades disponibles de "${item.nombre}".`, "warning");
    return;
  }

  item.cantidad += 1;
  saveCart(cart);
  renderCart();
};

const handleDecrease = (id) => {
  const cart = readCart();
  const item = cart.find((cartItem) => String(cartItem.id) === id);
  if (!item) return;

  if (item.cantidad - 1 < 1) return; // nunca bajar de 1 unidad

  item.cantidad -= 1;
  saveCart(cart);
  renderCart();
};

const handleRemove = (id) => {
  const cart = readCart();
  const item = cart.find((cartItem) => String(cartItem.id) === id);
  const updatedCart = cart.filter((cartItem) => String(cartItem.id) !== id);
  saveCart(updatedCart);
  renderCart();
  if (item) showNotification(`"${item.nombre}" se eliminó del carrito.`);
};

cartContent.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  if (action === "increase") handleIncrease(id);
  if (action === "decrease") handleDecrease(id);
  if (action === "remove") handleRemove(id);
});

renderCart();
