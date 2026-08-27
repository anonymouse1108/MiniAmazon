"use strict";

// Get page elements
const orderIdInput = document.getElementById("orderIdInput");
const trackOrderBtn = document.getElementById("trackOrderBtn");
const trackingResult = document.getElementById("trackingResult");
const trackMessage = document.getElementById("trackMessage");
const logo = document.getElementById("logo");
const backHomeBtn = document.getElementById("backHomeBtn");

// Navigate to the home page
if (logo) {
    logo.addEventListener("click", function () {
        window.location.href = "index.html";
    });
}

if (backHomeBtn) {
    backHomeBtn.addEventListener("click", function () {
        window.location.href = "index.html";
    });
}

// Read saved orders
function getOrders() {
    try {
        return JSON.parse(localStorage.getItem("orders")) || [];
    } catch (error) {
        console.error("Unable to read orders:", error);
        return [];
    }
}

// Get the logged-in user
function getUser() {
    try {
        if (typeof getCurrentUser === "function") {
            return getCurrentUser();
        }

        return JSON.parse(localStorage.getItem("currentUser"));
    } catch (error) {
        return null;
    }
}

// Get a consistent order ID
function getOrderId(order) {
    return String(order.orderId || order.id || "").trim();
}

// Get products from an order
function getProducts(order) {
    if (Array.isArray(order.products)) {
        return order.products;
    }

    if (Array.isArray(order.items)) {
        return order.items;
    }

    return [];
}

// Display a tracking message
function showMessage(message, type = "error") {
    trackMessage.textContent = message;
    trackMessage.className = "track-message " + type;
}

// Clear the tracking message
function clearMessage() {
    trackMessage.textContent = "";
    trackMessage.className = "track-message";
}

// Find the current status position
function getStatusIndex(status) {
    const statuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Dispatched",
        "Delivered"
    ];

    return statuses.indexOf(status);
}

// Return status display details
function getStatusInfo(status) {
    const statusData = {
        Pending: {
            icon: "⏳",
            title: "Order Placed",
            description: "Your order has been received successfully."
        },
        Processing: {
            icon: "⚙️",
            title: "Processing",
            description: "Your order is being prepared."
        },
        Shipped: {
            icon: "🚚",
            title: "Shipped",
            description: "Your order has been shipped."
        },
        Dispatched: {
            icon: "📦",
            title: "Dispatched",
            description: "Your order is on its way to you."
        },
        Delivered: {
            icon: "✅",
            title: "Delivered",
            description: "Your order has been delivered successfully."
        },
        Cancelled: {
            icon: "❌",
            title: "Order Cancelled",
            description: "This order has been cancelled."
        }
    };

    return statusData[status] || {
        icon: "⏳",
        title: status || "Pending",
        description: "Your order is being processed."
    };
}

