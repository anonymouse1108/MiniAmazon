const productsDiv = document.getElementById("products");
const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const darkModeBtn = document.getElementById("darkModeBtn");
const searchInput = document.getElementById("searchInput");
const categoryBtns = document.querySelectorAll(".categories button");
const wishlistBtn = document.getElementById("wishlistBtn");
const wishlistCount = document.getElementById("wishlistCount");
const profileBtn = document.getElementById("profileBtn");
const profileName = document.getElementById("profileName");
const headerProfileImage = document.getElementById("headerProfileImage");
const logoutBtn = document.getElementById("logoutBtn");
const logo = document.getElementById("logo");

// pagination 
let productsPerPage = 10;
let visibleProducts = 10;

function updateWishlistCount() {

    if (wishlistCount) {

        wishlistCount.textContent = getWishlistCount();

    }

}

function loadProfile() {

    const user = checkSession() ? getCurrentUser() : null;

    if (profileName)
        profileName.textContent = user ? user.name : "Guest";

    // Load Header Profile Image
    if (headerProfileImage && user) {

        const savedImage = localStorage.getItem(
            "profileImage_" + user.email
        );

        if (savedImage) {

            headerProfileImage.src = savedImage;

        }

    }

}

if (profileBtn) {

    profileBtn.addEventListener("click", function () {

        if (!checkSession()) {

            window.location.href = "login.html";
            return;

        }

        window.location.href = "profile.html";

    });

}

// here is the cart option
let selectedCategory = "All";

// here i create function which increases cart count
function updateCartCount() {

    if (cartCount) {

        cartCount.textContent = getCartCount();

    }

}

//here is the function for Add To Cart
function addToCart(product) {

    if (!checkSession()) {

showToast("Please login first.", "warning");

setTimeout(() => {
    window.location.href = "login.html";
}, 1000);

        return;

    }

const added = addProductToCart(product);

if (added) {

    updateCartCount();

    showToast(
        product.title + " 🛒 Product added to cart!"
    );

}
}

