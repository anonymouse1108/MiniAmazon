const cartItems = document.getElementById("cartItems");

let cart = getCart();

function saveAndRefresh() {
    saveCart(cart);
    cart = getCart();
    showCart();
}

function showCart() {
    cartItems.innerHTML = "";

    const existingTotal = document.querySelector(".totalBox");
if (existingTotal) {
    existingTotal.remove();
}

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div style="text-align:center; padding:80px;">
                <h2>🛒 Your Cart is Empty</h2>
                <p>Add some products to continue shopping.</p>
            </div>
        `;
        return; 
    }

    let grandTotal = 0;
    let totalItems = 0;

    cart.forEach((product, index) => {

product.quantity = product.quantity || 1;


        const subtotal = product.price * product.quantity;
        grandTotal += subtotal;
        totalItems += product.quantity;


        const card = document.createElement("div");
        card.className = "cart-card";
        card.innerHTML = `
            <img src="${product.image}" alt="${product.title}">
            <div class="cart-info">
                <h2>${product.title}</h2>
                <h3>₹${product.price}</h3>
                <p><b>Quantity:</b></p>
                
                <div class="quantity">
                    <button onclick="decreaseQuantity(${index})">−</button>
                    <span>${product.quantity}</span>
                    <button onclick="increaseQuantity(${index})">+</button>
                </div>

                <p class="subtotal">Subtotal : ₹${subtotal}</p>
                <button class="removeBtn" onclick="removeItem(${index})">Remove</button>
            </div>
        `;

        cartItems.appendChild(card);
    });

    const totalBox = document.createElement("div");
    totalBox.className = "totalBox";
    totalBox.innerHTML = `
        <h2>Price Details</h2>
        <hr><br>
        <p>Total Items : <b>${totalItems}</b></p>
        <h1>Total : ₹${grandTotal}</h1>
        <button class="checkoutBtn">Proceed to Checkout</button>
    `;
document.querySelector(".container").appendChild(totalBox);

const checkoutBtn = document.querySelector(".checkoutBtn");

checkoutBtn.addEventListener("click", function () {

    if (cart.length === 0) {

        showToast("Your cart is empty.", "warning");

        return;

    }

    window.location.href = "checkout.html";

});
}
function increaseQuantity(index) {

    const product = cart[index];

    const stock = Number(product.stock) || 0;

    if (product.quantity >= stock) {

        showToast(
    `Only ${stock} item(s) available in stock.`,
    "warning"
);

        return;
    }

product.quantity++;

saveAndRefresh();

showToast(
    "Quantity updated.",
    "success"
);
};

function decreaseQuantity(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1); 
    }
    saveAndRefresh();
}


function removeItem(index) {

    const removedProduct = cart[index];

    cart.splice(index, 1);

    saveAndRefresh();

    showToast(
        removedProduct.title + " removed from cart.",
        "info"
    );

}
showCart();