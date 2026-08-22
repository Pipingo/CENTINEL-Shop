import { formatPrice, products } from "./data/products.js";
import { getProductStock } from "./cartStore.js";

const CART_KEY = "centinel_cart";
const productDetail = document.querySelector("#product-detail");
const relatedSection = document.querySelector("#related-products-section");
const relatedProducts = document.querySelector("#related-products");
const productId = new URLSearchParams(window.location.search).get("id");
const product = products.find((item) => String(item.id) === productId);

const readCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
};

const showNotification = (message, type = "success") => {
  const notification = document.querySelector("#cart-notification");
  notification.textContent = message;
  notification.className = `cart-notification cart-notification--${type}`;
  notification.hidden = false;
  window.setTimeout(() => {
    notification.hidden = true;
  }, 3200);
};

export const agregarAlCarrito = (producto, cantidad) => {
  const availableStock = getProductStock(producto);
  const cart = readCart();
  const existingItem = cart.find((item) => String(item.id) === String(producto.id));
  const currentQuantity = existingItem ? existingItem.cantidad : 0;
  const totalQuantity = currentQuantity + cantidad;

  if (totalQuantity > availableStock) {
    showNotification(`Solo hay ${availableStock} unidades disponibles.`, "warning");
    return false;
  }

  const cartItem = {
    id: producto.id,
    nombre: producto.nombre,
    precio: producto.precio,
    imagen: producto.imagen,
    cantidad: totalQuantity,
    stock: availableStock
  };

  if (existingItem) {
    Object.assign(existingItem, cartItem);
  } else {
    cart.push(cartItem);
  }

  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  showNotification("Producto agregado al carrito");
  return true;
};

const renderRelatedProduct = (relatedProduct) => `
  <article class="product-card">
    <div class="product-card__image">
      <img src="${relatedProduct.imagen}" alt="${relatedProduct.nombre}" loading="lazy">
    </div>
    <div class="product-card__body">
      <p class="product-card__category">${relatedProduct.categoria}</p>
      <h3>${relatedProduct.nombre}</h3>
      <strong class="product-card__price">${formatPrice(relatedProduct.precio)}</strong>
      <a class="button button--secondary" href="producto.html?id=${relatedProduct.id}">Ver producto <span aria-hidden="true">&rarr;</span></a>
    </div>
  </article>
`;

const renderNotFound = () => {
  document.title = "Producto no encontrado | CENTINEL Shop";
  productDetail.innerHTML = `
    <div class="not-found">
      <p class="eyebrow">CENTINEL Shop / Aviso</p>
      <h1>Producto no encontrado</h1>
      <p>No pudimos encontrar un producto con el identificador solicitado.</p>
      <a class="button" href="catalogo.html">Volver al catálogo <span aria-hidden="true">&rarr;</span></a>
    </div>
  `;
};

const renderProduct = () => {
  document.title = `${product.nombre} | CENTINEL Shop`;
  const stock = getProductStock(product);
  const available = stock > 0;
  productDetail.innerHTML = `
    <div id="cart-notification" class="cart-notification" role="status" aria-live="polite" hidden></div>
    <a class="back-link" href="catalogo.html">&larr; Volver al catálogo</a>
    <article class="product-detail">
      <div class="product-detail__image"><img src="${product.imagen}" alt="${product.nombre}"></div>
      <div class="product-detail__content">
        <div class="product-detail__labels">
          <p class="eyebrow">${product.categoria}</p>
          ${product.oferta ? '<span class="product-card__badge">Oferta</span>' : ""}
          ${product.destacado ? '<span class="product-detail__featured">Destacado</span>' : ""}
        </div>
        <h1>${product.nombre}</h1>
        <p class="product-detail__description">${product.descripcionCompleta}</p>
        <strong class="product-detail__price">${formatPrice(product.precio)}</strong>
        <p class="product-detail__availability ${available ? "product-detail__availability--available" : "product-detail__availability--empty"}">${available ? `Disponible · ${stock} unidades en stock` : "Agotado"}</p>
        <div class="purchase-controls">
          <div class="quantity-control" aria-label="Seleccionar cantidad">
            <button id="decrease-quantity" type="button" aria-label="Disminuir cantidad">-</button>
            <output id="quantity" for="decrease-quantity increase-quantity">1</output>
            <button id="increase-quantity" type="button" aria-label="Aumentar cantidad">+</button>
          </div>
          <button id="add-to-cart" class="button" type="button" ${available ? "" : "disabled"}>Agregar al carrito <span aria-hidden="true">&rarr;</span></button>
        </div>
      </div>
    </article>
  `;

  const quantityOutput = document.querySelector("#quantity");
  const decreaseQuantity = document.querySelector("#decrease-quantity");
  const increaseQuantity = document.querySelector("#increase-quantity");
  const addToCart = document.querySelector("#add-to-cart");
  let quantity = 1;

  const updateQuantity = (nextQuantity) => {
    quantity = Math.max(1, Math.min(stock, nextQuantity));
    quantityOutput.value = quantity;
    quantityOutput.textContent = quantity;
    decreaseQuantity.disabled = !available || quantity === 1;
    increaseQuantity.disabled = !available || quantity === stock;
  };

  decreaseQuantity.addEventListener("click", () => updateQuantity(quantity - 1));
  increaseQuantity.addEventListener("click", () => updateQuantity(quantity + 1));
  addToCart.addEventListener("click", () => agregarAlCarrito(product, quantity));
  updateQuantity(quantity);

  const related = products.filter((item) => item.categoria === product.categoria && item.id !== product.id).slice(0, 4);
  relatedProducts.innerHTML = related.map(renderRelatedProduct).join("");
  relatedSection.hidden = related.length === 0;
};

if (product) {
  renderProduct();
} else {
  renderNotFound();
}
