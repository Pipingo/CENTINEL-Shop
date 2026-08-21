import { formatPrice, products } from "./data/products.js";

const featuredProducts = document.querySelector("#featured-products");
const offerProducts = document.querySelector("#offer-products");

const renderProductCard = (product) => `
  <article class="product-card">
    <div class="product-card__image">
      <img src="${product.imagen}" alt="${product.nombre}" loading="lazy">
    </div>
    <div class="product-card__body">
      ${product.oferta ? '<span class="product-card__badge">Oferta</span>' : ""}
      <p class="product-card__category">${product.categoria}</p>
      <h3>${product.nombre}</h3>
      <p>${product.descripcionCorta}</p>
      <strong class="product-card__price">${formatPrice(product.precio)}</strong>
      <a class="button button--secondary" href="producto.html?id=${product.id}">Ver producto <span aria-hidden="true">&rarr;</span></a>
    </div>
  </article>
`;

featuredProducts.innerHTML = products
  .filter((product) => product.destacado === true)
  .map(renderProductCard)
  .join("");

offerProducts.innerHTML = products
  .filter((product) => product.oferta === true)
  .slice(0, 4)
  .map(renderProductCard)
  .join("");
