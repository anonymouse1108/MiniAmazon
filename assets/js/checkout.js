function validateCheckout() {

    if (fullName.value.trim() === "") {
        showToast("Please enter your Full Name.", "warning");
        fullName.focus();
        return false;
    }

    if (phone.value.trim() === "") {
        showToast("Please enter your Phone Number.", "warning");
        phone.focus();
        return false;
    }

    if (!/^[0-9]{10}$/.test(phone.value.trim())) {
        showToast("Phone Number must contain exactly 10 digits.", "warning");
        phone.focus();
        return false;
    }

    if (email.value.trim() === "") {
        showToast("Please enter your Email.", "warning");
        email.focus();
        return false;
    }

    if (address.value.trim() === "") {
        showToast("Please enter your Address.", "warning");
        address.focus();
        return false;
    }

    if (city.value.trim() === "") {
        showToast("Please enter your City.", "warning");
        city.focus();
        return false;
    }

    if (state.value.trim() === "") {
        showToast("Please enter your State.", "warning");
        state.focus();
        return false;
    }

    if (!/^[0-9]{6}$/.test(pincode.value.trim())) {
        showToast("Please enter a valid 6 digit Pincode.", "warning");
        pincode.focus();
        return false;
    }

    return true;
}

// Protect Checkout Page
if (!checkSession()) {

    showToast("Please login first.", "warning");

    setTimeout(() => {
        window.location.href = "login.html";
    }, 1000);

}

const paymentOptions =
document.querySelectorAll('input[name="payment"]');

let paymentMethod = "Cash on Delivery";

function savePaymentMethod() {

const user = getCurrentUser();

if(!user) return;

localStorage.setItem(

"payment_" + user.email,

paymentMethod

);

}

// Current user's cart
const buyNowProduct = JSON.parse(
    localStorage.getItem("buyNowProduct")
);

let cart;

if (buyNowProduct) {

    cart = [
        {
            ...buyNowProduct,
            quantity: Number(buyNowProduct.quantity) || 1
        }
    ];

} else {

    cart = getCart();

}

const checkoutItems = document.getElementById("checkoutItems");
const continueBtn = document.getElementById("continueBtn");
const totalItems = document.getElementById("totalItems");
const subtotal = document.getElementById("subtotal");
const grandTotal = document.getElementById("grandTotal");

let delivery = 50;

const deliveryCharge = document.getElementById("deliveryCharge");
const deliveryText = document.getElementById("delivery");
const deliveryOptions = document.querySelectorAll('input[name="delivery"]');

const fullName = document.getElementById("fullName");
const phone = document.getElementById("phone");
const email = document.getElementById("email");
const address = document.getElementById("address");
const city = document.getElementById("city");
const state = document.getElementById("state");
const pincode = document.getElementById("pincode");

// Save Customer Information

function saveCustomerInfo() {

    const user = getCurrentUser();

    if (!user) return;

    const customer = {

        fullName: fullName.value.trim(),
        phone: phone.value.trim(),
        email: email.value.trim(),
        address: address.value.trim(),
        city: city.value.trim(),
        state: state.value.trim(),
        pincode: pincode.value.trim()

    };

    localStorage.setItem(
        "customer_" + user.email,
        JSON.stringify(customer)
    );

}

// Load Customer Information

function loadCustomerInfo() {

    const user = getCurrentUser();

    if (!user) return;

    fullName.value = user.name || "";
    email.value = user.email || "";

    const customer = JSON.parse(
        localStorage.getItem("customer_" + user.email)
    );

    if (!customer) return;

    phone.value = customer.phone || "";
    address.value = customer.address || "";
    city.value = customer.city || "";
    state.value = customer.state || "";
    pincode.value = customer.pincode || "";

}

// Load Delivery Option

function loadDeliveryOption() {

    const user = getCurrentUser();

    if (!user) return;

    const savedDelivery = localStorage.getItem(
        "deliveryCharge_" + user.email
    );

    if (!savedDelivery) return;

    delivery = Number(savedDelivery);

    deliveryOptions.forEach(option => {

        if (Number(option.value) === delivery) {

            option.checked = true;

        }

    });

}

function loadPaymentMethod() {

    const user = getCurrentUser();

    if (!user) return;

    const savedPayment = localStorage.getItem(
        "payment_" + user.email
    );

    if (!savedPayment) return;

    paymentMethod = savedPayment;

    paymentOptions.forEach(option => {

        if (option.value === savedPayment) {

            option.checked = true;

        }

    });

}

// Show Checkout


