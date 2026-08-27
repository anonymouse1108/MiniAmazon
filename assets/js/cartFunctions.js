"use strict";

// GET CURRENT USER'S CART
function getCart() {

    const user = getCurrentUser();

    if (!user) return [];

    return JSON.parse(
        localStorage.getItem("cart_" + user.email)
    ) || [];
}


// SAVE CURRENT USER'S CART
function saveCart(cart) {

    const user = getCurrentUser();

    if (!user) return;

    localStorage.setItem(
        "cart_" + user.email,
        JSON.stringify(cart)
    );
}


// ADD PRODUCT TO CART
function addProductToCart(product, quantity = 1) {

    // CHECK PRODUCT STOCK
    const stock = Number(product.stock);

    if (!Number.isFinite(stock) || stock <= 0) {

        if (typeof showToast === "function") {
            showToast(
                "This product is out of stock.",
                "warning"
            );
        }

        return false;
    }


    // CHECK REQUESTED QUANTITY
    if (quantity > stock) {

        if (typeof showToast === "function") {
            showToast(
                `Only ${stock} item(s) are available.`,
                "warning"
            );
        }

        return false;
    }


    let cart = getCart();

    const item = cart.find(
        p => p.id === product.id
    );


    if (item) {

        const newQuantity =
            Number(item.quantity) + Number(quantity);

        if (newQuantity > stock) {

            if (typeof showToast === "function") {
                showToast(
                    `Only ${stock} item(s) are available.`,
                    "warning"
                );
            }

            return false;
        }

        item.quantity = newQuantity;

    } else {

        cart.push({
            ...product,
            quantity: quantity
        });
    }


    saveCart(cart);

    return true;
}


// GET TOTAL CART COUNT
function getCartCount() {

    return getCart().reduce(
        (total, item) =>
            total + Number(item.quantity || 0),
        0
    );
}