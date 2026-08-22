const form = document.getElementById("productForm");
const quantityInput = document.getElementById("productQuantity");
const nameInput = document.getElementById("productName");
const priceInput = document.getElementById("productPrice");
const categoryInput = document.getElementById("productCategory");

const productsContainer = document.getElementById("productsContainer");

const submitBtn = form.querySelector("button");
const searchInput = document.getElementById("searchInput");

const imageInput = document.getElementById("productImage");

async function uploadImage(imageFile) {
  const formData = new FormData();

  formData.append("file", imageFile);
  formData.append("upload_preset", "javascript-project");
  const response = await fetch(
    "https://api.cloudinary.com/v1_1/hw0qedeu/image/upload",
    {
      method: "POST",
      body: formData,
    },
  );
  const data = await response.json();

  return data.secure_url;
}

if (!navigator.onLine) {
  alert("you re Offline but all good still Working Fine ");
}
nameInput.setAttribute("placeholder", "Type product name here...");

class Product {
  constructor(name, price, category, image, quantity = 0) {
    this.name = name;
    this.price = price;
    this.category = category;
    this.image = image;
    this.quantity = quantity;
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
      item.quantity,
    );

    products.push(product);
  });
}

function saveProducts() {
  localStorage.setItem("products", JSON.stringify(products));
}

const statsContainer = document.createElement("div");
statsContainer.className = "stats-container";

productsContainer.parentElement.prepend(statsContainer);

function updateStats() {
  const totalP = products.length;

  const inStockP = products.reduce((total, product) => {
    return total + product.quantity;
  }, 0);

  statsContainer.innerHTML = "";

  const totalCard = document.createElement("div");
  totalCard.className = "stat-card";

  const totalTitle = document.createElement("h3");
  totalTitle.textContent = "Total Products";

  const totalValue = document.createElement("p");
  totalValue.textContent = totalP;

  totalCard.append(totalTitle);
  totalCard.append(totalValue);
  statsContainer.append(totalCard);

  const inStockCard = document.createElement("div");
  inStockCard.className = "stat-card";

  const inStockTitle = document.createElement("h3");
  inStockTitle.textContent = "In Stock";

  const inStockValue = document.createElement("p");
  inStockValue.textContent = inStockP;

  inStockCard.append(inStockTitle, inStockValue);
  statsContainer.append(inStockCard);
}

updateStats();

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

    const quantityEl = document.createElement("p");
    quantityEl.textContent = `Stock: ${product.quantity}`;

    if (product.quantity > 0) {
      quantityEl.classList.add("in-stock");
    } else {
      quantityEl.classList.add("out-of-stock");
    }
    card.append(quantityEl);

    const decreaseBtn = document.createElement("button");
    decreaseBtn.textContent = "-";
    card.append(decreaseBtn);

    decreaseBtn.addEventListener("click", () => {
      if (product.quantity <= 0) {
        return;
      }

      product.quantity--;
      quantityValue.textContent = product.quantity;

      quantityEl.textContent = `Stock: ${product.quantity}`;
      quantityEl.classList.toggle("in-stock", product.quantity > 0);
      quantityEl.classList.toggle("out-of-stock", product.quantity === 0);

      product.inStock = product.quantity > 0;

      saveProducts();
      updateStats();
    });

    const quantityValue = document.createElement("span");
    quantityValue.textContent = product.quantity;
    card.append(quantityValue);

    const increaseBtn = document.createElement("button");
    increaseBtn.textContent = "+";
    card.append(increaseBtn);

    increaseBtn.addEventListener("click", () => {
      product.quantity++;
      quantityValue.textContent = product.quantity;

      quantityEl.textContent = `Stock: ${product.quantity}`;
      quantityEl.classList.toggle("in-stock", product.quantity > 0);
      quantityEl.classList.toggle("out-of-stock", product.quantity === 0);

      product.inStock = product.quantity > 0;

      saveProducts();
      updateStats();
    });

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
      updateStats();
    });

    edit.addEventListener("click", () => {
      editIndex = originalIndex;

      submitBtn.textContent = "Update product";

      nameInput.value = product.name;
      priceInput.value = product.price;
      categoryInput.value = product.category;
      quantityInput.value = product.quantity;
    });
  }
}

renderProducts(products);

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  const quantity = Number(quantityInput.value);
  const name = nameInput.value;
  const price = Number(priceInput.value);
  const category = categoryInput.value;

  const nameRegex = /^[a-zA-Z\s]+$/;

  if (
    name === "" ||
    price <= 0 ||
    category === "" ||
    quantity < 0 ||
    !nameRegex.test(name)
  ) {
    alert("Please enter valid product information.");
    return;
  }
  const originalBtnText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.classList.add("btn-loading");
  submitBtn.textContent = "Uploading...";

  if (editIndex !== null) {
    products[editIndex].name = name;
    products[editIndex].price = price;
    products[editIndex].category = category;
    products[editIndex].quantity = quantity;
    products[editIndex].inStock = quantity > 0;

    const [imageFile] = imageInput.files;

    if (imageFile) {
      const imageUrl = await uploadImage(imageFile);
      products[editIndex].image = imageUrl;
    }

    saveProducts();
    renderProducts(products);
    updateStats();

    editIndex = null;
    submitBtn.textContent = "Add Product";
  } else {
    const [imageFile] = imageInput.files;
    let image = "";

    if (imageFile) {
      image = await uploadImage(imageFile);
    }

    const product = new Product(name, price, category, image, quantity);
    products.push(product);
    saveProducts();
    renderProducts(products);
    updateStats();
  }
  submitBtn.disabled = false;
  submitBtn.classList.remove("btn-loading");
  submitBtn.textContent = "Add Product";
  nameInput.value = "";
  priceInput.value = "";
  categoryInput.value = "";
  imageInput.value = "";
  quantityInput.value = "";
});

searchInput.addEventListener("input", () => {
  const searchTerm = searchInput.value.toLowerCase();

  const filteredProducts = products.filter((product) => {
    return product.name.toLowerCase().includes(searchTerm);
  });

  renderProducts(filteredProducts);
});
