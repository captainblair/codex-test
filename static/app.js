const apiStatus = document.querySelector("#api-status");
const itemForm = document.querySelector("#item-form");
const itemId = document.querySelector("#item-id");
const nameInput = document.querySelector("#name");
const priceInput = document.querySelector("#price");
const formTitle = document.querySelector("#form-title");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-button");
const formMessage = document.querySelector("#form-message");
const refreshButton = document.querySelector("#refresh-button");
const itemsBody = document.querySelector("#items-body");
const itemCount = document.querySelector("#item-count");

let items = [];

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with ${response.status}`;
    try {
      const data = await response.json();
      message = data.error || message;
    } catch {
      // Keep the fallback message when the response has no JSON body.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function checkHealth() {
  try {
    await requestJson("/health");
    apiStatus.textContent = "API online";
    apiStatus.className = "status-pill ok";
  } catch {
    apiStatus.textContent = "API offline";
    apiStatus.className = "status-pill error";
  }
}

async function loadItems() {
  itemsBody.innerHTML = `<tr><td colspan="4">Loading items...</td></tr>`;

  try {
    const data = await requestJson("/api/items");
    items = data.items || [];
    renderItems();
  } catch (error) {
    itemsBody.innerHTML = `<tr><td colspan="4" class="empty-row">${error.message}</td></tr>`;
    itemCount.textContent = "0 items";
  }
}

function renderItems() {
  itemCount.textContent = `${items.length} ${items.length === 1 ? "item" : "items"}`;

  if (items.length === 0) {
    itemsBody.innerHTML = `<tr><td colspan="4" class="empty-row">No items yet.</td></tr>`;
    return;
  }

  itemsBody.innerHTML = items
    .map(
      (item) => `
        <tr>
          <td>${item.id}</td>
          <td>${escapeHtml(item.name)}</td>
          <td>$${Number(item.price).toFixed(2)}</td>
          <td>
            <div class="actions">
              <button type="button" class="secondary-button" data-action="edit" data-id="${item.id}">Edit</button>
              <button type="button" class="danger-button" data-action="delete" data-id="${item.id}">Delete</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

async function saveItem(event) {
  event.preventDefault();
  setMessage("");

  const payload = {
    name: nameInput.value,
    price: Number(priceInput.value),
  };

  const id = itemId.value;
  const url = id ? `/api/items/${id}` : "/api/items";
  const method = id ? "PUT" : "POST";

  submitButton.disabled = true;

  try {
    await requestJson(url, {
      method,
      body: JSON.stringify(payload),
    });
    resetForm();
    await loadItems();
    setMessage(id ? "Item updated." : "Item added.");
  } catch (error) {
    setMessage(error.message, true);
  } finally {
    submitButton.disabled = false;
  }
}

function editItem(id) {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) {
    return;
  }

  itemId.value = item.id;
  nameInput.value = item.name;
  priceInput.value = item.price;
  formTitle.textContent = "Edit item";
  submitButton.textContent = "Save changes";
  cancelButton.hidden = false;
  nameInput.focus();
}

async function deleteItem(id) {
  const item = items.find((candidate) => candidate.id === id);
  const label = item ? item.name : `item ${id}`;

  if (!confirm(`Delete ${label}?`)) {
    return;
  }

  try {
    await requestJson(`/api/items/${id}`, { method: "DELETE" });
    if (itemId.value === String(id)) {
      resetForm();
    }
    await loadItems();
    setMessage("Item deleted.");
  } catch (error) {
    setMessage(error.message, true);
  }
}

function resetForm() {
  itemForm.reset();
  itemId.value = "";
  formTitle.textContent = "Add item";
  submitButton.textContent = "Add item";
  cancelButton.hidden = true;
}

function setMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.className = isError ? "form-message error" : "form-message";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[char];
  });
}

itemForm.addEventListener("submit", saveItem);
cancelButton.addEventListener("click", () => {
  resetForm();
  setMessage("");
});
refreshButton.addEventListener("click", loadItems);
itemsBody.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const id = Number(button.dataset.id);
  if (button.dataset.action === "edit") {
    editItem(id);
  }
  if (button.dataset.action === "delete") {
    deleteItem(id);
  }
});

checkHealth();
loadItems();