// Render order tracking details
function renderTracking(order) {
    const status = order.status || "Pending";
    const products = getProducts(order);
    let productsHTML = "";

    products.forEach(function (product) {
        const quantity = Number(product.quantity || product.qty || 1);
        const price = Number(product.price) || 0;

        productsHTML += `
            <div class="tracking-product">
                <img
                    src="${product.image || ""}"
                    alt="${product.title || product.name || "Product"}"
                >
                <div>
                    <h4>${product.title || product.name || "Product"}</h4>
                    <p>Quantity: ${quantity}</p>
                    <p>Price: ₹${price}</p>
                </div>
            </div>
        `;
    });

    // Show cancelled order details
    if (status === "Cancelled") {
        trackingResult.innerHTML = `
            <div class="tracking-card">
                <div class="tracking-order-header">
                    <div>
                        <h2>Order #${getOrderId(order)}</h2>
                        <p>Order Date: ${order.orderDate || "-"}</p>
                    </div>
                    <span class="tracking-status cancelled">
                        ❌ Cancelled
                    </span>
                </div>

                <div class="cancelled-box">
                    <div class="cancelled-icon">❌</div>
                    <h2>Order Cancelled</h2>
                    <p>This order has been cancelled.</p>
                </div>

                <div class="tracking-products">
                    <h3>Ordered Products</h3>
                    ${productsHTML}
                </div>

                <div class="tracking-total">
                    <strong>Total:</strong>
                    <strong>₹${order.total || 0}</strong>
                </div>
            </div>
        `;

        return;
    }

    const currentIndex = getStatusIndex(status);
    const statuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Dispatched",
        "Delivered"
    ];

    let timelineHTML = "";

    statuses.forEach(function (step, index) {
        const info = getStatusInfo(step);
        let className = "";

        if (index < currentIndex) {
            className = "completed";
        } else if (index === currentIndex) {
            className = "active";
        }

        if (step === "Pending") {
            className += " first-step";
        }

        timelineHTML += `
            <div class="timeline-step ${className}">
                <div class="timeline-icon">${info.icon}</div>
                <div class="timeline-content">
                    <h3>${info.title}</h3>
                    <p>${info.description}</p>
                </div>
            </div>
        `;
    });

    trackingResult.innerHTML = `
        <div class="tracking-card">
            <div class="tracking-order-header">
                <div>
                    <h2>Order #${getOrderId(order)}</h2>
                    <p>Order Date: ${order.orderDate || "-"}</p>
                </div>

                <span class="tracking-status">
                    ${getStatusInfo(status).icon}
                    ${status}
                </span>
            </div>

            <div class="tracking-timeline">
                ${timelineHTML}
            </div>

            <div class="tracking-products">
                <h3>🛍️ Ordered Products</h3>
                ${productsHTML}
            </div>

            <div class="tracking-details">
                <div>
                    <strong>Payment</strong>
                    <span>${order.paymentMethod || order.payment || "COD"}</span>
                </div>

                <div>
                    <strong>Delivery</strong>
                    <span>₹${order.deliveryCharge || 0}</span>
                </div>

                <div>
                    <strong>Total</strong>
                    <span>₹${order.total || 0}</span>
                </div>
            </div>

            <div class="current-status-box">
                <div class="current-status-icon">
                    ${getStatusInfo(status).icon}
                </div>

                <div>
                    <h3>Current Status</h3>
                    <p>${getStatusInfo(status).title}</p>
                </div>
            </div>
        </div>
    `;
}

// Find and display an order
function trackOrder() {
    clearMessage();

    const enteredId = orderIdInput.value.trim();

    if (!enteredId) {
        showMessage("Please enter your Order ID.", "error");
        trackingResult.innerHTML = "";
        return;
    }

    const orders = getOrders();

    if (orders.length === 0) {
        showMessage("No orders found.", "error");
        trackingResult.innerHTML = "";
        return;
    }

    const user = getUser();

    const order = orders.find(function (item) {
        const itemId = getOrderId(item);
        const idMatches = itemId.toLowerCase() === enteredId.toLowerCase();

        if (!idMatches) {
            return false;
        }

        // Restrict results to the logged-in user
        if (user && user.email) {
            return (
                item.userEmail === user.email ||
                item.email === user.email ||
                item.customer?.email === user.email
            );
        }

        return true;
    });

    if (!order) {
        showMessage("Order not found. Please check your Order ID.", "error");
        trackingResult.innerHTML = "";
        return;
    }

    showMessage("Order found successfully.", "success");
    renderTracking(order);
}

// Track orders when the button is clicked
if (trackOrderBtn) {
    trackOrderBtn.addEventListener("click", trackOrder);
}

// Track orders when Enter is pressed
if (orderIdInput) {
    orderIdInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            trackOrder();
        }
    });
}

// Load an order from the URL
const params = new URLSearchParams(window.location.search);
const urlOrderId = params.get("orderId");

if (urlOrderId) {
    orderIdInput.value = urlOrderId;
    trackOrder();
}