function showCheckout() {

    checkoutItems.innerHTML = "";

    let subtotalAmount = 0;
    let totalQuantity = 0;

  if (cart.length === 0) {

    checkoutItems.innerHTML = "<h2>Your cart is empty.</h2>";

    totalItems.textContent = "0";
    subtotal.textContent = "₹0";

    deliveryCharge.textContent = "₹" + delivery;
    deliveryText.textContent = "₹" + delivery;

    grandTotal.textContent = "₹" + delivery;

    return;
}
cart.forEach(product => {

    const quantity = product.quantity || 1;

    const itemTotal = product.price * quantity;

    subtotalAmount += itemTotal;

    totalQuantity += quantity;

    const card = document.createElement("div");

    card.className = "checkoutCard";

    card.innerHTML = `
        <img src="${product.image}" alt="${product.title}">

        <div class="info">
            <h3>${product.title}</h3>
            <p class="price">₹${product.price}</p>
            <p>Quantity : ${quantity}</p>
            <p>Subtotal : ₹${itemTotal}</p>
        </div>
    `;

    checkoutItems.appendChild(card);

});

    totalItems.textContent = totalQuantity;

    subtotal.textContent = "₹" + subtotalAmount;

deliveryCharge.textContent = "₹" + delivery;
deliveryText.textContent = "₹" + delivery;

    grandTotal.textContent = "₹" + (subtotalAmount + delivery);

}

// Initial Load


loadCustomerInfo();

loadDeliveryOption();

loadPaymentMethod();

showCheckout();
// Auto Save Address

[
    phone,
    address,
    city,
    state,
    pincode
].forEach(input => {

    input.addEventListener("input", saveCustomerInfo);

});

// Delivery Change

deliveryOptions.forEach(option => {

    option.addEventListener("change", function () {

        delivery = Number(this.value);

        const user = getCurrentUser();

        if (user) {

            localStorage.setItem(
                "deliveryCharge_" + user.email,
                delivery
            );

        }

        showCheckout();

    });

});
paymentOptions.forEach(option=>{

option.addEventListener("change",function(){

paymentMethod=this.value;

savePaymentMethod();

});

});

continueBtn.addEventListener("click", function () {

 if (cart.length === 0) {

    showToast("Your cart is empty.", "warning");

    return;

}

    if (!validateCheckout()) {
        return;
    }
    const user = getCurrentUser();

    if (!user) return;

const orderId = "ORD" + Date.now();

saveCustomerInfo();

savePaymentMethod();

if (!user) return;
// Create Order
const order = {

    orderId: orderId,

    userEmail: user.email,

    customer: {

        fullName: fullName.value,

        phone: phone.value,

        email: email.value,

        address: address.value,

        city: city.value,

        state: state.value,

        pincode: pincode.value

    },

    products: cart,

    paymentMethod: paymentMethod,

    deliveryCharge: delivery,

    total: grandTotal.textContent,

    orderDate: new Date().toLocaleString(),

    status: "Processing"

};

function getOrders() {

    try {

        const savedOrders =
            localStorage.getItem("orders");

        if (!savedOrders) {
            return [];
        }

        const orders =
            JSON.parse(savedOrders);

        return Array.isArray(orders)
            ? orders
            : [];

    } catch (error) {

        console.error(
            "Unable to read orders:",
            error
        );

        return [];

    }

}


function saveOrders(orders) {

    if (!Array.isArray(orders)) {

        console.error(
            "Orders must be an array."
        );

        return false;

    }

    try {

        localStorage.setItem(
            "orders",
            JSON.stringify(orders)
        );

        window.dispatchEvent(
            new CustomEvent("ordersUpdated")
        );

        console.log(
            "Orders saved successfully:",
            orders
        );

        return true;

    } catch (error) {

        console.error(
            "Unable to save orders:",
            error
        );

        return false;

    }

}

function updateProductStock(orderProducts) {

    if (!Array.isArray(orderProducts)) {
        return;
    }

    const products =
        JSON.parse(localStorage.getItem("products")) || [];

    orderProducts.forEach(orderProduct => {

        const productId =
            orderProduct.id ??
            orderProduct.productId;

        const quantity =
            Number(orderProduct.quantity) || 1;

        const product =
            products.find(product =>
                String(product.id) === String(productId)
            );

        if (!product) {
            return;
        }

        const currentStock =
            Number(product.stock) || 0;

        product.stock =
            Math.max(0, currentStock - quantity);
    });

    localStorage.setItem(
        "products",
        JSON.stringify(products)
    );
}

let orders = getOrders();

// Save new order
orders.push(order);

saveOrders(orders);

// Update product stock
updateProductStock(order.products);

// CREATE ORDER NOTIFICATION
if (typeof notifyOrderPlaced === "function") {

    notifyOrderPlaced(
        `Your order ${orderId} has been placed successfully.`,
        user.email
    );

}
// 🔔 ADMIN NOTIFICATION
if (typeof createAdminNotification === "function") {

    createAdminNotification({

        type: "newOrder",

        title: "New Order Received",

       message:
    `New order ${orderId} has been placed by ${fullName.value}.`,

        orderId: orderId,

        userEmail: user.email

    });

}
localStorage.setItem(
    "lastOrderId",
    orderId
);

    if (buyNowProduct) {

        localStorage.removeItem("buyNowProduct");

    } else {

        saveCart([]);

    }

    cart = [];

showToast("Order placed successfully!", "success");

setTimeout(() => {

    window.location.href = "success.html";

}, 1200);

});
const logo = document.getElementById("logo");

if (logo) {

    logo.addEventListener("click", function () {

        window.location.href = "index.html";

    });

}
