"use strict";

const productPageParams = new URLSearchParams(window.location.search);
const productPageId = Number(productPageParams.get("id"));
const productDetailsContainer = document.getElementById("productDetails");

let productList = [];

if (typeof products !== "undefined" && Array.isArray(products)) {
    productList = products;
} else if (Array.isArray(window.products)) {
    productList = window.products;
} else {
    try {
        const savedProducts = JSON.parse(
            localStorage.getItem("products") || "[]"
        );

        if (Array.isArray(savedProducts)) {
            productList = savedProducts;
        }
    } catch (error) {
        console.error("Unable to load products:", error);
    }
}

const currentProduct = productList.find(function (product) {
    return Number(product.id) === productPageId;
});

function escapeProductHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function showProductMessage(message, type = "info") {
    if (typeof showToast === "function") {
        showToast(message, type);
    } else {
        console.log(`[${type}] ${message}`);
    }
}

function showProductNotFound() {
    if (!productDetailsContainer) {
        return;
    }

    productDetailsContainer.innerHTML = `
        <div class="product-not-found">
            <h2>Product Not Found</h2>
            <p>The product you are looking for does not exist.</p>
            <button type="button" class="backBtn" id="backToStoreBtn">
                ← Back to Store
            </button>
        </div>
    `;

    const backButton = document.getElementById("backToStoreBtn");

    if (backButton) {
        backButton.addEventListener("click", function () {
            window.location.href = "index.html";
        });
    }
}

function displayProduct(product) {
    if (!productDetailsContainer) {
        return;
    }

    productDetailsContainer.innerHTML = `
        <div class="product-container">
            <div class="product-image">
                <img
                    src="${escapeProductHTML(product.image)}"
                    alt="${escapeProductHTML(product.title)}"
                >
            </div>

            <div class="product-info">
                <h1>${escapeProductHTML(product.title)}</h1>

<p class="price">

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
                ₹${Number(product.price).toLocaleString("en-IN")}
            `
    }

</p>

