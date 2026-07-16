(function () {
  const state = window.FleeschState;
  const auth = window.FleeschAuth;
  const ui = window.FleeschUI;

  const ordersList = document.getElementById("ordersList");
  const ordersEmptyState = document.getElementById("ordersEmptyState");
  const clearOrdersButton = document.getElementById("clearOrdersButton");
  const ordersMessage = document.getElementById("ordersMessage");
  const ordersCount = document.getElementById("ordersCount");
  const cartCount = document.getElementById("cartCount");
  const authSlot = document.getElementById("authSlot");

  if (!auth.requireAuth()) {
    return;
  }

  auth.renderAuthSlot(authSlot);

  function getCurrentState() {
    return state.readUserState(state.getCurrentUser());
  }

  function saveCurrentState(nextState) {
    state.writeUserState(state.getCurrentUser(), nextState);
    renderOrdersPage();
  }

  function renderOrdersPage() {
    const currentState = getCurrentState();

    if (cartCount) {
      cartCount.textContent = String(ui.totalItems(currentState.cart));
    }

    if (ordersCount) {
      ordersCount.textContent = String(currentState.orders.length);
    }

    if (!ordersList || !ordersEmptyState) {
      return;
    }

    if (!currentState.orders.length) {
      ordersList.innerHTML = "";
      ordersEmptyState.hidden = false;
      return;
    }

    ordersEmptyState.hidden = true;
    ordersList.innerHTML = currentState.orders
      .map((order) => {
        const itemsMarkup = order.items
          .map(
            (item) => `
              <li>
                <span>${item.name}</span>
                <strong>${item.quantity} x ${ui.formatPrice(item.price)}</strong>
              </li>
            `,
          )
          .join("");

        return `
          <article class="order-history-item">
            <div class="order-history-head">
              <div>
                <span class="tag">${order.id}</span>
                <h3>${order.name}</h3>
              </div>
              <strong>${ui.formatPrice(order.total)}</strong>
            </div>
            <p>${ui.formatDate(order.placedAt)} · ${order.address}</p>
            ${order.note ? `<p class="order-note">${order.note}</p>` : ""}
            <ul class="order-item-list">${itemsMarkup}</ul>
          </article>
        `;
      })
      .join("");
  }

  if (clearOrdersButton) {
    clearOrdersButton.addEventListener("click", () => {
      const nextState = getCurrentState();
      nextState.orders = [];
      saveCurrentState(nextState);

      if (ordersMessage) {
        ordersMessage.textContent = "Order history cleared.";
      }
    });
  }

  renderOrdersPage();
})();
