"use strict";

const logo = document.getElementById("logo");
const container = document.getElementById("orderDetailsContainer");


if (logo) {

    logo.addEventListener("click", () => {

        window.location.href = "index.html";

    });

}

function escapeHTML(value) {

    const div = document.createElement("div");

    div.textContent = value ?? "";

    return div.innerHTML;

}

function toNumber(value) {

    if (typeof value === "number") {

        return Number.isFinite(value)
            ? value
            : 0;

    }

    if (typeof value === "string") {

        const cleaned = value
            .replace(/[₹,\s]/g, "");

        const number =
            Number(cleaned);

        return Number.isFinite(number)
            ? number
            : 0;

    }

    return 0;

}

function money(value) {

    const amount =
        toNumber(value);

    return amount.toLocaleString(
        "en-IN"
    );

}

// get selected orderId from localStorage
const selectedOrderId =
    localStorage.getItem(
        "selectedOrderId"
    );
// get all orders from localStorage

const allOrders =
    JSON.parse(
        localStorage.getItem("orders")
    ) || [];

const currentUser =
    typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;
// find order by orderId and userEmail

const order =
    allOrders.find(item => {

        const sameOrder =
            String(item.orderId) ===
            String(selectedOrderId);


        const sameUser =
            !currentUser ||
            item.userEmail ===
            currentUser.email;


        return (
            sameOrder &&
            sameUser
        );

    });
// order not found
    if (!order) {

    container.innerHTML = `

        <div class="detailsCard emptyDetails">

            <h2>
                ❌ Order Not Found
            </h2>

            <p>
                This order does not exist
                or does not belong to your account.
            </p>

            <a
                href="orders.html"
                class="backBtn">

                ← Back to Orders

            </a>

        </div>

    `;

}

else {
    const products =
        Array.isArray(order.products)
            ? order.products
            : [];


    //    CALCULATE PRODUCT TOTAL

    let productsTotal = 0;


    products.forEach(product => {

        const price =
            toNumber(product.price);

        const quantity =
            toNumber(product.quantity);


        productsTotal +=
            price * quantity;

    });

    const deliveryCharge =
        toNumber(
            order.deliveryCharge
        );

    let orderTotal =
        toNumber(order.total);


    if (orderTotal <= 0) {

        orderTotal =
            productsTotal +
            deliveryCharge;

    }

    const productsHTML =
        products.map(product => {

            const price =
                toNumber(product.price);

            const quantity =
                toNumber(product.quantity);

            const subtotal =
                price * quantity;


            return `

                <article class="detailProduct">

                    <img
                        src="${escapeHTML(
                            product.image
                        )}"
                        alt="${escapeHTML(
                            product.title
                        )}"
                    >


                    <div>

                        <h3>
                            ${escapeHTML(
                                product.title
                            )}
                        </h3>


                        <p>

                            <strong>
                                Price:
                            </strong>

                            ₹${money(price)}

                        </p>


                        <p>

                            <strong>
                                Quantity:
                            </strong>

                            ${quantity}

                        </p>


                        <p>

                            <strong>
                                Subtotal:
                            </strong>

                            ₹${money(subtotal)}

                        </p>

                    </div>

                </article>

            `;

        }).join("");

    let statusClass = "";


    switch (order.status) {

        case "Pending":

            statusClass = "pending";

            break;


        case "Processing":

            statusClass = "processing";

            break;


        case "Shipped":

            statusClass = "shipped";

            break;


        case "Dispatched":

            statusClass = "dispatched";

            break;


        case "Delivered":

            statusClass = "delivered";

            break;


        case "Cancelled":

            statusClass = "cancelled";

            break;

    }

    //    RENDER ORDER DETAILS


    container.innerHTML = `

        <article class="detailsCard">

            <div class="detailsHeader">

                <div>

                    <h2>

                        Order ID:
                        ${escapeHTML(
                            order.orderId
                        )}

                    </h2>


                    <p>

                        <strong>
                            Date:
                        </strong>

                        ${escapeHTML(
                            order.orderDate ||
                            "N/A"
                        )}

                    </p>

                </div>


                <span
                    class="orderStatus ${statusClass}">

                    ${escapeHTML(
                        order.status ||
                        "Pending"
                    )}

                </span>

            </div>


            <hr>

            <section class="informationGrid">


                <div>

                    <strong>
                        Payment Method
                    </strong>

                    <span>

                        ${escapeHTML(
                            order.paymentMethod ||
                            "N/A"
                        )}

                    </span>

                </div>


                <div>

                    <strong>
                        Delivery Charge
                    </strong>

                    <span>

                        ₹${money(
                            deliveryCharge
                        )}

                    </span>

                </div>


                <div>

                    <strong>
                        Total Products
                    </strong>

                    <span>

                        ${products.length}

                    </span>

                </div>


                <div>

                    <strong>
                        Order Total
                    </strong>

                    <span>

                        ₹${money(
                            orderTotal
                        )}

                    </span>

                </div>


            </section>


            <hr>

            <section>

                <h2 class="sectionTitle">

                    🛍️ Products in This Order

                </h2>


                <div class="detailProducts">

                    ${
                        productsHTML ||
                        `
                            <p>
                                No products found
                                in this order.
                            </p>
                        `
                    }

                </div>

            </section>

            <section class="totalBox">

                <span>

                    Grand Total

                </span>


                <strong>

                    ₹${money(
                        orderTotal
                    )}

                </strong>

            </section>

            <a
                href="orders.html"
                class="backBtn">

                ← Back to My Orders

            </a>


        </article>

    `;

}