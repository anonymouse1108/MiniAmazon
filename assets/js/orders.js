"use strict";

const ordersPageLogo = document.getElementById("logo");
const ordersPageContainer = document.getElementById("ordersContainer");
const ordersPageEmpty = document.getElementById("emptyOrders");

if (ordersPageLogo) {

    ordersPageLogo.addEventListener("click", () => {

        window.location.href = "index.html";

    });

}

function ordersEscapeHTML(value) {

    const div = document.createElement("div");

    div.textContent = value ?? "";

    return div.innerHTML;

}

function ordersGetCurrentUser() {

    try {

        if (typeof getCurrentUser === "function") {

            return getCurrentUser();

        }

    } catch (error) {

        console.error(
            "getCurrentUser() error:",
            error
        );

    }

    const possibleKeys = [
        "currentUser",
        "loggedInUser",
        "user",
        "currentUserData"
    ];

    for (const key of possibleKeys) {

        try {

            const value =
                localStorage.getItem(key);

            if (!value) continue;

            const parsed =
                JSON.parse(value);

            if (parsed && typeof parsed === "object") {

                return parsed;

            }

        } catch {

        }

    }

    return null;

}

function ordersGetId(order) {

    return String(

        order?.orderId ??
        order?.id ??
        order?.orderNumber ??
        ""

    );

}

function ordersGetEmail(order) {

    return String(

        order?.userEmail ??
        order?.user?.email ??
        order?.customer?.email ??
        order?.customerEmail ??
        order?.email ??
        ""

    )
    .trim()
    .toLowerCase();

}

function ordersGetUserId(order) {

    return String(

        order?.userId ??
        order?.user?.id ??
        order?.customer?.id ??
        ""

    )
    .trim();

}

function ordersGetCurrentEmail(user) {

    return String(

        user?.email ??
        user?.userEmail ??
        ""

    )
    .trim()
    .toLowerCase();

}

function ordersGetCurrentUserId(user) {

    return String(

        user?.id ??
        user?.userId ??
        ""

    )
    .trim();

}

function ordersGetProducts(order) {

    if (Array.isArray(order?.products)) {

        return order.products;

    }

    if (Array.isArray(order?.items)) {

        return order.items;

    }

    if (Array.isArray(order?.cart)) {

        return order.cart;

    }

    return [];

}

function ordersGetQuantity(product) {

    const quantity = Number(

        product?.quantity ??
        product?.qty ??
        product?.count ??
        1

    );

    if (
        !Number.isFinite(quantity) ||
        quantity <= 0
    ) {

        return 1;

    }

    return quantity;

}

function ordersGetTitle(product) {

    return (

        product?.title ||
        product?.name ||
        product?.productName ||
        "Unknown Product"

    );

}

function ordersGetDate(order) {

    return (

        order?.orderDate ||
        order?.createdAt ||
        order?.date ||
        order?.created ||
        "-"

    );

}

function ordersGetPayment(order) {

    return (

        order?.paymentMethod ||
        order?.payment ||
        order?.paymentMode ||
        "COD"

    );

}

function ordersNumber(value) {

    const number = Number(

        String(value ?? 0)
            .replace(/[^\d.-]/g, "")

    );

    return Number.isFinite(number)
        ? number
        : 0;

}

function ordersStatusDetails(status) {

    const normalized =
        String(status || "Pending")
            .trim();

    const statuses = {

        Pending: {
            color: "#6b7280",
            icon: "⏳"
        },

        Processing: {
            color: "#f59e0b",
            icon: "⚙️"
        },

        Shipped: {
            color: "#2563eb",
            icon: "🚚"
        },

        Dispatched: {
            color: "#9333ea",
            icon: "📦"
        },

        Delivered: {
            color: "#16a34a",
            icon: "✅"
        },

        Cancelled: {
            color: "#dc2626",
            icon: "❌"
        }

    };

    return (

        statuses[normalized] ||

        {
            color: "#f59e0b",
            icon: "🟡"
        }

    );

}

function ordersShowEmpty() {

    if (ordersPageContainer) {

        ordersPageContainer.innerHTML = "";

    }

    if (ordersPageEmpty) {

        ordersPageEmpty.hidden = false;

    }

}


function ordersHideEmpty() {

    if (ordersPageEmpty) {

        ordersPageEmpty.hidden = true;

    }

}

function ordersReadStorage() {

    try {

        const value =
            localStorage.getItem("orders");

        if (!value) {

            return [];

        }

        const parsed =
            JSON.parse(value);

        return Array.isArray(parsed)
            ? parsed
            : [];

    } catch (error) {

        console.error(
            "Could not read orders from localStorage:",
            error
        );

        return [];

    }

}

function ordersBelongsToUser(order, user) {

    const currentEmail =
        ordersGetCurrentEmail(user);

    const currentUserId =
        ordersGetCurrentUserId(user);

    const orderEmail =
        ordersGetEmail(order);

    const orderUserId =
        ordersGetUserId(order);

    if (
        currentUserId &&
        orderUserId
    ) {

        return (
            currentUserId ===
            orderUserId
        );

    }

    if (
        currentEmail &&
        orderEmail
    ) {

        return (
            currentEmail ===
            orderEmail
        );

    }

    return false;

}

