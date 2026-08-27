"use strict";

const ADMIN_NOTIFICATION_KEY = "adminNotifications";

function getAdminNotifications() {

    try {

        const saved =
            localStorage.getItem(ADMIN_NOTIFICATION_KEY);

        if (!saved) {
            return [];
        }

        const notifications =
            JSON.parse(saved);

        return Array.isArray(notifications)
            ? notifications
            : [];

    } catch (error) {

        console.error(
            "Unable to read admin notifications:",
            error
        );

        return [];

    }

}


function saveAdminNotifications(notifications) {

    try {

        localStorage.setItem(
            ADMIN_NOTIFICATION_KEY,
            JSON.stringify(notifications)
        );

        return true;

    } catch (error) {

        console.error(
            "Unable to save admin notifications:",
            error
        );

        return false;

    }

}

function createAdminNotification(data) {

    const notifications =
        getAdminNotifications();

    const notification = {

        id:
            "ADMIN-" +
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 8),

        type:
            data?.type ||
            "general",

        title:
            data?.title ||
            "Admin Notification",

        message:
            data?.message ||
            "",

        icon:
            data?.icon ||
            "🔔",

        orderId:
            data?.orderId ||
            "",

        userEmail:
            data?.userEmail ||
            "",

        read: false,

        createdAt:
            new Date().toISOString()

    };


    notifications.unshift(notification);


    const limitedNotifications =
        notifications.slice(0, 50);


    if (!saveAdminNotifications(limitedNotifications)) {
        return null;
    }


    console.log(
        "✅ Admin notification saved:",
        notification
    );


    window.dispatchEvent(
        new CustomEvent(
            "adminNotificationsUpdated"
        )
    );


    return notification;

}

function getAdminUnreadCount() {

    const notifications =
        getAdminNotifications();

    return notifications.filter(
        notification =>
            notification.read === false
    ).length;

}

function markAdminNotificationRead(id) {

    const notifications =
        getAdminNotifications();


    const notification =
        notifications.find(
            item =>
                item.id === id
        );


    if (!notification) {
        return;
    }


    notification.read = true;


    saveAdminNotifications(
        notifications
    );


    window.dispatchEvent(
        new CustomEvent(
            "adminNotificationsUpdated"
        )
    );

}

function markAllAdminNotificationsRead() {

    const notifications =
        getAdminNotifications();


    notifications.forEach(
        notification => {

            notification.read = true;

        }
    );


    saveAdminNotifications(
        notifications
    );


    window.dispatchEvent(
        new CustomEvent(
            "adminNotificationsUpdated"
        )
    );

}

function clearAdminNotifications() {

    localStorage.removeItem(
        ADMIN_NOTIFICATION_KEY
    );


    window.dispatchEvent(
        new CustomEvent(
            "adminNotificationsUpdated"
        )
    );


    console.log(
        "🗑️ All admin notifications cleared."
    );

}

window.getAdminNotifications =
    getAdminNotifications;

window.saveAdminNotifications =
    saveAdminNotifications;

window.createAdminNotification =
    createAdminNotification;

window.getAdminUnreadCount =
    getAdminUnreadCount;

window.markAdminNotificationRead =
    markAdminNotificationRead;

window.markAllAdminNotificationsRead =
    markAllAdminNotificationsRead;

window.clearAdminNotifications =
    clearAdminNotifications;

const adminNotificationBtn =
    document.getElementById("adminNotificationBtn");

const adminNotifyDot =
    document.getElementById("adminNotifyDot");

function updateAdminNotificationBell() {

    if (!adminNotifyDot) {
        return;
    }


    const unreadCount =
        getAdminUnreadCount();


    if (unreadCount > 0) {

        adminNotifyDot.style.display = "block";

    } else {

        adminNotifyDot.style.display = "none";

    }

}

function escapeAdminHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}

function formatAdminNotificationDate(value) {

    if (!value) {
        return "";
    }


    const date =
        new Date(value);


    if (Number.isNaN(date.getTime())) {
        return "";
    }


    return date.toLocaleString();

}

