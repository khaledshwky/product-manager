const form = document.getElementById("productForm");

const nameInput = document.getElementById("productName");
const priceInput = document.getElementById("productPrice");
const categoryInput = document.getElementById("productCategory");

const productsContainer = document.getElementById("productsContainer");

const submitBtn = form.querySelector("button");
const searchInput = document.getElementById("searchInput");

const imageInput = document.getElementById("productImage");
if (!navigator.onLine) {
  alert("you re Offline but all good still Working Fine ");
}
nameInput.setAttribute("placeholder", "Type product name here...");

class Product {
  constructor(name, price, category, image) {
    this.name = name;
    this.price = price;
    this.category = category;
    this.image = image;
  }

  getInfo() {
    console.log(this.name, this.price, this.category);
  }
}

const savedProducts = localStorage.getItem("products");

const products = [];

if (savedProducts) {
  const saved = JSON.parse(savedProducts);

  saved.forEach((item) => {
    const product = new Product(
      item.name,
      item.price,
      item.category,
      item.image,
    );

    products.push(product);
  });
}

function saveProducts() {
  localStorage.setItem("products", JSON.stringify(products));
}

let editIndex = null;
function renderProducts(productsToRender) {
  productsContainer.innerHTML = "";

  for (let i = 0; i < productsToRender.length; i++) {
    const product = productsToRender[i];
    const originalIndex = products.indexOf(product);

    const card = document.createElement("div");
    card.className = "product-card";

    if (product.image) {
      const imageEl = document.createElement("img");
      imageEl.src = product.image;

      imageEl.alt = product.name;

      card.append(imageEl);
    }
    const nameEl = document.createElement("h3");
    nameEl.textContent = product.name;
    card.append(nameEl);

    const priceElement = document.createElement("p");
    priceElement.textContent = product.price;
    card.append(priceElement);

    const categoryEl = document.createElement("p");
    categoryEl.textContent = product.category;
    card.append(categoryEl);

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete Item";
    card.append(deleteBtn);

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    card.append(edit);

    productsContainer.append(card);

    deleteBtn.addEventListener("click", () => {
      const sure = window.confirm("U sure wanna delete IT?!");
      if (!sure) return;
      products.splice(originalIndex, 1);

      saveProducts();
      renderProducts(products);

      editIndex = null;
      submitBtn.textContent = "Add Product";
    });

    edit.addEventListener("click", () => {
      editIndex = originalIndex;

      submitBtn.textContent = "Update product";

      nameInput.value = product.name;
      priceInput.value = product.price;
      categoryInput.value = product.category;
    });
  }
}

renderProducts(products);

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = nameInput.value;
  const price = Number(priceInput.value);
  const category = categoryInput.value;

  const nameRegex = /^[a-zA-Z\s]+$/;

  if (name === "" || price <= 0 || category === "" || !nameRegex.test(name)) {
    alert("Product name should contain letters only (no numbers or symbols).");
    return;
  }

  if (editIndex !== null) {
    products[editIndex].name = name;
    products[editIndex].price = price;
    products[editIndex].category = category;

    saveProducts();
    renderProducts(products);

    editIndex = null;
    submitBtn.textContent = "Add Product";
  } else {
    const [imageFile] = imageInput.files;

    const reader = new FileReader();

    reader.onload = () => {
      const image = reader.result;

      const product = new Product(name, price, category, image);

      products.push(product);

      saveProducts();
      renderProducts(products);
    };

    reader.readAsDataURL(imageFile);
  }

  nameInput.value = "";
  priceInput.value = "";
  categoryInput.value = "";
});

searchInput.addEventListener("input", () => {
  const searchTerm = searchInput.value.toLowerCase();

  const filteredProducts = products.filter((product) => {
    return product.name.toLowerCase().includes(searchTerm);
  });

  renderProducts(filteredProducts);
});