function ordersRenderProduct(product) {

    const price =
        ordersNumber(product?.price);

    const quantity =
        ordersGetQuantity(product);

    const subtotal =
        price * quantity;

    const title =
        ordersEscapeHTML(
            ordersGetTitle(product)
        );

    const image =
        ordersEscapeHTML(
            product?.image || ""
        );


    return `

        <div class="product">

            ${
                image

                ?

                `
                    <img
                        src="${image}"
                        alt="${title}"
                    >
                `

                :

                `
                    <div class="product-image-placeholder">
                        📦
                    </div>
                `
            }

            <div class="productInfo">

                <h3>
                    ${title}
                </h3>

                <p>
                    <b>Price:</b>
                    ₹${price.toLocaleString("en-IN")}
                </p>

                <p>
                    <b>Quantity:</b>
                    ${quantity}
                </p>

                <p>
                    <b>Subtotal:</b>
                    ₹${subtotal.toLocaleString("en-IN")}
                </p>

            </div>

        </div>

    `;

}

function ordersOpenDetails(orderId) {

    if (!orderId) {

        if (
            typeof showToast ===
            "function"
        ) {

            showToast(
                "Order ID not found.",
                "error"
            );

        } else {

            alert(
                "Order ID not found."
            );

        }

        return;

    }


    localStorage.setItem(
        "selectedOrderId",
        String(orderId)
    );


    console.log(
        "Selected Order:",
        orderId
    );


    window.location.href =
        "orderDetails.html";

}

function ordersRenderOrder(order) {

    const orderId =
        ordersGetId(order);

    const status =
        order?.status || "Pending";

    const statusInfo =
        ordersStatusDetails(status);

    const products =
        ordersGetProducts(order);

    const productsHTML =
        products
            .map(ordersRenderProduct)
            .join("");

    const cancelled =
        status === "Cancelled";

    const delivered =
        status === "Delivered";


    const card =
        document.createElement("article");


    card.className =
        "orderCard";


    card.dataset.orderId =
        orderId;


    card.setAttribute(
        "role",
        "button"
    );


    card.setAttribute(
        "tabindex",
        "0"
    );


    card.setAttribute(
        "aria-label",
        `View details for order ${orderId}`
    );


    card.innerHTML = `

        <div class="orderPreview">

            <h2>
                📦 Order ID:
                ${ordersEscapeHTML(orderId)}
            </h2>


            <p>

                <b>Status:</b>

                <span
                    class="status"
                    style="color:${statusInfo.color};"
                >

                    ${statusInfo.icon}

                    ${ordersEscapeHTML(status)}

                </span>

            </p>


            <p>

                <b>Date:</b>

                ${ordersEscapeHTML(
                    ordersGetDate(order)
                )}

            </p>


            <p>

                <b>Payment:</b>

                ${ordersEscapeHTML(
                    ordersGetPayment(order)
                )}

            </p>


            <p>

                <b>Delivery:</b>

                ₹${ordersNumber(
                    order?.deliveryCharge
                ).toLocaleString("en-IN")}

            </p>


            <p>

                <b>Total:</b>

                ₹${ordersNumber(
                    order?.total
                ).toLocaleString("en-IN")}

            </p>


            <hr>


            <div class="productList">

                ${
                    productsHTML ||

                    `
                        <p>
                            No product information available.
                        </p>
                    `
                }

            </div>

        </div>


        <div class="orderDetails">

            <p>

                <strong>
                    Products:
                </strong>

                ${products.length}

            </p>


            <p>

                <strong>
                    Order Total:
                </strong>

                ₹${ordersNumber(
                    order?.total
                ).toLocaleString("en-IN")}

            </p>

        </div>


        <div class="orderButtons">

            <button
                type="button"
                class="detailsBtn"
                data-order="${ordersEscapeHTML(orderId)}"
            >
                📦 View Order Details
            </button>


            ${
                cancelled

                ?

                `
                    <button
                        type="button"
                        class="cancelBtn"
                        disabled
                    >
                        ❌ Order Cancelled
                    </button>
                `
                :

                delivered

                ?

                `
                    <button
                        type="button"
                        class="cancelBtn"
                        disabled
                    >
                        ✅ Order Delivered
                    </button>
                `

                :

                `
                    <button
                        type="button"
                        class="cancelBtn"
                        data-id="${ordersEscapeHTML(orderId)}"
                    >
                        ❌ Cancel Order
                    </button>
                `
            }

        </div>

    `;


    return card;

}

