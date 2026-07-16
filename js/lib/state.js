(function () {
  const config = window.FleeschConfig;
  const currentUserKey = `${config.storagePrefix}:currentUser`;

  function userStateKey(username) {
    return `${config.storagePrefix}:user:${encodeURIComponent(username)}:state`;
  }

  function defaultState() {
    return { cart: [], orders: [] };
  }

  function readJson(key, fallback) {
    try {
      const rawValue = localStorage.getItem(key);
      return rawValue ? JSON.parse(rawValue) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function normalizeUsername(value) {
    return String(value || "").trim();
  }

  function getCurrentUser() {
    return normalizeUsername(localStorage.getItem(currentUserKey));
  }

  function setCurrentUser(username) {
    localStorage.setItem(currentUserKey, normalizeUsername(username));
  }

  function clearCurrentUser() {
    localStorage.removeItem(currentUserKey);
  }

  function readUserState(username) {
    return readJson(userStateKey(username), defaultState());
  }

  function writeUserState(username, state) {
    writeJson(userStateKey(username), {
      cart: Array.isArray(state?.cart) ? state.cart : [],
      orders: Array.isArray(state?.orders) ? state.orders : [],
    });
  }

  function updateUserState(username, updater) {
    const nextState = updater(readUserState(username));
    writeUserState(username, nextState);
    return nextState;
  }

  function readLegacyState() {
    try {
      const parsedState = JSON.parse(window.name || "{}");

      if (Array.isArray(parsedState)) {
        return { cart: parsedState, orders: [] };
      }

      return {
        cart: Array.isArray(parsedState.cart) ? parsedState.cart : [],
        orders: Array.isArray(parsedState.orders) ? parsedState.orders : [],
      };
    } catch {
      return defaultState();
    }
  }

  function migrateLegacyState(username) {
    const existingState = readUserState(username);

    if (existingState.cart.length || existingState.orders.length) {
      return existingState;
    }

    const legacyState = readLegacyState();
    if (!legacyState.cart.length && !legacyState.orders.length) {
      return existingState;
    }

    writeUserState(username, legacyState);
    window.name = "";
    return legacyState;
  }

  function clearUserState(username) {
    localStorage.removeItem(userStateKey(username));
  }

  function listStoredUsernames() {
    const usernames = [];

    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);

      if (!key || !key.startsWith(`${config.storagePrefix}:user:`) || !key.endsWith(":state")) {
        continue;
      }

      const encodedUsername = key
        .slice(`${config.storagePrefix}:user:`.length, -":state".length);

      try {
        usernames.push(decodeURIComponent(encodedUsername));
      } catch {
        usernames.push(encodedUsername);
      }
    }

    return usernames.sort((left, right) => left.localeCompare(right));
  }

  window.FleeschState = {
    normalizeUsername,
    getCurrentUser,
    setCurrentUser,
    clearCurrentUser,
    readUserState,
    writeUserState,
    updateUserState,
    migrateLegacyState,
    clearUserState,
    listStoredUsernames,
  };
})();
