"use strict";
const logo = document.getElementById("logo");

if (logo) {

    logo.addEventListener("click", function () {

        window.location.href = "index.html";

    });

}

function getProfileUser() {

    let savedUser = null;

    const permanentUser =
        localStorage.getItem("currentUser");

    if (permanentUser) {

        try {

            savedUser = JSON.parse(permanentUser);

        } catch (error) {

            console.error(
                "Invalid localStorage currentUser:",
                error
            );

        }

    }
    if (!savedUser) {

        const sessionUser =
            sessionStorage.getItem("currentUser");

        if (sessionUser) {

            try {

                savedUser = JSON.parse(sessionUser);

            } catch (error) {

                console.error(
                    "Invalid sessionStorage currentUser:",
                    error
                );

            }

        }

    }

    return savedUser;

}

const user = getProfileUser();

if (!user || !user.email) {

    if (typeof showToast === "function") {

        showToast(
            "Please login first.",
            "warning"
        );

    }

    setTimeout(function () {

        window.location.href = "login.html";

    }, 1000);

    throw new Error(
        "No logged-in user found."
    );

}

const customerKey =
    `customer_${user.email}`;

const profileImageKey =
    `profileImage_${user.email}`;

const profileForm =
    document.getElementById("profileForm");

const fullName =
    document.getElementById("fullName");

const email =
    document.getElementById("email");

const phone =
    document.getElementById("phone");

const address =
    document.getElementById("address");

const city =
    document.getElementById("city");

const state =
    document.getElementById("state");

const pincode =
    document.getElementById("pincode");

const profileImage =
    document.getElementById("profileImage");

const dashboardProfileImage =
    document.getElementById(
        "dashboardProfileImage"
    );

const imageInput =
    document.getElementById("imageInput");

const logoutBtn =
    document.getElementById("logoutBtn");

const dashboardName =
    document.getElementById("dashboardName");

const dashboardEmail =
    document.getElementById("dashboardEmail");

const memberSince =
    document.getElementById("memberSince");

const totalOrders =
    document.getElementById("totalOrders");

const totalWishlist =
    document.getElementById("totalWishlist");

const totalCart =
    document.getElementById("totalCart");

const totalSpent =
    document.getElementById("totalSpent");

function profileReadStorage(
    key,
    fallback = []
) {

    try {

        const saved =
            localStorage.getItem(key);

        if (!saved) {

            return fallback;

        }

        return JSON.parse(saved);

    } catch (error) {

        console.error(
            `Unable to read ${key}:`,
            error
        );

        return fallback;

    }

}

function loadProfile() {

    const savedImage =
        localStorage.getItem(
            profileImageKey
        );

    const userName =
        user.name ||
        user.fullName ||
        "User";

    if (fullName) {

        fullName.value =
            userName;

    }

    if (email) {

        email.value =
            user.email || "";

    }

    if (dashboardName) {

        dashboardName.textContent =
            userName;

    }

    if (dashboardEmail) {

        dashboardEmail.textContent =
            user.email || "";

    }

    if (savedImage) {

        if (profileImage) {

            profileImage.src =
                savedImage;

        }

        if (dashboardProfileImage) {

            dashboardProfileImage.src =
                savedImage;

        }

    }

    if (memberSince) {

        memberSince.textContent =
            getMemberSince();

    }

    const customer =
        profileReadStorage(
            customerKey,
            {}
        );


    if (phone) {

        phone.value =
            customer.phone || "";

    }

    if (address) {

        address.value =
            customer.address || "";

    }

    if (city) {

        city.value =
            customer.city || "";

    }

    if (state) {

        state.value =
            customer.state || "";

    }

    if (pincode) {

        pincode.value =
            customer.pincode || "";

    }


    updateDashboardStats();

}

function getMemberSince() {

    const possibleDates = [

        user.createdAt,

        user.registeredAt,

        user.createdDate,

        user.dateCreated,

        user.joinedAt

    ];


    for (const dateValue of possibleDates) {

        if (!dateValue) {

            continue;

        }


        const date =
            new Date(dateValue);


        if (
            !Number.isNaN(
                date.getTime()
            )
        ) {

            return date.getFullYear();

        }

    }


    return new Date().getFullYear();

}