function ordersLoad() {

    if (!ordersPageContainer) {

        console.error(
            "ordersContainer not found."
        );

        return;

    }


    const user =
        ordersGetCurrentUser();


    console.log(
        "Current logged-in user:",
        user
    );


    if (!user) {

        console.warn(
            "No current user found."
        );

        ordersShowEmpty();

        return;

    }


    const allOrders =
        ordersReadStorage();


    console.log(
        "All orders in localStorage:",
        allOrders
    );


    const currentEmail =
        ordersGetCurrentEmail(user);

    const currentUserId =
        ordersGetCurrentUserId(user);


    console.log(
        "Current user email:",
        currentEmail
    );

    console.log(
        "Current user ID:",
        currentUserId
    );


    const myOrders =
        allOrders
            .filter(order => {

                const matched =
                    ordersBelongsToUser(
                        order,
                        user
                    );


                console.log(
                    "Order check:",
                    {
                        orderId:
                            ordersGetId(order),

                        orderEmail:
                            ordersGetEmail(order),

                        orderUserId:
                            ordersGetUserId(order),

                        matched
                    }
                );


                return matched;

            })
            .reverse();


    ordersPageContainer.innerHTML = "";


    if (!myOrders.length) {

        console.warn(
            "No orders matched the current user."
        );

        ordersShowEmpty();

        return;

    }

    ordersHideEmpty();


    myOrders.forEach(order => {

        ordersPageContainer.appendChild(
            ordersRenderOrder(order)
        );

    });

}

function ordersCancel(orderId) {

    const confirmed =
        confirm(
            "Are you sure you want to cancel this order?"
        );


    if (!confirmed) {

        return;

    }


    const user =
        ordersGetCurrentUser();


    if (!user) {

        if (
            typeof showToast ===
            "function"
        ) {

            showToast(
                "Please login first.",
                "warning"
            );

        }

        return;

    }


    const orders =
        ordersReadStorage();


    const userEmail =
        ordersGetCurrentEmail(user);

    const userId =
        ordersGetCurrentUserId(user);


    const order =
        orders.find(item => {

            const idMatch =
                ordersGetId(item) ===
                String(orderId);


            if (!idMatch) {

                return false;

            }


            const itemEmail =
                ordersGetEmail(item);

            const itemUserId =
                ordersGetUserId(item);


            if (
                userId &&
                itemUserId
            ) {

                return (
                    userId ===
                    itemUserId
                );

            }


            return (
                userEmail &&
                itemEmail ===
                userEmail
            );

        });


    if (!order) {

        if (
            typeof showToast ===
            "function"
        ) {

            showToast(
                "Order not found.",
                "error"
            );

        }

        return;

    }


    if (
        order.status ===
        "Delivered"
    ) {

        if (
            typeof showToast ===
            "function"
        ) {

            showToast(
                "Delivered orders cannot be cancelled.",
                "warning"
            );

        }

        return;

    }


    if (
        order.status ===
        "Cancelled"
    ) {

        if (
            typeof showToast ===
            "function"
        ) {

            showToast(
                "This order is already cancelled.",
                "warning"
            );

        }

        return;

    }


    order.status =
        "Cancelled";


    order.updatedAt =
        new Date().toISOString();


    try {

        localStorage.setItem(
            "orders",
            JSON.stringify(orders)
        );

    } catch {

        alert(
            "Unable to update order."
        );

        return;

    }


    if (
        typeof showToast ===
        "function"
    ) {

        showToast(
            "Order cancelled successfully.",
            "success"
        );

    }


    setTimeout(() => {

        ordersLoad();

    }, 500);

}

if (ordersPageContainer) {

    ordersPageContainer.addEventListener(
        "click",
        event => {

            const cancelButton =
                event.target.closest(
                    ".cancelBtn"
                );


            const detailsButton =
                event.target.closest(
                    ".detailsBtn"
                );


            const orderCard =
                event.target.closest(
                    ".orderCard"
                );


            /* CANCEL */

            if (
                cancelButton &&
                !cancelButton.disabled
            ) {

                event.stopPropagation();

                ordersCancel(
                    cancelButton.dataset.id
                );

                return;

            }


            /* DETAILS */

            if (detailsButton) {

                event.stopPropagation();

                ordersOpenDetails(
                    detailsButton.dataset.order
                );

                return;

            }


            /* CARD */

            if (orderCard) {

                ordersOpenDetails(
                    orderCard.dataset.orderId
                );

            }

        }
    );


    /* KEYBOARD */

    ordersPageContainer.addEventListener(
        "keydown",
        event => {

            const orderCard =
                event.target.closest(
                    ".orderCard"
                );


            if (!orderCard) {

                return;

            }


            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                ordersOpenDetails(
                    orderCard.dataset.orderId
                );

            }

        }
    );

}


/* =========================================================
   SESSION CHECK
========================================================= */

if (
    typeof checkSession !==
    "function"
) {

    console.error(
        "ERROR: auth.js must be loaded before orders.js."
    );

}
else {

    const loggedIn =
        checkSession();


    if (!loggedIn) {

        if (
            typeof showToast ===
            "function"
        ) {

            showToast(
                "Please login first.",
                "warning"
            );

        }


        setTimeout(() => {

            window.location.href =
                "login.html";

        }, 1000);

    }
    else {

        ordersLoad();

    }

}


window.addEventListener(
    "storage",
    event => {

        if (
            event.key ===
            "orders"
        ) {

            ordersLoad();

        }

    }
);


window.addEventListener(
    "ordersUpdated",
    () => {

        ordersLoad();

    }
);