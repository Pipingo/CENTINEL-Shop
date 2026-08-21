// Lógica de envío compartida por el carrito, el checkout y la confirmación.
// Único punto de verdad para que el costo y el tiempo de entrega sean
// consistentes en todas las pantallas del flujo de compra.

export const SHIPPING_METHOD = "Envío estándar";
export const SHIPPING_COST = 2500; // ₡2.500
export const SHIPPING_ESTIMATE = "2 a 5 días hábiles";

/**
 * Calcula el costo de envío según la cantidad de artículos en el carrito.
 * Un carrito vacío no genera costo de envío.
 * @param {number} itemCount cantidad total de unidades en el carrito
 */
export const calculateShipping = (itemCount) => (itemCount > 0 ? SHIPPING_COST : 0);
