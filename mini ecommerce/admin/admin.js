/***********************
 * CONSTANTS & STATE
 ***********************/
const PRODUCT_KEY = "admin_products";
let products = getProducts();
let editIndex = null;

/***********************
 * STORAGE HELPERS
 ***********************/
function getProducts() {
  return JSON.parse(localStorage.getItem(PRODUCT_KEY)) || [];
}

function saveProducts() {
  localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
}

/***********************
 * DOM HELPERS
 ***********************/
function getInput(id) {
  return document.getElementById(id).value.trim();
}

function setInput(id, value = "") {
  document.getElementById(id).value = value;
}

/***********************
 * ADD / UPDATE PRODUCT
 ***********************/
function addProduct() {
  const title = getInput("title");
  const price = getInput("price");
  const image = getInput("image");
  const description = getInput("description");

  if (!title || !price || !image || !description) {
    alert("All fields required");
    return;
  }

  if (editIndex !== null) {
    updateProduct(editIndex, { title, price, image, description });
  } else {
    createProduct({ title, price, image, description });
  }

  saveProducts();
  clearForm();
  renderProducts();
}

function createProduct(data) {
  products.push({
    id: Date.now(),
    ...data
  });
}

function updateProduct(index, data) {
  products[index] = {
    ...products[index],
    ...data
  };
  editIndex = null;
}

/***********************
 * RENDER PRODUCTS
 ***********************/
function renderProducts() {
  const box = document.getElementById("productList");
  if (!box) return;

  let html = "";

  products.forEach((p, index) => {
    html += `
      <div class="admin-item">
        <b>${p.title} - ₹${p.price}</b>
        <div>
          <button onclick="editProduct(${index})">Edit</button>
          <button onclick="deleteProduct(${index})">Delete</button>
        </div>
      </div>
    `;
  });

  box.innerHTML = html;
}

/***********************
 * EDIT PRODUCT
 ***********************/
function editProduct(index) {
  const p = products[index];

  setInput("title", p.title);
  setInput("price", p.price);
  setInput("image", p.image);
  setInput("description", p.description);

  editIndex = index;
}

/***********************
 * DELETE PRODUCT
 ***********************/
function deleteProduct(index) {
  products.splice(index, 1);
  saveProducts();
  renderProducts();
}

/***********************
 * FORM HELPERS
 ***********************/
function clearForm() {
  setInput("title");
  setInput("price");
  setInput("image");
  setInput("description");
  editIndex = null;
}

/***********************
 * INITIAL RENDER
 ***********************/
renderProducts();
