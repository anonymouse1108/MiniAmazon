const wishlistItems = document.getElementById("wishlistItems");

let wishlist = getWishlist();

showWishlist();

function showWishlist() {

    wishlist = getWishlist();

    wishlistItems.innerHTML = "";

    if (wishlist.length === 0) {

        wishlistItems.innerHTML = `
            <div class="emptyWishlist">
                <h2>❤️ Your Wishlist is Empty</h2>
                <p>Add your favourite products here.</p>
            </div>
        `;

        return;
    }

    wishlist.forEach((product, index) => {

        const card = document.createElement("div");

        card.className = "wishlist-card";

        card.innerHTML = `

            <img src="${product.image}" alt="${product.title}">

            <div class="wishlist-info">

                <h2>${product.title}</h2>

                <h3>₹${product.price}</h3>

                <div class="button-group">

                    <button class="cartBtn"
                        onclick="moveToCart(${index})">
                        🛒 Add to Cart
                    </button>

                    <button class="removeBtn"
                        onclick="removeWishlistItem(${index})">
                        🗑 Remove
                    </button>

                </div>

            </div>

        `;

        wishlistItems.appendChild(card);

    });

}

function removeWishlistItem(index){

    const removedProduct = wishlist[index];

    wishlist.splice(index,1);

    saveWishlist(wishlist);

    showWishlist();

    showToast(
        removedProduct.title + " removed from Wishlist.",
        "info"
    );

}

function moveToCart(index){

if(!checkSession()){

    showToast("Please login first.", "warning");

    setTimeout(() => {

        window.location.href = "login.html";

    }, 1000);

    return;

}

    addProductToCart(wishlist[index]);

    wishlist.splice(index,1);

    saveWishlist(wishlist);

    showWishlist();

   showToast(
    "Product moved to Cart!",
    "success"
);

}

const logo=document.getElementById("logo");

if(logo){

    logo.addEventListener("click",function(){

        window.location.href="index.html";

    });

}