${
    product.discount > 0
        ? `
            <span class="discount-badge">
                🔥 ${product.discount}% OFF
            </span>
        `
        : ""
}



                <p class="rating">
                    ⭐ ${escapeProductHTML(product.rating || 0)}
                    (${escapeProductHTML(product.reviews || 0)} Reviews)
                </p>

                <p class="stock">
                    Availability:
                    <strong>
                        ${escapeProductHTML(product.stock ?? "In Stock")}
                    </strong>
                </p>

                <div class="quantity-control">
                    <button type="button" id="minusBtn"
                        aria-label="Decrease quantity">−</button>

                    <span id="quantity">1</span>

                    <button type="button" id="plusBtn"
                        aria-label="Increase quantity">+</button>
                </div>

                <div class="product-buttons">
                    <button type="button" id="wishlistBtn"
                        class="wishlist-btn">
                        ❤️ Wishlist
                    </button>

                    <button type="button" id="addBtn"
                        class="cart-btn">
                        🛒 Add to Cart
                    </button>

                    <button type="button" id="buyBtn"
                        class="buy-btn">
                        ⚡ Buy Now
                    </button>
                </div>
            </div>
        </div>

        <div class="details-box">
            <h2>Product Details</h2>

            <table>
                <tr>
                    <td><strong>Brand</strong></td>
                    <td>${escapeProductHTML(product.brand || "-")}</td>
                </tr>

                <tr>
                    <td><strong>Category</strong></td>
                    <td>${escapeProductHTML(product.category || "-")}</td>
                </tr>

                <tr>
                    <td><strong>Availability</strong></td>
                    <td>${escapeProductHTML(product.stock ?? "In Stock")}</td>
                </tr>

                <tr>
                    <td><strong>Delivery</strong></td>
                    <td>${escapeProductHTML(product.delivery || "Tomorrow")}</td>
                </tr>
            </table>

            <h3>Description</h3>

            <p>
                ${escapeProductHTML(
                    product.description || "No description available."
                )}
            </p>
        </div>
    `;
}

let productQuantity = 1;

function productUserLoggedIn() {
    try {
        if (typeof checkSession === "function") {
            return Boolean(checkSession());
        }

        if (typeof getCurrentUser === "function") {
            return Boolean(getCurrentUser());
        }

        return Boolean(localStorage.getItem("currentUser"));
    } catch (error) {
        console.error("Unable to check login status:", error);
        return false;
    }
}

function setupProductButtons(product) {
    const minusButton = document.getElementById("minusBtn");
    const plusButton = document.getElementById("plusBtn");
    const quantityDisplay = document.getElementById("quantity");
    const wishlistButton = document.getElementById("wishlistBtn");
    const addButton = document.getElementById("addBtn");
    const buyButton = document.getElementById("buyBtn");

    productQuantity = 1;

    if (quantityDisplay) {
        quantityDisplay.textContent = productQuantity;
    }

    if (minusButton) {
        minusButton.addEventListener("click", function () {
            if (productQuantity > 1) {
                productQuantity--;
                quantityDisplay.textContent = productQuantity;
            } else {
                showProductMessage(
                    "Minimum quantity is 1.",
                    "warning"
                );
            }
        });
    }

    if (plusButton) {
        plusButton.addEventListener("click", function () {
            const stock = Number(product.stock);

            if (!Number.isNaN(stock) && stock <= 0) {
                showProductMessage(
                    "This product is out of stock.",
                    "warning"
                );
                return;
            }

            if (Number.isNaN(stock) || productQuantity < stock) {
                productQuantity++;
                quantityDisplay.textContent = productQuantity;
            } else {
                showProductMessage(
                    "Maximum stock selected.",
                    "warning"
                );
            }
        });
    }

    if (wishlistButton) {
        wishlistButton.addEventListener("click", function () {
            if (!productUserLoggedIn()) {
                showProductMessage("Please login first.", "warning");
                return;
            }

            if (typeof addToWishlist === "function") {
                addToWishlist(product);
                showProductMessage(
                    "Added to Wishlist.",
                    "success"
                );
            } else {
                showProductMessage(
                    "Wishlist function is not available.",
                    "error"
                );
            }
        });
    }

 if (addButton) {
    addButton.addEventListener("click", function () {

        if (!productUserLoggedIn()) {
            showProductMessage(
                "Please login first.",
                "warning"
            );
            return;
        }

        const stock = Number(product.stock);

        // OUT OF STOCK
        if (!Number.isFinite(stock) || stock <= 0) {
            showProductMessage(
                "This product is out of stock.",
                "warning"
            );
            return;
        }

        // QUANTITY EXCEEDS STOCK
        if (productQuantity > stock) {
            showProductMessage(
                `Only ${stock} item(s) are available.`,
                "warning"
            );
            return;
        }

        if (typeof addProductToCart === "function") {

            addProductToCart(
                product,
                productQuantity
            );

            showProductMessage(
                `${productQuantity} item(s) added to cart.`,
                "success"
            );

        } else {

            showProductMessage(
                "Cart function is not available.",
                "error"
            );
        }
    });
}

if (buyButton) {
    buyButton.addEventListener("click", function () {

        if (!productUserLoggedIn()) {
            showProductMessage(
                "Please login first.",
                "warning"
            );
            return;
        }

        const stock = Number(product.stock);

        // OUT OF STOCK
        if (!Number.isFinite(stock) || stock <= 0) {
            showProductMessage(
                "This product is out of stock.",
                "warning"
            );
            return;
        }

        // QUANTITY EXCEEDS STOCK
        if (productQuantity > stock) {
            showProductMessage(
                `Only ${stock} item(s) are available.`,
                "warning"
            );
            return;
        }

        const buyNowProduct = {
            ...product,
            quantity: productQuantity
        };

        localStorage.setItem(
            "buyNowProduct",
            JSON.stringify(buyNowProduct)
        );

        window.location.href = "checkout.html";
    });
}

        if (!productUserLoggedIn()) {
            showProductMessage(
                "Please login first.",
                "warning"
            );
            return;
        }

        // CHECK CURRENT STOCK
        const stock = Number(product.stock);

        // OUT OF STOCK
        if (!Number.isFinite(stock) || stock <= 0) {
            showProductMessage(
                "This product is out of stock.",
                "warning"
            );
            return;
        }

        // CHECK REQUESTED QUANTITY
        if (productQuantity > stock) {
            showProductMessage(
                `Only ${stock} item(s) are available.`,
                "warning"
            );
            return;
        }

        // ONLY AVAILABLE PRODUCTS CAN USE BUY NOW
        const buyNowProduct = {
            ...product,
            quantity: productQuantity
        };

        localStorage.setItem(
            "buyNowProduct",
            JSON.stringify(buyNowProduct)
        );

        window.location.href = "checkout.html";
    };

let reviewSelectedRating = 0;
let reviewEditingId = null;

const reviewAverageRating = document.getElementById("averageRating");
const reviewAverageStars = document.getElementById("averageStars");
const reviewTotalReviews = document.getElementById("totalReviews");
const reviewStarInput = document.getElementById("starInput");
const reviewSelectedRatingText =
    document.getElementById("selectedRating");
const reviewTextInput = document.getElementById("reviewText");
const reviewSubmitButton =
    document.getElementById("submitReviewBtn");
const reviewCancelButton =
    document.getElementById("cancelReviewBtn");
const reviewList = document.getElementById("reviewsList");
const reviewWriteBox =
    document.getElementById("writeReviewBox");
const reviewLoginMessage =
    document.getElementById("reviewLoginMessage");

function getProductReviewKey(productId) {
    return `productReviews_${productId}`;
}

function getProductReviews(productId) {
    try {
        const savedReviews = localStorage.getItem(
            getProductReviewKey(productId)
        );

        if (!savedReviews) {
            return [];
        }

        const parsedReviews = JSON.parse(savedReviews);

        return Array.isArray(parsedReviews) ? parsedReviews : [];
    } catch (error) {
        console.error("Unable to load product reviews:", error);
        return [];
    }
}

function saveProductReviews(productId, reviews) {
    try {
        localStorage.setItem(
            getProductReviewKey(productId),
            JSON.stringify(reviews)
        );

        return true;
    } catch (error) {
        console.error("Unable to save product reviews:", error);
        return false;
    }
}

function getReviewUser() {
    try {
        if (typeof getCurrentUser === "function") {
            const user = getCurrentUser();

            if (user) {
                return user;
            }
        }

        const savedUser = localStorage.getItem("currentUser");
        return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
        console.error("Unable to get current user:", error);
        return null;
    }
}

function getReviewUserName() {
    const user = getReviewUser();

    return (
        user?.name ||
        user?.fullName ||
        user?.username ||
        user?.email ||
        "Customer"
    );
}

function getReviewUserId() {
    const user = getReviewUser();

    return (
        user?.email ||
        user?.id ||
        user?.username ||
        user?.name ||
        "customer"
    );
}
function getReviewUserIdentifiers() {

    const user = getReviewUser();

    if (!user) {
        return [];
    }

    const identifiers = [
        user.email,
        user.id,
        user.username,
        user.name,
        user.fullName
    ];

    return identifiers
        .filter(Boolean)
        .map(function (value) {
            return String(value)
                .trim()
                .toLowerCase();
        });
}
function isReviewOwnedByCurrentUser(review) {

    if (!review) {
        return false;
    }

    const currentUserIdentifiers =
        getReviewUserIdentifiers();

    const reviewUserId = String(
        review.userId || ""
    )
        .trim()
        .toLowerCase();

    const reviewUserEmail = String(
        review.userEmail || ""
    )
        .trim()
        .toLowerCase();

    const reviewUserName = String(
        review.userName || ""
    )
        .trim()
        .toLowerCase();

    return (
        currentUserIdentifiers.includes(reviewUserId) ||
        currentUserIdentifiers.includes(reviewUserEmail) ||
        currentUserIdentifiers.includes(reviewUserName)
    );
}
function generateReviewStars(rating) {
    const roundedRating = Math.round(Number(rating) || 0);
    let stars = "";

    for (let index = 1; index <= 5; index++) {
        stars += index <= roundedRating ? "★" : "☆";
    }

    return stars;
}

function updateReviewSummary(reviews) {
    const totalReviews = reviews.length;

    if (reviewTotalReviews) {
        reviewTotalReviews.textContent = totalReviews;
    }

    if (!totalReviews) {
        if (reviewAverageRating) {
            reviewAverageRating.textContent = "0.0";
        }

        if (reviewAverageStars) {
            reviewAverageStars.textContent = "☆☆☆☆☆";
        }

        return;
    }

    const totalRating = reviews.reduce(function (total, review) {
        return total + Number(review.rating || 0);
    }, 0);

    const averageRating = totalRating / totalReviews;

    if (reviewAverageRating) {
        reviewAverageRating.textContent = averageRating.toFixed(1);
    }

    if (reviewAverageStars) {
        reviewAverageStars.textContent =
            generateReviewStars(averageRating);
    }
}
function updateProductRatingFromReviews(product, reviews) {

    if (!product) {
        return;
    }

    const totalReviews = reviews.length;

    if (totalReviews === 0) {

        product.rating = 0;
        product.reviews = 0;

    } else {

        const totalRating = reviews.reduce(
            function (total, review) {
                return total + Number(review.rating || 0);
            },
            0
        );

        product.rating = Number(
            (totalRating / totalReviews).toFixed(1)
        );

        product.reviews = totalReviews;
    }

    const productIndex = productList.findIndex(
        function (item) {
            return Number(item.id) === Number(product.id);
        }
    );

    if (productIndex !== -1) {
        productList[productIndex] = product;
    }

    try {

        localStorage.setItem(
            "products",
            JSON.stringify(productList)
        );

    } catch (error) {

        console.error(
            "Unable to update product rating:",
            error
        );
    }
}
function displayProductReviews(reviews) {

    if (!reviewList) {
        return;
    }

    if (!reviews.length) {

        reviewList.innerHTML = `
            <div class="no-reviews">
                <span>⭐</span>

                <p>No reviews yet.</p>

                <small>
                    Be the first person to review this product!
                </small>
            </div>
        `;

        return;
    }

    reviewList.innerHTML = reviews.map(function (review) {

        /*
         * Customer can edit only their own review.
         * Delete button is intentionally removed.
         */
        const isOwnReview =
            isReviewOwnedByCurrentUser(review);

        return `
            <article
                class="review-item"
                data-review-id="${escapeProductHTML(review.id)}"
            >

                <div class="review-top">

                    <strong>
                        ${escapeProductHTML(
                            review.userName || "Customer"
                        )}
                    </strong>

                    <span class="review-stars">
                        ${generateReviewStars(review.rating)}
                    </span>

                </div>

                <p class="review-text">
                    ${escapeProductHTML(review.text)}
                </p>

                <small class="review-date">
                    ${escapeProductHTML(review.date)}
                </small>

                ${
                    isOwnReview
                        ? `
                            <div class="review-owner-actions">

                                <button
                                    type="button"
                                    class="edit-review-btn"
                                    data-review-id="${escapeProductHTML(
                                        review.id
                                    )}"
                                >
                                    ✏️ Edit
                                </button>

                            </div>
                        `
                        : ""
                }

            </article>
        `;

    }).join("");

    setupReviewActionButtons();
}

function setupReviewStarInput() {
    if (!reviewStarInput) {
        return;
    }

    const starButtons =
        reviewStarInput.querySelectorAll("button");

    starButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            reviewSelectedRating =
                Number(button.dataset.rating);

            starButtons.forEach(function (star) {
                const rating = Number(star.dataset.rating);
                const selected =
                    rating <= reviewSelectedRating;

                star.classList.toggle("selected", selected);
                star.style.color = selected
                    ? "#ff9900"
                    : "#ccc";
            });

            if (reviewSelectedRatingText) {
                reviewSelectedRatingText.textContent =
                    `${reviewSelectedRating} / 5`;
            }
        });
    });
}

function resetReviewForm() {
    reviewSelectedRating = 0;
    reviewEditingId = null;

    if (reviewTextInput) {
        reviewTextInput.value = "";
    }

    if (reviewSelectedRatingText) {
        reviewSelectedRatingText.textContent =
            "Select a rating";
    }

    if (reviewStarInput) {
        reviewStarInput
            .querySelectorAll("button")
            .forEach(function (button) {
                button.classList.remove("selected");
                button.style.color = "#ccc";
            });
    }

    if (reviewSubmitButton) {
        reviewSubmitButton.textContent = "Submit Review";
    }

    if (reviewCancelButton) {
        reviewCancelButton.style.display = "none";
    }
}

function editProductReview(reviewId) {

    if (!currentProduct) {
        showProductMessage(
            "Product not found.",
            "error"
        );

        return;
    }

    if (!productUserLoggedIn()) {
        showProductMessage(
            "Please login first.",
            "warning"
        );

        return;
    }

    const reviews =
        getProductReviews(currentProduct.id);

    const review =
        reviews.find(function (item) {

            return String(item.id) === String(reviewId);

        });

    if (!review) {

        showProductMessage(
            "Review not found.",
            "error"
        );

        return;
    }

    /*
     * CUSTOMER CAN EDIT ONLY THEIR OWN REVIEW
     */
    if (!isReviewOwnedByCurrentUser(review)) {

        showProductMessage(
            "You can edit only your own review.",
            "warning"
        );

        return;
    }

    reviewEditingId = review.id;

    reviewSelectedRating =
        Number(review.rating);

    if (reviewTextInput) {

        reviewTextInput.value =
            review.text || "";

    }

    if (reviewSelectedRatingText) {

        reviewSelectedRatingText.textContent =
            `${reviewSelectedRating} / 5`;

    }

    if (reviewStarInput) {

        reviewStarInput
            .querySelectorAll("button")
            .forEach(function (button) {

                const rating =
                    Number(button.dataset.rating);

                const selected =
                    rating <= reviewSelectedRating;

                button.classList.toggle(
                    "selected",
                    selected
                );

                button.style.color =
                    selected
                        ? "#ff9900"
                        : "#ccc";

            });
    }

    if (reviewSubmitButton) {

        reviewSubmitButton.textContent =
            "Update Review";

    }

    if (reviewCancelButton) {

        reviewCancelButton.style.display =
            "inline-block";

    }

    reviewWriteBox?.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function setupReviewActionButtons() {

    if (!reviewList) {
        return;
    }

    reviewList
        .querySelectorAll(".edit-review-btn")
        .forEach(function (button) {

            button.addEventListener(
                "click",
                function () {

                    editProductReview(
                        button.dataset.reviewId
                    );

                }
            );

        });
}

function submitProductReview() {
    if (!currentProduct) {
        return;
    }

    if (!productUserLoggedIn()) {
        showProductMessage(
            "Please login first to write a review.",
            "warning"
        );
        return;
    }

    if (reviewSelectedRating < 1) {
        showProductMessage(
            "Please select a rating.",
            "warning"
        );
        return;
    }

    const reviewText = reviewTextInput
        ? reviewTextInput.value.trim()
        : "";

    if (reviewText.length < 3) {
        showProductMessage(
            "Review must contain at least 3 characters.",
            "warning"
        );
        return;
    }

    const reviews = getProductReviews(currentProduct.id);
    const currentUserId = String(getReviewUserId());

    if (reviewEditingId !== null) {
const reviewIndex = reviews.findIndex(function (review) {

    return (
        String(review.id) === String(reviewEditingId) &&
        isReviewOwnedByCurrentUser(review)
    );

});

        if (reviewIndex === -1) {
            showProductMessage(
                "Review could not be found.",
                "error"
            );
            return;
        }

        reviews[reviewIndex].rating = reviewSelectedRating;
        reviews[reviewIndex].text = reviewText;
        reviews[reviewIndex].date =
            new Date().toLocaleDateString();
        reviews[reviewIndex].updatedAt =
            new Date().toISOString();

        saveProductReviews(currentProduct.id, reviews);
        updateProductRatingFromReviews(
            currentProduct,
            reviews
        );
        updateReviewSummary(reviews);
        displayProductReviews(reviews);
        resetReviewForm();

        showProductMessage(
            "Review updated successfully.",
            "success"
        );

        return;
    }

const reviewUser = getReviewUser();

reviews.push({

    id: Date.now().toString(),

    productId: currentProduct.id,

    userId: currentUserId,

    userEmail:
        reviewUser?.email || "",

    userName:
        getReviewUserName(),

    rating:
        reviewSelectedRating,

    text:
        reviewText,

    date:
        new Date().toLocaleDateString(),

    createdAt:
        new Date().toISOString()

});

    saveProductReviews(currentProduct.id, reviews);

    updateProductRatingFromReviews(
        currentProduct,
        reviews
    );

    updateReviewSummary(reviews);
    displayProductReviews(reviews);
    resetReviewForm();

    showProductMessage(
        "Review submitted successfully.",
        "success"
    );
}

function initializeProductReviews() {
    if (!currentProduct) {
        return;
    }

    const reviews = getProductReviews(currentProduct.id);

    updateReviewSummary(reviews);
    displayProductReviews(reviews);
    setupReviewStarInput();

    reviewSubmitButton?.addEventListener(
        "click",
        submitProductReview
    );

    reviewCancelButton?.addEventListener(
        "click",
        resetReviewForm
    );

    const loggedIn = productUserLoggedIn();

    if (reviewWriteBox) {
        reviewWriteBox.style.display =
            loggedIn ? "block" : "none";
    }

    if (reviewLoginMessage) {
        reviewLoginMessage.style.display =
            loggedIn ? "none" : "block";
    }
}

function initializeNavigation() {
    document
        .getElementById("miniAmazonLogo")
        ?.addEventListener("click", function () {
            window.location.href = "index.html";
        });

    document
        .getElementById("headerBackToStore")
        ?.addEventListener("click", function () {
            window.location.href = "index.html";
        });
}

if (!productDetailsContainer) {
    console.error("ERROR: #productDetails is missing.");
} else if (!productPageId) {
    showProductNotFound();
} else if (!productList.length) {
    console.error(
        "Products array is empty or products.js was not loaded."
    );
    showProductNotFound();
} else if (!currentProduct) {
    console.error(
        `Product ID ${productPageId} was not found.`
    );
    showProductNotFound();
} else {
    displayProduct(currentProduct);
    setupProductButtons(currentProduct);
}

document.addEventListener("DOMContentLoaded", function () {
    initializeNavigation();
    initializeProductReviews();
});