function getCustomerDetails() {

    return {

        phone:
            phone?.value.trim() || "",

        address:
            address?.value.trim() || "",

        city:
            city?.value.trim() || "",

        state:
            state?.value.trim() || "",

        pincode:
            pincode?.value.trim() || ""

    };

}

function getUserOrders() {

    const orders =
        profileReadStorage(
            "orders",
            []
        );


    if (!Array.isArray(orders)) {

        return [];

    }


    const userEmail =
        String(
            user.email || ""
        )
        .trim()
        .toLowerCase();


    const userId =
        String(
            user.id ||
            user.userId ||
            ""
        )
        .trim();


    return orders.filter(
        function (order) {

            const orderEmail =
                String(

                    order?.userEmail ??
                    order?.user?.email ??
                    order?.customer?.email ??
                    order?.customerEmail ??
                    order?.email ??
                    ""

                )
                .trim()
                .toLowerCase();


            const orderUserId =
                String(

                    order?.userId ??
                    order?.user?.id ??
                    order?.customer?.id ??
                    ""

                )
                .trim();

            if (
                userId &&
                orderUserId
            ) {

                return (
                    userId ===
                    orderUserId
                );

            }

            if (
                userEmail &&
                orderEmail
            ) {

                return (
                    userEmail ===
                    orderEmail
                );

            }


            return false;

        }
    );

}

function getUserWishlist() {

    if (
        !user ||
        !user.email
    ) {

        return [];

    }


    const wishlistKey =
        "wishlist_" + user.email;


    const wishlist =
        profileReadStorage(
            wishlistKey,
            []
        );


    return Array.isArray(wishlist)
        ? wishlist
        : [];

}

function getUserCart() {

    if (
        !user ||
        !user.email
    ) {

        return [];

    }


    const cartKey =
        "cart_" + user.email;


    const cart =
        profileReadStorage(
            cartKey,
            []
        );


    return Array.isArray(cart)
        ? cart
        : [];

}

function getOrderTotal(order) {

    const total =
        Number(

            String(
                order?.total ?? 0
            )
            .replace(
                /[^\d.-]/g,
                ""
            )

        );


    return Number.isFinite(total)
        ? total
        : 0;

}

function updateDashboardStats() {

    const orders =
        getUserOrders();

    const wishlist =
        getUserWishlist();

    const cart =
        getUserCart();

    if (totalOrders) {

        totalOrders.textContent =
            orders.length;

    }

    if (totalWishlist) {

        totalWishlist.textContent =
            wishlist.length;

    }

    if (totalCart) {

        const cartQuantity =
            cart.reduce(
                function (
                    total,
                    item
                ) {

                    const quantity =
                        Number(

                            item?.quantity ??
                            item?.qty ??
                            item?.count ??
                            1

                        );


                    const validQuantity =
                        Number.isFinite(quantity) &&
                        quantity > 0
                            ? quantity
                            : 1;


                    return (
                        total +
                        validQuantity
                    );

                },
                0
            );


        totalCart.textContent =
            cartQuantity;

    }

    const spent =
        orders.reduce(
            function (
                total,
                order
            ) {

                const status =
                    String(
                        order?.status || ""
                    )
                    .trim()
                    .toLowerCase();

                if (
                    status ===
                    "cancelled"
                ) {

                    return total;

                }


                return (
                    total +
                    getOrderTotal(order)
                );

            },
            0
        );


    if (totalSpent) {

        totalSpent.textContent =
            `₹${spent.toLocaleString("en-IN")}`;

    }

}

function updateUserName(name) {

    const users =
        profileReadStorage(
            "users",
            []
        );


    const currentUser =
        users.find(
            function (item) {

                return (
                    String(
                        item.email || ""
                    )
                    .toLowerCase() ===
                    String(
                        user.email || ""
                    )
                    .toLowerCase()
                );

            }
        );


    if (currentUser) {

        currentUser.name =
            name;

    }


    localStorage.setItem(
        "users",
        JSON.stringify(users)
    );

    user.name =
        name;

    if (
        localStorage.getItem(
            "currentUser"
        )
    ) {

        localStorage.setItem(
            "currentUser",
            JSON.stringify(user)
        );

    }


    if (
        sessionStorage.getItem(
            "currentUser"
        )
    ) {

        sessionStorage.setItem(
            "currentUser",
            JSON.stringify(user)
        );

    }


    if (dashboardName) {

        dashboardName.textContent =
            name;

    }

}

