"use strict";

const NOTIFICATION_KEY = "adminNotifications";
const ORDER_STATE_KEY = "adminNotificationOrderState";
const MAX_NOTIFICATIONS = 50;

const getElement = (id) => document.getElementById(id);

function getNotifications() {
  try {
    const data = JSON.parse(
      localStorage.getItem(NOTIFICATION_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveNotifications(notifications) {
  try {
    localStorage.setItem(
      NOTIFICATION_KEY,
      JSON.stringify(notifications.slice(0, MAX_NOTIFICATIONS))
    );
  } catch {
    console.warn("Unable to save notifications.");
  }
}

function getOrderState() {
  try {
    const data = JSON.parse(
      localStorage.getItem(ORDER_STATE_KEY) || "{}"
    );

    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

function saveOrderState(state) {
  localStorage.setItem(ORDER_STATE_KEY, JSON.stringify(state));
}

function escapeNotification(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getOrderId(order, index) {
  return String(order?.id ?? `order-${index}`);
}

function getCustomerName(order) {
  const customer = order?.customer || {};

  return (
    customer.fullName ||
    order?.name ||
    order?.userName ||
    "Guest"
  );
}

function getOrderStatus(order) {
  return String(order?.status || "Pending").trim();
}

function notificationExists(key) {
  return getNotifications().some(
    (notification) => notification.eventKey === key
  );
}

function createNotification(
  title,
  message,
  type = "info",
  eventKey = ""
) {
  if (eventKey && notificationExists(eventKey)) return;

  const notification = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title,
    message,
    type,
    eventKey,
    read: false,
    createdAt: new Date().toISOString()
  };

  saveNotifications([notification, ...getNotifications()]);
  renderNotifications();
}

function syncOrderNotifications(orders, initialLoad = false) {
  if (!Array.isArray(orders)) return;

  const previousState = getOrderState();
  const currentState = {};

  orders.forEach((order, index) => {
    const orderId = getOrderId(order, index);
    const status = getOrderStatus(order);
    const customerName = getCustomerName(order);

    currentState[orderId] = status;

    if (!previousState[orderId]) {
      createNotification(
        initialLoad ? "Pending order" : "New order received",
        `Order #${orderId} from ${customerName} is ${status.toLowerCase()}.`,
        initialLoad ? "warning" : "order",
        `order-created-${orderId}`
      );
    }

    if (
      previousState[orderId] &&
      previousState[orderId] !== status &&
      status.toLowerCase() === "pending"
    ) {
      createNotification(
        "Order is pending",
        `Order #${orderId} from ${customerName} is now pending.`,
        "warning",
        `order-pending-${orderId}-${status}`
      );
    }
  });

  saveOrderState(currentState);
}

function removeNotification(id) {
  saveNotifications(
    getNotifications().filter(
      (notification) => notification.id !== id
    )
  );

  renderNotifications();
}

function markNotificationRead(id) {
  saveNotifications(
    getNotifications().map((notification) =>
      notification.id === id
        ? { ...notification, read: true }
        : notification
    )
  );

  renderNotifications();
}

function markAllNotificationsRead() {
  saveNotifications(
    getNotifications().map((notification) => ({
      ...notification,
      read: true
    }))
  );

  renderNotifications();
}

function clearNotifications() {
  saveNotifications([]);
  renderNotifications();
}

function renderNotifications() {
  const list = getElement("notificationList");
  const count = getElement("notificationCount");
  const button = getElement("notificationBtn");
  const dot = button?.querySelector(".notifyDot");

  if (!list) return;

  const notifications = getNotifications();
  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  if (count) {
    count.textContent = unreadCount > 99 ? "99+" : unreadCount;
    count.hidden = unreadCount === 0;
  }

  if (dot) dot.hidden = unreadCount === 0;
  button?.classList.toggle("hasUnread", unreadCount > 0);

  list.innerHTML = notifications.length
    ? notifications
        .map(
          (notification) => `
            <article
              class="notificationItem ${
                notification.read ? "" : "unread"
              }"
              data-notification-id="${escapeNotification(
                notification.id
              )}"
              tabindex="0"
              role="button"
            >
              <div class="notificationItemIcon ${
                notification.type || "info"
              }">
                <i class="fa-solid ${
                  notification.type === "order"
                    ? "fa-cart-shopping"
                    : notification.type === "warning"
                    ? "fa-triangle-exclamation"
                    : notification.type === "success"
                    ? "fa-circle-check"
                    : "fa-bell"
                }"></i>
              </div>

              <div class="notificationItemContent">
                <strong>${escapeNotification(
                  notification.title
                )}</strong>

                <p>${escapeNotification(
                  notification.message
                )}</p>

                <small class="notificationTime">
                  ${new Date(notification.createdAt).toLocaleString()}
                </small>
              </div>

              <button
                type="button"
                class="notificationRemove"
                data-remove-notification="${escapeNotification(
                  notification.id
                )}"
                aria-label="Remove notification"
                title="Remove notification"
              >
                <i class="fa-solid fa-xmark"></i>
              </button>
            </article>
          `
        )
        .join("")
    : `
      <div class="notificationEmpty">
        <i class="fa-regular fa-bell-slash"></i>
        <strong>No notifications</strong>
        <span>You are all caught up.</span>
      </div>
    `;
}

function buildNotificationPanel(wrapper) {
  wrapper.insertAdjacentHTML(
    "beforeend",
    `
      <section
        class="notificationPanel"
        aria-label="Notifications"
        aria-hidden="true"
      >
        <header class="notificationHeader">
          <div class="notificationTitle">
            <i class="fa-solid fa-bell"></i>
            <span>Notifications</span>
            <span id="notificationCount" class="notificationCount" hidden>
              0
            </span>
          </div>

          <div class="notificationActions">
            <button type="button" id="markNotificationsRead">
              Mark read
            </button>

            <button type="button" id="clearNotifications">
              Clear
            </button>
          </div>
        </header>

        <div id="notificationList" class="notificationList"></div>

        <footer class="notificationFooter">
          Notifications are saved on this device
        </footer>
      </section>
    `
  );
}

function setupNotifications() {
  const button = getElement("notificationBtn");

  if (!button || getElement("notificationWrapper")) return;

  const wrapper = document.createElement("div");
  wrapper.id = "notificationWrapper";
  wrapper.className = "notificationWrapper";

  button.parentNode.insertBefore(wrapper, button);
  wrapper.appendChild(button);

  buildNotificationPanel(wrapper);

  const panel = wrapper.querySelector(".notificationPanel");

  button.addEventListener("click", (event) => {
    event.stopPropagation();

    const isOpen = wrapper.classList.toggle("open");

    button.setAttribute("aria-expanded", String(isOpen));
    panel.setAttribute("aria-hidden", String(!isOpen));
  });

  wrapper.addEventListener("click", (event) => {
    const removeButton = event.target.closest(
      "[data-remove-notification]"
    );

    if (removeButton) {
      event.stopPropagation();
      removeNotification(
        removeButton.dataset.removeNotification
      );
      return;
    }

    const item = event.target.closest("[data-notification-id]");

    if (item) {
      markNotificationRead(item.dataset.notificationId);
    }
  });

  getElement("markNotificationsRead")?.addEventListener(
    "click",
    markAllNotificationsRead
  );

  getElement("clearNotifications")?.addEventListener(
    "click",
    clearNotifications
  );

  document.addEventListener("click", (event) => {
    if (!wrapper.contains(event.target)) {
      wrapper.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      panel.setAttribute("aria-hidden", "true");
    }
  });

  window.addEventListener("ordersUpdated", (event) => {
    syncOrderNotifications(event.detail, false);
  });

  window.addEventListener("storage", (event) => {
    if (event.key === NOTIFICATION_KEY) {
      renderNotifications();
    }

    if (event.key === "orders") {
      syncOrderNotifications(
        JSON.parse(event.newValue || "[]"),
        false
      );
    }
  });

  renderNotifications();

  const existingOrders = getOrdersFromStorage();
  syncOrderNotifications(existingOrders, true);

  if (!localStorage.getItem("notificationWelcomeShown")) {
    createNotification(
      "Welcome to Admin Dashboard",
      "Your notification center is ready.",
      "success",
      "welcome-notification"
    );

    localStorage.setItem("notificationWelcomeShown", "true");
  }
}

function getOrdersFromStorage() {
  try {
    const data = JSON.parse(
      localStorage.getItem("orders") || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function initializeNotifications() {
  setupNotifications();
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeNotifications
  );
} else {
  initializeNotifications();
}

window.createNotification = createNotification;
window.renderNotifications = renderNotifications;
window.syncOrderNotifications = syncOrderNotifications;