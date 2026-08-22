// Capa de acceso al carrito en localStorage.
// Se reutiliza desde carrito.js, checkout.js y confirmacion.js para no
// duplicar la lectura/escritura ni el cálculo de totales en cada archivo.
//
// Compatibilidad con la parte de Edward:
// producto.js (agregarAlCarrito) ya guarda cada ítem con la forma
// { id, nombre, precio, imagen, cantidad, stock } bajo la llave
// "centinel_cart". Esta capa lee y escribe exactamente esa misma
// estructura, sin inventar campos nuevos.
import { products } from "./data/products.js";
import { calculateShipping } from "./shipping.js";

export const CART_KEY = "centinel_cart";
export const INVENTORY_KEY = "centinel_inventory";

/** Lee el carrito desde localStorage de forma segura. */
export const readCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
};

/** Persiste el carrito completo en localStorage. */
export const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
};

/** Vacía el carrito (se usa al confirmar una compra). */
export const clearCart = () => {
  localStorage.removeItem(CART_KEY);
};

const readInventory = () => {
  try {
    const inventory = JSON.parse(localStorage.getItem(INVENTORY_KEY));
    return inventory && typeof inventory === "object" ? inventory : {};
  } catch {
    return {};
  }
};

export const getProductStock = (product) => {
  const inventory = readInventory();
  return Object.prototype.hasOwnProperty.call(inventory, product.id)
    ? inventory[product.id]
    : product.stock;
};

export const reserveStock = (cart) => {
  const inventory = readInventory();
  const insufficientItem = cart.find((item) => item.cantidad > getProductStock(item));
  if (insufficientItem) return insufficientItem;

  cart.forEach((item) => {
    inventory[item.id] = getProductStock(item) - item.cantidad;
  });
  localStorage.setItem(INVENTORY_KEY, JSON.stringify(inventory));
  return null;
};

/**
 * Stock disponible "real" de un producto del carrito.
 * Se busca primero en el catálogo de Edward (products.js) para reflejar
 * el stock más actualizado; si el producto ya no existe ahí, se respeta
 * el stock que quedó guardado en el propio ítem del carrito.
 */
export const getAvailableStock = (item) => {
  const catalogProduct = products.find((product) => String(product.id) === String(item.id));
  return getProductStock(catalogProduct || item);
};

export const getItemCount = (cart) => cart.reduce((total, item) => total + item.cantidad, 0);

export const getSubtotal = (cart) => cart.reduce((total, item) => total + item.precio * item.cantidad, 0);

export const getShipping = (cart) => calculateShipping(getItemCount(cart));

export const getTotal = (cart) => getSubtotal(cart) + getShipping(cart);
