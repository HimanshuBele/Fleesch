(function () {
  const config = window.FleeschConfig;
  const state = window.FleeschState;
  const auth = window.FleeschAuth;
  const ui = window.FleeschUI;
  const menuItems = window.FleeschData.menuItems;

  const menuGrid = document.getElementById("menuGrid");
  const categoryStrip = document.getElementById("categoryStrip");
  const cartCount = document.getElementById("cartCount");
  const orderForm = document.getElementById("orderForm");
  const formMessage = document.getElementById("formMessage");
  const navToggle = document.querySelector(".menu-toggle");
  const siteNav = document.getElementById("site-nav");
  const authSlot = document.getElementById("authSlot");

  if (!auth.requireAuth()) {
    return;
  }

  auth.renderAuthSlot(authSlot);

  function getCurrentState() {
    return state.readUserState(state.getCurrentUser());
  }

  function persistState(nextState) {
    state.writeUserState(state.getCurrentUser(), nextState);
    updateCartCount();
  }

  function updateCartCount() {
    if (!cartCount) {
      return;
    }

    cartCount.textContent = String(ui.totalItems(getCurrentState().cart));
  }

  function addToCart(item) {
    const userState = getCurrentState();
    const existingItem = userState.cart.find((entry) => entry.name === item.name);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      userState.cart.push({ ...item, quantity: 1 });
    }

    persistState(userState);

    if (formMessage) {
      formMessage.textContent = `${item.name} added to your cart.`;
    }

    window.location.href = config.cartPath;
  }

  function createMenuCard(item) {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.innerHTML = `
      <div class="menu-art menu-art-${item.art || "combo"}" aria-hidden="true"></div>
      <div class="menu-card-top">
        <div>
          <span class="tag">${item.tag}</span>
          <h3>${item.name}</h3>
        </div>
        <span class="price">${ui.formatPrice(item.price)}</span>
      </div>
      <p>${item.description}</p>
      <button class="card-action" type="button">Add to cart</button>
    `;

    card.querySelector(".card-action").addEventListener("click", () => {
      addToCart(item);
    });

    return card;
  }

  function renderCategories() {
    if (!categoryStrip) {
      return;
    }

    categoryStrip.innerHTML = window.FleeschData.categories
      .map(
        (category) => `
          <button class="category-pill${category === "All" ? " is-active" : ""}" type="button" data-category="${category}">
            ${category}
          </button>
        `,
      )
      .join("");

    const categoryButtons = Array.from(categoryStrip.querySelectorAll("[data-category]"));

    function renderMenu(filter = "All") {
      if (!menuGrid) {
        return;
      }

      menuGrid.innerHTML = "";

      menuItems
        .filter((item) => filter === "All" || item.category === filter)
        .forEach((item) => {
          menuGrid.appendChild(createMenuCard(item));
        });
    }

    categoryButtons.forEach((button) => {
      button.addEventListener("click", () => {
        categoryButtons.forEach((item) => item.classList.remove("is-active"));
        button.classList.add("is-active");
        renderMenu(button.dataset.category);
      });
    });

    renderMenu();
  }

  if (menuGrid) {
    renderCategories();
  }

  document.querySelectorAll("[data-add-item]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = menuItems.find((entry) => entry.name === button.dataset.addItem);

      if (item) {
        addToCart(item);
      }
    });
  });

  navToggle?.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  if (orderForm) {
    orderForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const formData = new FormData(orderForm);
      const name = String(formData.get("name") || "").trim();
      const phone = String(formData.get("phone") || "").trim();
      const address = String(formData.get("address") || "").trim();
      const note = String(formData.get("note") || "").trim();

      if (!name || !phone || !address) {
        formMessage.textContent = "Please fill in your name, phone number, and delivery address.";
        return;
      }

      const userState = getCurrentState();

      if (!userState.cart.length) {
        formMessage.textContent = "Add at least one meal to the cart before placing your order.";
        return;
      }

      const order = {
        id: `FD-${Date.now().toString(36).toUpperCase()}`,
        name,
        phone,
        address,
        note,
        items: userState.cart,
        total: ui.totalPrice(userState.cart),
        placedAt: new Date().toISOString(),
      };

      userState.orders.unshift(order);
      userState.cart = [];
      persistState(userState);

      formMessage.textContent = `Thanks, ${name}. Your order ${order.id} is now saved in history.`;
      orderForm.reset();
      window.location.href = config.ordersPath;
    });
  }

  updateCartCount();
})();
