/***********************
 * GLOBAL STATE
 ***********************/
let allProducts = [];
const PRODUCTS_BOX = document.getElementById("products");
const CART_KEY = "cart";
const ADMIN_KEY = "admin_products";

/***********************
 * UTILITY FUNCTIONS
 ***********************/
function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function setCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getAdminProducts() {
  return JSON.parse(localStorage.getItem(ADMIN_KEY)) || [];
}

function getProductById(id) {
  const adminProducts = getAdminProducts();
  const adminProduct = adminProducts.find(p => p.id == id);

  if (adminProduct) {
    return Promise.resolve(adminProduct);
  }

  return fetch(`https://fakestoreapi.com/products/${id}`)
    .then(res => res.json());
}

/***********************
 * NAVBAR LOAD
 ***********************/
fetch("navbar.html")
  .then(res => {
    if (!res.ok) throw new Error("Navbar not found");
    return res.text();
  })
  .then(html => {
    const nav = document.getElementById("navbar");
    if (nav) nav.innerHTML = html;
  })
  .catch(console.error);

/***********************
 * PRODUCT LOADING
 ***********************/
if (PRODUCTS_BOX) {
  loadAllProducts();
}

function loadAllProducts() {
  const adminProducts = getAdminProducts();

  fetch("https://fakestoreapi.com/products")
    .then(res => res.json())
    .then(apiProducts => {
      allProducts = [...adminProducts, ...apiProducts];
      renderProducts(allProducts);
    });
}

function renderProducts(products) {
  if (!PRODUCTS_BOX) return;

  let html = "";

  products.forEach(item => {
    html += `
      <div class="product-card" onclick="goToProduct(${item.id})">
        <img src="${item.image}" alt="${item.title}">
        <h3>${item.title}</h3>
        <p>₹ ${item.price}</p>
        <button onclick="addToCart(event, ${item.id})">
          Add to Cart
        </button>
      </div>
    `;
  });

  PRODUCTS_BOX.innerHTML = html;
}

function goToProduct(id) {
  window.location.href = `product-detail.html?id=${id}`;
}

/***********************
 * CART LOGIC (DUPLICATES)
 ***********************/
function addToCart(e, id) {
  if (e) e.stopPropagation();

  const cart = getCart();

  getProductById(id).then(product => {
    cart.push(product);
    setCart(cart);
    alert("Added to cart");
  });
}

/***********************
 * CART PAGE
 ***********************/
const CART_BOX = document.getElementById("cartItems");

if (CART_BOX) {
  renderCart();
}

function renderCart() {
  const cart = getCart();
  let total = 0;
  let html = "";

  cart.forEach((item, index) => {
    total += item.price;

    html += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}">
        <div class="cart-info">
          <h4>${item.title}</h4>
          <p>₹ ${item.price}</p>
          <button onclick="removeFromCart(${index})">Remove</button>
        </div>
      </div>
    `;
  });

  CART_BOX.innerHTML = html;

  const totalEl = document.getElementById("total");
  if (totalEl) totalEl.innerText = "Total: ₹ " + total;
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  setCart(cart);
  location.reload();
}

/***********************
 * PRODUCT DETAIL PAGE
 ***********************/
const PRODUCT_DETAIL_BOX = document.getElementById("productDetail");

if (PRODUCT_DETAIL_BOX) {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  if (productId) {
    getProductById(productId).then(renderProductDetail);
  }
}

function renderProductDetail(product) {
  PRODUCT_DETAIL_BOX.innerHTML = `
    <div class="product-detail">
      <div class="pd-image">
        <img src="${product.image}">
      </div>
      <div class="pd-info">
        <h2>${product.title}</h2>
        <p class="price">₹ ${product.price}</p>
        <p>${product.description || "No description available."}</p>
        <button onclick="addToCart(event, ${product.id})">
          Add to Cart
        </button>
      </div>
    </div>
  `;
}

/***********************
 * LOGIN / LOGOUT
 ***********************/
function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  fetch("https://fakestoreapi.com/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  })
    .then(res => res.json())
    .then(data => {
      if (data.token) {
        localStorage.setItem("token", data.token);
        alert("Login Successful");
        window.location.href = "index.html";
      } else {
        alert("Login failed");
      }
    });
}

function logout() {
  localStorage.removeItem("token");
  alert("Logged out");
  window.location.href = "index.html";
}

/***********************
 * FILTER + SORT
 ***********************/
function applyFilters() {
  let filtered = [...allProducts];

  const search = document.getElementById("searchInput")?.value.toLowerCase();
  const minPrice = document.getElementById("minPrice")?.value;
  const maxPrice = document.getElementById("maxPrice")?.value;
  const sort = document.getElementById("sortSelect")?.value;

  if (search) {
    filtered = filtered.filter(p =>
      p.title.toLowerCase().includes(search)
    );
  }

  if (minPrice) {
    filtered = filtered.filter(p => p.price >= Number(minPrice));
  }

  if (maxPrice) {
    filtered = filtered.filter(p => p.price <= Number(maxPrice));
  }

  switch (sort) {
    case "az":
      filtered.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "za":
      filtered.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case "priceLow":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "priceHigh":
      filtered.sort((a, b) => b.price - a.price);
      break;
  }

  renderProducts(filtered);
}

function applySortOnly() {
  const sort = document.getElementById("sortSelect")?.value;
  let sorted = [...allProducts];

  switch (sort) {
    case "az":
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "za":
      sorted.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case "priceLow":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "priceHigh":
      sorted.sort((a, b) => b.price - a.price);
      break;
  }

  renderProducts(sorted);
}
