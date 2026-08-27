(() => {

    "use strict";

    let notificationBtn;
    let notificationDropdown;
    let notificationList;
    let notificationCount;
    let clearNotifications;

    const notificationTemplates = {

        orderPlaced: {
            title: "Order Placed",
            message: "Your order has been placed successfully.",
            type: "success",
            icon: "🛍️"
        },

        orderShipped: {
            title: "Order Shipped",
            message: "Your order is on the way.",
            type: "info",
            icon: "🚚"
        },

        orderDelivered: {
            title: "Order Delivered",
            message: "Your order has been delivered successfully.",
            type: "success",
            icon: "📦"
        },

        orderCancelled: {
            title: "Order Cancelled",
            message: "Your order has been cancelled.",
            type: "error",
            icon: "❌"
        },

        paymentSuccessful: {
            title: "Payment Successful",
            message: "Your payment was completed successfully.",
            type: "success",
            icon: "💳"
        },

        paymentFailed: {
            title: "Payment Failed",
            message: "Your payment could not be completed.",
            type: "error",
            icon: "⚠️"
        },

        wishlistAdded: {
            title: "Added to Wishlist",
            message: "The product was added to your wishlist.",
            type: "success",
            icon: "❤️"
        },

        profileUpdated: {
            title: "Profile Updated",
            message: "Your profile details were updated successfully.",
            type: "success",
            icon: "👤"
        },

        passwordChanged: {
            title: "Password Changed",
            message: "Your account password was changed successfully.",
            type: "success",
            icon: "🔐"
        },

        promotionalOffer: {
            title: "Special Offer",
            message: "You have received a new promotional offer.",
            type: "info",
            icon: "🎁"
        },

        lowStock: {
            title: "Low Stock Alert",
            message: "A product in your wishlist is almost out of stock.",
            type: "warning",
            icon: "📉"
        }

    };

    function getCurrentUserSafe() {

        try {

            let user = null;

            if (typeof getCurrentUser === "function") {

                user = getCurrentUser();

            }

if (!user) {

    let savedUser =
        localStorage.getItem("currentUser");

    if (!savedUser) {

        savedUser =
            sessionStorage.getItem("currentUser");

    }

    if (savedUser) {

        user = JSON.parse(savedUser);

    }

}

            return user;

        } catch (error) {

            console.error(
                "❌ Unable to get current user:",
                error
            );

            return null;

        }

    }

    function normalizeEmail(email) {

        return String(email || "")
            .trim()
            .toLowerCase();

    }

    function getNotificationKey(email) {

        const userEmail =
            normalizeEmail(email);

        return `notifications_${userEmail}`;

    }

    function getUserNotifications(email) {

        const currentUser =
            getCurrentUserSafe();

        const userEmail =
            normalizeEmail(
                email || currentUser?.email
            );


        if (!userEmail) {

            console.warn(
                "⚠️ No email available for notifications."
            );

            return [];

        }


        const key =
            getNotificationKey(userEmail);


        try {

            const saved =
                localStorage.getItem(key);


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
                "❌ Unable to load notifications:",
                error
            );

            return [];

        }

    }

    function saveUserNotifications(
        notifications,
        email
    ) {

        const currentUser =
            getCurrentUserSafe();


        const userEmail =
            normalizeEmail(
                email || currentUser?.email
            );


        if (!userEmail) {

            console.error(
                "❌ Cannot save notification: email missing."
            );

            return false;

        }


        if (!Array.isArray(notifications)) {

            console.error(
                "❌ Notifications must be an array."
            );

            return false;

        }


        const key =
            getNotificationKey(userEmail);


        try {

            localStorage.setItem(
                key,
                JSON.stringify(notifications)
            );


            console.log(
                "✅ User notification saved to:",
                key
            );

            console.log(
                "📦 Notifications:",
                notifications
            );


            return true;

        } catch (error) {

            console.error(
                "❌ Unable to save notifications:",
                error
            );

            return false;

        }

    }

    function updateNotificationCount(
        notifications
    ) {

        if (!notificationCount) {

            return;

        }


        const unreadCount =
            notifications.filter(
                notification =>
                    notification.read !== true
            ).length;


        notificationCount.textContent =
            unreadCount;


        if (unreadCount > 0) {

            notificationCount.hidden = false;

        } else {

            notificationCount.hidden = true;

        }

    }

    function createNotificationElement(
        notification
    ) {

        const item =
            document.createElement("div");

        const title =
            document.createElement("h4");

        const message =
            document.createElement("p");

        const date =
            document.createElement("small");


        item.className =
            "notification-item";


        item.dataset.id =
            notification.id;


        item.dataset.type =
            notification.type || "info";


        if (notification.read !== true) {

            item.classList.add("unread");

        }


        title.textContent =
            `${notification.icon || "🔔"} ${
                notification.title || "Notification"
            }`;


        message.textContent =
            notification.message || "";


        date.textContent =
            notification.date || "";


        item.append(
            title,
            message,
            date
        );


        item.addEventListener(
            "click",
            () => {

                markNotificationAsRead(
                    notification.id
                );

            }
        );


        return item;

    }

    function loadNotifications() {

        const notifications =
            getUserNotifications();


        console.log(
            "🔔 Loading user notifications:",
            notifications
        );


        updateNotificationCount(
            notifications
        );


        if (!notificationList) {

            return;

        }


        notificationList.replaceChildren();


        if (notifications.length === 0) {

            const emptyMessage =
                document.createElement("p");


            emptyMessage.className =
                "noNotification";


            emptyMessage.textContent =
                "No notifications";


            notificationList.appendChild(
                emptyMessage
            );


            return;

        }


        notifications.forEach(
            notification => {

                notificationList.appendChild(
                    createNotificationElement(
                        notification
                    )
                );

            }
        );

    }

    function createNotificationForUser(
        email,
        title,
        message,
        type = "info",
        icon = "🔔"
    ) {

        const userEmail =
            normalizeEmail(email);


        if (!userEmail) {

            console.error(
                "❌ Customer email is required."
            );

            return null;

        }


        console.log(
            "🔔 Creating notification for:",
            userEmail
        );


        const notifications =
            getUserNotifications(
                userEmail
            );


        const notification = {

            id:
                "NOTIF-" +
                Date.now() +
                "-" +
                Math.random()
                    .toString(36)
                    .substring(2, 8),

            title:
                String(
                    title || "Notification"
                ),

            message:
                String(
                    message || ""
                ),

            type:
                String(
                    type || "info"
                ),

            icon:
                String(
                    icon || "🔔"
                ),

            date:
                new Date().toLocaleString(),

            read:
                false

        };


        notifications.unshift(
            notification
        );


        const saved =
            saveUserNotifications(
                notifications,
                userEmail
            );


        if (!saved) {

            console.error(
                "❌ Notification could not be saved."
            );

            return null;

        }


        console.log(
            "✅ Notification created:",
            notification
        );


        const currentUser =
            getCurrentUserSafe();


        if (
            normalizeEmail(
                currentUser?.email
            ) === userEmail
        ) {

            loadNotifications();

        }


        return notification;

    }

    function createNotification(
        title,
        message,
        type = "info",
        icon = "🔔"
    ) {

        const currentUser =
            getCurrentUserSafe();


        if (!currentUser?.email) {

            console.error(
                "❌ No logged-in user found."
            );

            return null;

        }


        return createNotificationForUser(

            currentUser.email,

            title,

            message,

            type,

            icon

        );

    }

    function createTypedNotification(
        notificationType,
        customMessage = "",
        email = null
    ) {

        const template =
            notificationTemplates[
                notificationType
            ];


        if (!template) {

            console.error(
                "❌ Unknown notification type:",
                notificationType
            );

            return null;

        }


        const message =
            customMessage ||
            template.message;


        console.log(
            "📨 createTypedNotification:",
            notificationType,
            email
        );


        if (email) {

            return createNotificationForUser(

                email,

                template.title,

                message,

                template.type,

                template.icon

            );

        }


        return createNotification(

            template.title,

            message,

            template.type,

            template.icon

        );

    }

    function markNotificationAsRead(id) {

        const notifications =
            getUserNotifications();


        const notification =
            notifications.find(
                item =>
                    String(item.id) ===
                    String(id)
            );


        if (!notification) {

            return;

        }


        notification.read = true;


        saveUserNotifications(
            notifications
        );


        loadNotifications();

    }

    function markAllNotificationsAsRead() {

        const notifications =
            getUserNotifications();


        notifications.forEach(
            notification => {

                notification.read = true;

            }
        );


        saveUserNotifications(
            notifications
        );


        loadNotifications();

    }

    function clearAllNotifications() {

        const currentUser =
            getCurrentUserSafe();


        if (!currentUser?.email) {

            return;

        }


        saveUserNotifications(
            [],
            currentUser.email
        );


        loadNotifications();


        console.log(
            "🗑️ User notifications cleared."
        );

    }
    function closeDropdownWhenClickedOutside(
        event
    ) {

        if (
            notificationDropdown &&
            notificationBtn &&
            !notificationDropdown.contains(
                event.target
            ) &&
            !notificationBtn.contains(
                event.target
            )
        ) {

            notificationDropdown.classList.remove(
                "active"
            );

        }

    }

    function initializeNotifications() {

        notificationBtn =
            document.getElementById(
                "notificationBtn"
            );


        notificationDropdown =
            document.getElementById(
                "notificationDropdown"
            );


        notificationList =
            document.getElementById(
                "notificationList"
            );


        notificationCount =
            document.getElementById(
                "notificationCount"
            );


        clearNotifications =
            document.getElementById(
                "clearNotifications"
            );


        notificationBtn?.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                notificationDropdown?.classList.toggle(
                    "active"
                );

            }
        );


        clearNotifications?.addEventListener(
            "click",
            event => {

                event.preventDefault();

                event.stopPropagation();

                clearAllNotifications();

            }
        );


        document.addEventListener(
            "click",
            closeDropdownWhenClickedOutside
        );


        loadNotifications();

    }

    window.addEventListener(
        "storage",
        event => {

            const currentUser =
                getCurrentUserSafe();


            if (
                currentUser?.email &&
                event.key ===
                    getNotificationKey(
                        currentUser.email
                    )
            ) {

                loadNotifications();

            }

        }
    );

    window.getUserNotifications =
        getUserNotifications;


    window.saveUserNotifications =
        saveUserNotifications;


    window.loadNotifications =
        loadNotifications;


    window.createNotification =
        createNotification;


    window.createNotificationForUser =
        createNotificationForUser;


    window.createTypedNotification =
        createTypedNotification;


    window.markNotificationAsRead =
        markNotificationAsRead;


    window.markAllNotificationsAsRead =
        markAllNotificationsAsRead;


    window.clearAllNotifications =
        clearAllNotifications;


    window.notificationTemplates =
        notificationTemplates;

    Object.keys(
        notificationTemplates
    ).forEach(
        notificationType => {

            const functionName =
                `notify${
                    notificationType
                        .charAt(0)
                        .toUpperCase()
                }${
                    notificationType.slice(1)
                }`;


            window[functionName] =
                (message, email) => {

                    console.log(
                        `🔔 ${functionName} called`,
                        {
                            message,
                            email
                        }
                    );


                    return createTypedNotification(

                        notificationType,

                        message,

                        email

                    );

                };

        }
    );

    if (
        document.readyState ===
        "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            initializeNotifications,
            {
                once: true
            }
        );

    } else {

        initializeNotifications();

    }

})();