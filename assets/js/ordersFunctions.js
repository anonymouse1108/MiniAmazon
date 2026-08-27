// Get all orders
function getOrders() {

    try {

        const orders =
            JSON.parse(localStorage.getItem("orders") || "[]");

        return Array.isArray(orders)
            ? orders
            : [];

    } catch(error) {

        console.error(error);
        return [];

    }

}


// Save all orders
function saveOrders(orders) {

    if (!Array.isArray(orders)) {
        return;
    }

    localStorage.setItem(
        "orders",
        JSON.stringify(orders)
    );

}


// Generate Order ID
function generateOrderId() {

    return "ORD" + Date.now();

}