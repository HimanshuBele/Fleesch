(function () {
  const config = window.FleeschConfig;
  const state = window.FleeschState;
  const auth = window.FleeschAuth;
  const ui = window.FleeschUI;

  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotalValue = document.getElementById("cartTotalValue");
  const cartEmptyState = document.getElementById("cartEmptyState");
  const clearCartButton = document.getElementById("clearCartButton");
  const checkoutButton = document.getElementById("checkoutButton");
  const cartMessage = document.getElementById("cartMessage");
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
    renderCartPage();
  }

  function updateCartCount() {
    if (cartCount) {
      cartCount.textContent = String(ui.totalItems(getCurrentState().cart));
    }
  }

  function renderCartPage() {
    const currentState = getCurrentState();

    updateCartCount();

    if (!cartItemsContainer || !cartTotalValue || !cartEmptyState) {
      return;
    }

    if (!currentState.cart.length) {
      cartItemsContainer.innerHTML = "";
      cartEmptyState.hidden = false;
      cartTotalValue.textContent = ui.formatPrice(0);
      return;
    }

    cartEmptyState.hidden = true;
    cartItemsContainer.innerHTML = currentState.cart
      .map(
        (item) => `
          <article class="cart-item">
            <div>
              <span class="tag">${item.tag || "Meal"}</span>
              <h3>${item.name}</h3>
              <p>${item.description || "Ready for delivery."}</p>
            </div>
            <div class="cart-item-side">
              <strong>${ui.formatPrice(item.price)}</strong>
              <div class="qty-control">
                <button type="button" class="qty-button" data-qty-action="decrease" data-item-name="${item.name}">−</button>
                <span>Qty ${item.quantity}</span>
                <button type="button" class="qty-button" data-qty-action="increase" data-item-name="${item.name}">+</button>
              </div>
              <button type="button" class="cart-remove" data-remove-item="${item.name}">Remove</button>
            </div>
          </article>
        `,
      )
      .join("");

    cartTotalValue.textContent = ui.formatPrice(ui.totalPrice(currentState.cart));

    document.querySelectorAll("[data-remove-item]").forEach((button) => {
      button.addEventListener("click", () => {
        const itemName = button.dataset.removeItem;
        const nextState = getCurrentState();
        nextState.cart = nextState.cart.filter((item) => item.name !== itemName);
        saveCurrentState(nextState);
      });
    });

    document.querySelectorAll("[data-qty-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const itemName = button.dataset.itemName;
        const qtyAction = button.dataset.qtyAction;
        const nextState = getCurrentState();
        const item = nextState.cart.find((entry) => entry.name === itemName);

        if (!item) {
          return;
        }

        if (qtyAction === "increase") {
          item.quantity += 1;
        } else if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          nextState.cart = nextState.cart.filter((entry) => entry.name !== itemName);
        }

        saveCurrentState(nextState);
      });
    });
  }

  if (clearCartButton) {
    clearCartButton.addEventListener("click", () => {
      const nextState = getCurrentState();
      nextState.cart = [];
      saveCurrentState(nextState);
      if (cartMessage) {
        cartMessage.textContent = "Cart cleared.";
      }
    });
  }

  if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
      if (!getCurrentState().cart.length) {
        if (cartMessage) {
          cartMessage.textContent = "Your cart is empty.";
        }
        return;
      }

      window.location.href = `${config.homePath}#order`;
    });
  }

  renderCartPage();
})();
