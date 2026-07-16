(function () {
  const config = window.FleeschConfig;
  const state = window.FleeschState;
  const ui = window.FleeschUI;

  function isLoggedIn() {
    return Boolean(state.getCurrentUser());
  }

  function requireAuth() {
    if (isLoggedIn()) {
      return true;
    }

    if (!window.location.pathname.endsWith(config.loginPath)) {
      window.location.href = config.loginPath;
    }

    return false;
  }

  function login(username, password) {
    const safeUsername = state.normalizeUsername(username);
    const safePassword = state.normalizeUsername(password);

    if (!safeUsername || !safePassword) {
      return null;
    }

    state.setCurrentUser(safeUsername);
    state.migrateLegacyState(safeUsername);
    return safeUsername;
  }

  function logout() {
    state.clearCurrentUser();
    window.location.href = config.loginPath;
  }

  function closeAuthDropdown(slot) {
    slot.querySelector("[data-auth-menu]")?.setAttribute("hidden", "");
    slot.querySelector("[data-auth-toggle]")?.setAttribute("aria-expanded", "false");
  }

  function toggleAuthDropdown(slot) {
    const menu = slot.querySelector("[data-auth-menu]");
    const toggle = slot.querySelector("[data-auth-toggle]");

    if (!menu || !toggle) {
      return;
    }

    const isOpen = !menu.hasAttribute("hidden");

    if (isOpen) {
      closeAuthDropdown(slot);
      return;
    }

    menu.removeAttribute("hidden");
    toggle.setAttribute("aria-expanded", "true");
  }

  function renderAuthSlot(slot) {
    if (!slot) {
      return;
    }

    const currentUser = state.getCurrentUser();

    if (!currentUser) {
      slot.innerHTML = `<a class="auth-link" href="${config.loginPath}">Log in →</a>`;
      return;
    }

    slot.innerHTML = `
      <div class="auth-dropdown">
        <button class="auth-toggle" type="button" data-auth-toggle aria-expanded="false" aria-haspopup="true">
          <span class="auth-user">${ui.escapeHtml(currentUser)}</span>
          <span class="auth-arrow" aria-hidden="true">▾</span>
        </button>
        <div class="auth-menu" data-auth-menu hidden>
          <button class="auth-menu-item" type="button" data-logout>Log out</button>
        </div>
      </div>
    `;

    const dropdown = slot.querySelector(".auth-dropdown");
    const toggle = slot.querySelector("[data-auth-toggle]");
    const menu = slot.querySelector("[data-auth-menu]");

    toggle?.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleAuthDropdown(slot);
    });

    menu?.addEventListener("click", (event) => {
      event.stopPropagation();
    });

    slot.querySelector("[data-logout]")?.addEventListener("click", logout);

    document.addEventListener("click", (event) => {
      if (!dropdown || !dropdown.contains(event.target)) {
        closeAuthDropdown(slot);
      }
    });
  }

  function isAdminUser() {
    return state.getCurrentUser().toLowerCase() === "admin";
  }

  window.FleeschAuth = {
    isLoggedIn,
    requireAuth,
    login,
    logout,
    renderAuthSlot,
    isAdminUser,
  };
})();
