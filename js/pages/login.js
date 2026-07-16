(function () {
  const auth = window.FleeschAuth;
  const state = window.FleeschState;

  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");
  const loginHint = document.getElementById("loginHint");

  if (auth.isLoggedIn()) {
    window.location.href = window.FleeschConfig.homePath;
    return;
  }

  if (loginHint) {
    loginHint.textContent = "Demo login: use any username and password. Each username gets its own cart and history.";
  }

  if (!loginForm) {
    return;
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(loginForm);
    const username = String(formData.get("username") || "").trim();
    const password = String(formData.get("password") || "").trim();

    if (!username || !password) {
      if (loginMessage) {
        loginMessage.textContent = "Enter any username and password to continue.";
      }
      return;
    }

    const signedInUser = auth.login(username, password);

    if (!signedInUser) {
      if (loginMessage) {
        loginMessage.textContent = "Enter any username and password to continue.";
      }
      return;
    }

    if (loginMessage) {
      loginMessage.textContent = `Welcome, ${state.getCurrentUser()}. Redirecting to your private Fleesch session.`;
    }

    window.location.href = window.FleeschConfig.homePath;
  });
})();