//this function is for Show Products
function showProducts(searchText = "") {

    if (!productsDiv || typeof products === "undefined") return;

    productsDiv.innerHTML = "";

    const search = searchText.toLowerCase().trim();

    const filteredProducts = products.filter(product => {

        const matchesSearch =
            product.title.toLowerCase().includes(search);

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (!filteredProducts.length) {

        productsDiv.innerHTML = `
            <h2 style="text-align:center;width:100%;padding:40px;">
                No products found.
            </h2>
        `;

        return;
    }

    // Show only limited products
    const productsToShow =
        filteredProducts.slice(0, visibleProducts);

    productsToShow.forEach(product => {

        const card = document.createElement("div");

        card.className = "card";

        card.innerHTML = `

            <img src="${product.image}" alt="${product.title}">

            <h2>${product.title}</h2>

<div class="price-box">

    ${
        product.originalPrice &&
        product.originalPrice > product.price
            ? `
                <span class="original-price">
                    ₹${Number(product.originalPrice).toLocaleString("en-IN")}
                </span>

                <span class="sale-price">
                    ₹${Number(product.price).toLocaleString("en-IN")}
                </span>
            `
            : `
                <span class="sale-price">
                    ₹${Number(product.price).toLocaleString("en-IN")}
                </span>
            `
    }

    ${
        product.discount > 0
            ? `
                <span class="discount-badge">
                    🔥 ${product.discount}% OFF
                </span>
            `
            : ""
    }

</div>

            <div class="rating-container">

                <span class="stars">⭐⭐⭐⭐⭐</span>

                <span>${Number(product.rating) || 0}</span>

                <span>(${Number(product.reviews) || 0})</span>

            </div>

            <p class="stock">

                ${Number(product.stock) > 0
                    ? `Stock: ${product.stock}`
                    : "Out of Stock"}

            </p>

            <div class="productButtons">

                <button class="wishlistBtn">
                    ❤️
                </button>

                <button
                    class="addBtn"
                    ${Number(product.stock) <= 0 ? "disabled" : ""}>
                    🛒 Add to Cart
                </button>

            </div>
        `;

        // ADD TO CART
        card.querySelector(".addBtn")
            .addEventListener("click", function(e) {

                e.stopPropagation();

                addToCart(product);

            });


        // WISHLIST
        card.querySelector(".wishlistBtn")
            .addEventListener("click", function(e) {

                e.stopPropagation();

                if (!checkSession()) {

showToast("Please login first.", "warning");

setTimeout(() => {
    window.location.href = "login.html";
}, 1000);

                    return;
                }

                const added = addToWishlist(product);

                if (added) {

showToast(product.title +"❤️ Added to wishlist!");

                    updateWishlistCount();

                } else {

showToast("Product already exists in Wishlist.", "info");

                }

            });


        // PRODUCT DETAILS
        card.addEventListener("click", function() {

            window.location.href =
                `product.html?id=${product.id}`;

        });

        productsDiv.appendChild(card);

    });

    // SHOW MORE BUTTON
    let showMoreBtn = document.getElementById("showMoreBtn");

    if (showMoreBtn) {
        showMoreBtn.remove();
    }

    if (visibleProducts < filteredProducts.length) {

        showMoreBtn = document.createElement("button");

        showMoreBtn.id = "showMoreBtn";

        showMoreBtn.textContent = "Show More";

        showMoreBtn.addEventListener("click", function() {

            visibleProducts += productsPerPage;

            showProducts(
                searchInput ? searchInput.value : ""
            );

        });

        productsDiv.parentElement.appendChild(showMoreBtn);

    }

}

if (logoutBtn) {

    logoutBtn.addEventListener("click", function () {

        if (checkSession()) {

            logout();

        } else {

            window.location.href = "login.html";

        }

    });

}

// here i use Search method
if (searchInput) {

    searchInput.addEventListener("input", function () {

        visibleProducts = 10;

        showProducts(searchInput.value);

    });

}
// i create Category Filter
if (categoryBtns.length) {

    categoryBtns.forEach(button => {

        button.addEventListener("click", function () {

            categoryBtns.forEach(btn =>
                btn.classList.remove("active")
            );

            this.classList.add("active");

selectedCategory = this.textContent.trim();

visibleProducts = 10;

showProducts(searchInput ? searchInput.value : "");

        });

    });

}

// Cart Button
if (cartBtn) {

    cartBtn.addEventListener("click", function () {

        if (!checkSession()) {

showToast("Please login first.", "warning");

setTimeout(() => {
    window.location.href = "login.html";
}, 1000);

            return;

        }

        window.location.href = "cart.html";

    });

}

if (wishlistBtn) {

    wishlistBtn.addEventListener("click", function () {

        if (!checkSession()) {

showToast("Please login first.", "warning");

setTimeout(() => {
    window.location.href = "login.html";
}, 1000);

            return;

        }

        window.location.href = "wishlist.html";

    });

}

if (logo) {

    logo.addEventListener("click", function () {

        window.location.href = "index.html";

    });

}

// DARK MODE
if (darkModeBtn) {

    if (localStorage.getItem("darkMode") === "true") {

        document.body.classList.add("dark-mode");

        darkModeBtn.textContent = "☀️";

    }

    darkModeBtn.addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");

        const isDark =
            document.body.classList.contains("dark-mode");

        localStorage.setItem("darkMode", isDark);

        darkModeBtn.textContent =
            isDark ? "☀️" : "🌙";

    });

}


// ==========================================
// SYNC PRODUCTS FROM ADMIN DASHBOARD
// ==========================================

function reloadProductsFromStorage() {

    try {

        const savedProducts =
            JSON.parse(localStorage.getItem("products"));

        if (Array.isArray(savedProducts)) {

            products = savedProducts.map(product => {

                const currentPrice =
                    Number(product.price) || 0;

                const originalPrice =
                    Number(product.originalPrice) > 0
                        ? Number(product.originalPrice)
                        : currentPrice;

                const discount =
                    Number(product.discount) || 0;

                return {
                    ...product,
                    price: currentPrice,
                    originalPrice: originalPrice,
                    discount: discount
                };

            });

            showProducts(
                searchInput ? searchInput.value : ""
            );

        }

    } catch (error) {

        console.error(
            "Unable to reload products:",
            error
        );

    }
}


// Detect changes made by Admin Dashboard
window.addEventListener("storage", function(event) {

    if (event.key === "products") {

        reloadProductsFromStorage();

    }

});

loadProfile();
showProducts();
updateCartCount();
updateWishlistCount();