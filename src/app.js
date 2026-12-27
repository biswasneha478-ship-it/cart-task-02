const MAX_PER_ITEM_CAP = 10;

let products = [];
let cart = new Map();

const statusEl = document.getElementById("status-msg");
const productsEl = document.getElementById("products");
const cartEl = document.getElementById("cart");
const subtotalEl = document.getElementById("subtotal");

function setStatus(msg) {
  statusEl.textContent = msg || "";
}

function makeKey(item, index) {
  return `${item.product_id}__${item.category}__${item.price}__${index}`;
}

function isValidItem(item) {
  return (
    item &&
    typeof item.product_id === "string" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    typeof item.stock === "number" &&
    Number.isFinite(item.stock)
  );
}

async function loadProducts() {
  try {
    const res = await fetch("../inputs/mock-input.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();

    if (!Array.isArray(raw) || raw.length === 0) {
      setStatus("Input is empty or missing.");
      renderProducts();
      return;
    }

    products = raw.map((item, idx) => ({
      key: makeKey(item, idx),
      valid: isValidItem(item),
      ...item,
    }));

    const invalidCount = products.filter((p) => !p.valid).length;
    if (invalidCount > 0) {
      setStatus(`${invalidCount} record(s) have missing/invalid fields and were flagged.`);
    } else {
      setStatus("");
    }
    renderProducts();
  } catch (err) {
    setStatus(`Failed to load input data: ${err.message}`);
  }
}

function addToCart(key) {
  const item = products.find((p) => p.key === key);
  if (!item || !item.valid) {
    setStatus("Cannot add invalid record.");
    return;
  }
  if (item.stock <= 0) {
    setStatus(`${item.name} (${item.product_id}) is out of stock.`);
    return;
  }

  const maxAllowed = Math.min(item.stock, MAX_PER_ITEM_CAP);
  const current = cart.get(key);
  const nextQty = current ? current.qty + 1 : 1;

  if (nextQty > maxAllowed) {
    setStatus(`Quantity limit reached for ${item.name} (max ${maxAllowed}).`);
    return;
  }

  cart.set(key, { item, qty: nextQty });
  setStatus("");
  renderCart();
}

function updateQty(key, delta) {
  const entry = cart.get(key);
  if (!entry) return;

  const nextQty = entry.qty + delta;
  if (nextQty <= 0) {
    cart.delete(key);
    setStatus("");
    renderCart();
    return;
  }

  const maxAllowed = Math.min(entry.item.stock, MAX_PER_ITEM_CAP);
  if (nextQty > maxAllowed) {
    setStatus(`Cannot exceed stock/limit (${maxAllowed}) for ${entry.item.name}.`);
    return;
  }

  entry.qty = nextQty;
  setStatus("");
  renderCart();
}

function removeFromCart(key) {
  cart.delete(key);
  setStatus("");
  renderCart();
}

function renderProducts() {
  productsEl.innerHTML = "";
  if (products.length === 0) {
    productsEl.innerHTML = `<div class="card">No products available.</div>`;
    return;
  }

  for (const p of products) {
    const card = document.createElement("div");
    card.className = "card";
    const disabled = !p.valid || p.stock <= 0 ? "disabled" : "";
    card.innerHTML = `
      <div><strong>${p.name}</strong> (${p.product_id})</div>
      <div>Category: ${p.category ?? "N/A"} | Price: ₹${p.price ?? "N/A"} | Stock: ${p.stock ?? "N/A"}</div>
      <button ${disabled} data-add="${p.key}">Add to Cart</button>
    `;
    productsEl.appendChild(card);
  }

  productsEl.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.add));
  });
}

function renderCart() {
  cartEl.innerHTML = "";
  let subtotal = 0;

  if (cart.size === 0) {
    cartEl.innerHTML = `<div class="card">Cart is empty.</div>`;
    subtotalEl.textContent = "0";
    return;
  }

  for (const [key, { item, qty }] of cart.entries()) {
    const lineTotal = item.price * qty;
    subtotal += lineTotal;

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div><strong>${item.name}</strong> (${item.product_id})</div>
      <div>Qty: ${qty} | Line Total: ₹${lineTotal}</div>
      <button data-dec="${key}">-</button>
      <button data-inc="${key}">+</button>
      <button data-rem="${key}">Remove</button>
    `;
    cartEl.appendChild(card);
  }

  subtotalEl.textContent = String(subtotal);

  cartEl.querySelectorAll("[data-dec]").forEach((btn) =>
    btn.addEventListener("click", () => updateQty(btn.dataset.dec, -1))
  );
  cartEl.querySelectorAll("[data-inc]").forEach((btn) =>
    btn.addEventListener("click", () => updateQty(btn.dataset.inc, 1))
  );
  cartEl.querySelectorAll("[data-rem]").forEach((btn) =>
    btn.addEventListener("click", () => removeFromCart(btn.dataset.rem))
  );
}

document.getElementById("clear-cart").addEventListener("click", () => {
  cart.clear();
  setStatus("Cart cleared.");
  renderCart();
});

loadProducts();
renderCart();