function showAdminNotifications() {

    const notifications =
        getAdminNotifications();


    console.log(
        "🔔 Admin Notifications:",
        notifications
    );

    document
        .getElementById("adminNotificationOverlay")
        ?.remove();

    const overlay =
        document.createElement("div");

    overlay.id =
        "adminNotificationOverlay";

    overlay.className =
        "adminNotificationOverlay";


    /* Create modal */

    const modal =
        document.createElement("div");

    modal.className =
        "adminNotificationModal";

    const header =
        document.createElement("div");

    header.className =
        "adminNotificationHeader";


    header.innerHTML = `

        <h2>
            🔔 Admin Notifications
        </h2>

        <button
            type="button"
            class="adminNotificationClose"
            aria-label="Close notifications">
            ×
        </button>

    `;

    const list =
        document.createElement("div");

    list.className =
        "adminNotificationList";


    if (!notifications.length) {

        list.innerHTML = `

            <div class="adminNoNotifications">

                <span class="icon">
                    🔔
                </span>

                <p>
                    No admin notifications.
                </p>

            </div>

        `;

    } else {

        notifications
            .slice(0, 10)
            .forEach(notification => {

                const item =
                    document.createElement("div");

                item.className =
                    "adminNotificationItem";


                if (notification.read) {

                    item.style.opacity = "0.7";

                }


                item.innerHTML = `

                    <div class="adminNotificationIcon">

                        ${escapeAdminHTML(
                            notification.icon || "🔔"
                        )}

                    </div>


                    <div class="adminNotificationContent">

                        <h4>
                            ${escapeAdminHTML(
                                notification.title ||
                                "Admin Notification"
                            )}
                        </h4>


                        <p>
                            ${escapeAdminHTML(
                                notification.message || ""
                            )}
                        </p>


                        <small>
                            ${escapeAdminHTML(
                                formatAdminNotificationDate(
                                    notification.createdAt
                                )
                            )}
                        </small>

                    </div>

                `;


                item.addEventListener(
                    "click",
                    () => {

                        markAdminNotificationRead(
                            notification.id
                        );

                        item.style.opacity = "0.7";

                    }
                );


                list.appendChild(item);

            });

    }

    const footer =
        document.createElement("div");

    footer.className =
        "adminNotificationFooter";


    footer.innerHTML = `

        <button
            type="button"
            class="adminNotificationButton clear">
            Clear All
        </button>

        <button
            type="button"
            class="adminNotificationButton close">
            Close
        </button>

    `;

    modal.appendChild(header);

    modal.appendChild(list);

    modal.appendChild(footer);

    overlay.appendChild(modal);

    document.body.appendChild(overlay);

    const closeButton =
        header.querySelector(
            ".adminNotificationClose"
        );


    const footerClose =
        footer.querySelector(
            ".adminNotificationButton.close"
        );


    function closeModal() {

        overlay.remove();

    }


    closeButton.addEventListener(
        "click",
        closeModal
    );


    footerClose.addEventListener(
        "click",
        closeModal
    );

    const clearButton =
        footer.querySelector(
            ".adminNotificationButton.clear"
        );


    clearButton.addEventListener(
        "click",
        () => {

            if (
                !confirm(
                    "Clear all admin notifications?"
                )
            ) {
                return;
            }


            clearAdminNotifications();


            closeModal();

            updateAdminNotificationBell();

        }
    );

    overlay.addEventListener(
        "click",
        (event) => {

            if (event.target === overlay) {

                closeModal();

            }

        }
    );

    function handleEscape(event) {

        if (event.key === "Escape") {

            closeModal();

            document.removeEventListener(
                "keydown",
                handleEscape
            );

        }

    }


    document.addEventListener(
        "keydown",
        handleEscape
    );

    markAllAdminNotificationsRead();

    updateAdminNotificationBell();

}

if (adminNotificationBtn) {

    adminNotificationBtn.addEventListener(
        "click",
        function () {

            console.log(
                "🔔 Admin notification bell clicked."
            );

            showAdminNotifications();

        }
    );

}

window.addEventListener(
    "adminNotificationsUpdated",
    function () {

        updateAdminNotificationBell();

    }
);

updateAdminNotificationBell();