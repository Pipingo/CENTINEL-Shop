import { formatPrice, products } from "./data/products.js";
import { getProductStock } from "./cartStore.js";

const productList = document.querySelector("#product-list");
const searchInput = document.querySelector("#product-search");
const categoryFilter = document.querySelector("#category-filter");
const sortProducts = document.querySelector("#sort-products");
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const clearFilters = document.querySelector("#clear-filters");
const queryParams = new URLSearchParams(window.location.search);

const state = {
  search: "",
  category: queryParams.get("categoria") || "Todos",
  sort: "original",
  offerOnly: queryParams.get("oferta") === "true"
};

const normalize = (value) => value
  .toLocaleLowerCase("es-CR")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");

const renderProduct = (product) => {
  const stock = getProductStock(product);
  const available = stock > 0;
  return `
    <article class="product-card${available ? "" : " product-card--sold-out"}">
      <div class="product-card__image">
        <img src="${product.imagen}" alt="${product.nombre}" loading="lazy">
        ${product.oferta ? '<span class="product-card__badge">Oferta</span>' : ""}
      </div>
      <div class="product-card__body">
        <p class="product-card__category">${product.categoria}</p>
        <h2>${product.nombre}</h2>
        <p>${product.descripcionCorta}</p>
        <strong class="product-card__price">${formatPrice(product.precio)}</strong>
        <p class="product-card__stock ${available ? "product-card__stock--available" : "product-card__stock--empty"}">
          <span aria-hidden="true"></span>${available ? `Disponible · ${stock} unidades` : "Agotado"}
        </p>
        <a class="button button--secondary" href="producto.html?id=${product.id}">Ver producto <span aria-hidden="true">&rarr;</span></a>
      </div>
    </article>
  `;
};

const getFilteredProducts = () => {
  const searchTerm = normalize(state.search.trim());
  const filtered = products.filter((product) => {
    const matchesSearch = !searchTerm || [product.nombre, product.descripcionCorta]
      .some((value) => normalize(value).includes(searchTerm));
    const matchesCategory = state.category === "Todos" || product.categoria === state.category;
    const matchesOffer = !state.offerOnly || product.oferta === true;
    return matchesSearch && matchesCategory && matchesOffer;
  });

  return filtered.sort((first, second) => {
    switch (state.sort) {
      case "price-asc": return first.precio - second.precio;
      case "price-desc": return second.precio - first.precio;
      case "name-asc": return first.nombre.localeCompare(second.nombre, "es");
      case "name-desc": return second.nombre.localeCompare(first.nombre, "es");
      default: return products.indexOf(first) - products.indexOf(second);
    }
  });
};

const renderProducts = () => {
  const visibleProducts = getFilteredProducts();
  productList.innerHTML = visibleProducts.map(renderProduct).join("");
  resultsCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "producto encontrado" : "productos encontrados"}`;
  emptyState.hidden = visibleProducts.length > 0;
};

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderProducts();
});

categoryFilter.addEventListener("change", (event) => {
  state.category = event.target.value;
  renderProducts();
});

sortProducts.addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});

clearFilters.addEventListener("click", () => {
  state.search = "";
  state.category = "Todos";
  state.sort = "original";
  state.offerOnly = false;
  searchInput.value = "";
  categoryFilter.value = "Todos";
  sortProducts.value = "original";
  renderProducts();
});

if ([...categoryFilter.options].some((option) => option.value === state.category)) {
  categoryFilter.value = state.category;
} else {
  state.category = "Todos";
}

renderProducts();
