(function () {
  const priceFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  function formatPrice(value) {
    return priceFormatter.format(value);
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      switch (character) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        case "'":
          return "&#39;";
        default:
          return character;
      }
    });
  }

  function totalItems(items) {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }

  function totalPrice(items) {
    return items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  }

  window.FleeschUI = {
    formatPrice,
    formatDate,
    escapeHtml,
    totalItems,
    totalPrice,
  };
})();
