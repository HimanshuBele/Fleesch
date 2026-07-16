(function () {
  const state = window.FleeschState;
  const ui = window.FleeschUI;
  const auth = window.FleeschAuth;
  const menuItems = window.FleeschData.menuItems;

  const adminList = document.getElementById("adminList");
  const adminUserCount = document.getElementById("adminUserCount");
  const adminMenuCount = document.getElementById("adminMenuCount");
  const adminMenuList = document.getElementById("adminMenuList");

  if (!auth.requireAuth()) {
    return;
  }

  if (!auth.isAdminUser()) {
    window.location.href = "index.html";
    return;
  }

  function renderMenuOverview() {
    if (!adminMenuCount || !adminMenuList) {
      return;
    }

    adminMenuCount.textContent = `${menuItems.length} items`;
    adminMenuList.innerHTML = menuItems
      .map(
        (item) => `
          <div class="admin-card">
            <h4>${item.name}</h4>
            <p>${item.category} · ${ui.formatPrice(item.price)}</p>
          </div>
        `,
      )
      .join("");
  }

  function renderUsers() {
    if (!adminList || !adminUserCount) {
      return;
    }

    const usernames = state.listStoredUsernames();
    adminUserCount.textContent = `${usernames.length} users`;

    if (!usernames.length) {
      adminList.innerHTML = `<div class="admin-card"><h3>No users stored yet.</h3><p>Log in with demo accounts and place orders to populate this page.</p></div>`;
      return;
    }

    adminList.innerHTML = usernames
      .map((username) => {
        const userState = state.readUserState(username);
        const orderCount = userState.orders.length;
        const cartCount = ui.totalItems(userState.cart);
        const lastOrder = userState.orders[0];

        return `
          <article class="admin-card">
            <h3>${ui.escapeHtml(username)}</h3>
            <p>${cartCount} cart items · ${orderCount} orders</p>
            ${lastOrder ? `<p>Last order: ${lastOrder.id} · ${ui.formatPrice(lastOrder.total)}</p>` : "<p>No orders yet.</p>"}
          </article>
        `;
      })
      .join("");
  }

  renderMenuOverview();
  renderUsers();
})();