loadProfile();
if (profileForm) {

    profileForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const name =
                fullName
                    ? fullName.value.trim()
                    : "";


            if (!name) {

                if (
                    typeof showToast ===
                    "function"
                ) {

                    showToast(
                        "Please enter your full name.",
                        "warning"
                    );

                }

                if (fullName) {

                    fullName.focus();

                }

                return;

            }


            localStorage.setItem(

                customerKey,

                JSON.stringify(
                    getCustomerDetails()
                )

            );


            updateUserName(name);


            if (
                typeof showToast ===
                "function"
            ) {

                showToast(
                    "Profile Updated Successfully!",
                    "success"
                );

            }


            updateDashboardStats();

        }
    );

}

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        function (event) {

            event.preventDefault();
            event.stopPropagation();


            const confirmed =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (!confirmed) {

                return;

            }

            localStorage.removeItem(
                "currentUser"
            );

            sessionStorage.removeItem(
                "currentUser"
            );

            localStorage.removeItem(
                "rememberMe"
            );


            if (
                typeof showToast ===
                "function"
            ) {

                showToast(
                    "Logged out successfully!",
                    "success"
                );

            }


            setTimeout(
                function () {

                    window.location.href =
                        "login.html";

                },
                700
            );

        }
    );

}

if (imageInput) {

    imageInput.addEventListener(
        "change",
        function () {

            const file =
                this.files[0];


            if (!file) {

                return;

            }


            if (
                !file.type.startsWith(
                    "image/"
                )
            ) {

                if (
                    typeof showToast ===
                    "function"
                ) {

                    showToast(
                        "Please select a valid image.",
                        "warning"
                    );

                }

                this.value = "";

                return;

            }


            const reader =
                new FileReader();


            reader.onload =
                function (event) {

                    const img =
                        new Image();


                    img.onload =
                        function () {

                            const canvas =
                                document.createElement(
                                    "canvas"
                                );


                            const maxSize =
                                300;


                            let width =
                                img.width;

                            let height =
                                img.height;


                            if (
                                width >
                                maxSize ||
                                height >
                                maxSize
                            ) {

                                const ratio =
                                    Math.min(

                                        maxSize /
                                            width,

                                        maxSize /
                                            height

                                    );


                                width *=
                                    ratio;

                                height *=
                                    ratio;

                            }


                            canvas.width =
                                width;

                            canvas.height =
                                height;


                            const context =
                                canvas.getContext(
                                    "2d"
                                );


                            context.drawImage(
                                img,
                                0,
                                0,
                                width,
                                height
                            );


                            const imageData =
                                canvas.toDataURL(
                                    "image/jpeg",
                                    0.7
                                );


                            if (profileImage) {

                                profileImage.src =
                                    imageData;

                            }


                            if (
                                dashboardProfileImage
                            ) {

                                dashboardProfileImage.src =
                                    imageData;

                            }


                            try {

                                localStorage.setItem(

                                    profileImageKey,

                                    imageData

                                );


                                if (
                                    typeof showToast ===
                                    "function"
                                ) {

                                    showToast(
                                        "Profile photo updated.",
                                        "success"
                                    );

                                }

                            } catch (error) {

                                if (
                                    error.name ===
                                    "QuotaExceededError"
                                ) {

                                    if (
                                        typeof showToast ===
                                        "function"
                                    ) {

                                        showToast(
                                            "Storage is full. Please remove some old profile images.",
                                            "error"
                                        );

                                    }

                                } else {

                                    console.error(
                                        "Profile image error:",
                                        error
                                    );

                                }

                            }

                        };


                    img.src =
                        event.target.result;

                };


            reader.readAsDataURL(file);

        }
    );

}

window.addEventListener(
    "storage",
    function (event) {

        if (
            event.key === "orders" ||
            event.key === "wishlist" ||
            event.key === "cart"
        ) {

            updateDashboardStats();

        }

    }
);

window.addEventListener(
    "ordersUpdated",
    function () {

        updateDashboardStats();

    }
);

console.log(
    "✅ profile.js loaded successfully"
);