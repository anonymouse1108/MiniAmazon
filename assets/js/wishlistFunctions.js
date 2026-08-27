// Get current user's wishlist
function getWishlist() {

    const user = getCurrentUser();

    if (!user) {
        return [];
    }

    return JSON.parse(
        localStorage.getItem("wishlist_" + user.email)
    ) || [];

}


// Save current user's wishlist
function saveWishlist(wishlist) {

    const user = getCurrentUser();

    if (!user) {
        return;
    }

    localStorage.setItem(
        "wishlist_" + user.email,
        JSON.stringify(wishlist)
    );

}

// Add product to wishlist
function addToWishlist(product) {

    let wishlist = getWishlist();

const alreadyExists = wishlist.some(
    item => item.id === product.id
);

if (alreadyExists) {
    return false;
}

    wishlist.push(product);

    saveWishlist(wishlist);

    return true;
}


// Remove product from wishlist
function removeFromWishlist(productId) {

    let wishlist = getWishlist();

    wishlist = wishlist.filter(function(product) {

        return product.id !== productId;

    });

    saveWishlist(wishlist);

}


// Check whether product exists in wishlist
function isInWishlist(productId) {

    const wishlist = getWishlist();

    return wishlist.some(function(product) {

        return product.id === productId;

    });

}


// Get wishlist count
function getWishlistCount() {

    return getWishlist().length;

}