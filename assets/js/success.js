const orderIdElement = document.getElementById("orderId");
const orderDateElement = document.getElementById("orderDate");
const paymentMethodElement = document.getElementById("paymentMethod");
const totalAmountElement = document.getElementById("totalAmount");

const lastOrderId = localStorage.getItem("lastOrderId");

const orders =
    JSON.parse(localStorage.getItem("orders")) || [];

const order = orders.find(function(item) {

    return item.orderId === lastOrderId;

});

if (order) {

    orderIdElement.textContent = order.orderId;

    orderDateElement.textContent = order.orderDate;

    paymentMethodElement.textContent =
        order.paymentMethod || "Not Available";

    totalAmountElement.textContent =
        order.total || "₹0";

} else {

    orderIdElement.textContent = "Not Found";

    orderDateElement.textContent = "-";

    paymentMethodElement.textContent = "-";

    totalAmountElement.textContent = "₹0";

}


// Continue Shopping

document
    .getElementById("shoppingBtn")
    .addEventListener("click", function() {

        window.location.href = "index.html";

    });


// My Orders

document
    .getElementById("ordersBtn")
    .addEventListener("click", function() {

        window.location.href = "orders.html";

    });