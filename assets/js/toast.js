(function () {
  const container = document.createElement("div");
  container.className = "toast-container";
  document.body.appendChild(container);

  window.showToast = function (message, type = "success") {
    const toast = document.createElement("div");

    toast.className = `toast ${type}`;

    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  };
})();
