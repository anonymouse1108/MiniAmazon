"use strict";

const logo = document.getElementById("logo");

if (logo) {

    logo.addEventListener("click", function () {

        window.location.href = "index.html";

    });

}

const loginForm =
    document.getElementById("loginForm");

const registerBtn =
    document.getElementById("register");
const rememberMe =
    document.getElementById("rememberMe");
if (registerBtn) {

    registerBtn.addEventListener("click", function () {

        window.location.href =
            "register.html";

    });

}

if (loginForm) {

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const users =
            JSON.parse(
                localStorage.getItem("users")
            ) || [];

        const user =
            users.find(function (item) {

                return (
                    item.email.toLowerCase() === email.toLowerCase() &&
                    item.password === password
                );

            });

        // Invalid Login
        if (!user) {

            showToast(
                "Invalid Email or Password",
                "error"
            );

            return;

        }

        // Check Email Verification
        if (!user.verified) {

            localStorage.setItem(
                "verificationEmail",
                user.email
            );

            showToast(
                "Please verify your email first.",
                "warning"
            );

            setTimeout(function () {

                window.location.href =
                    "verify-email.html";

            }, 1000);

            return;

        }

// Login Success

if (rememberMe && rememberMe.checked) {

    // Remove old session login
    sessionStorage.removeItem(
        "currentUser"
    );

    // Save permanent login
    localStorage.setItem(
        "currentUser",
        JSON.stringify(user)
    );

    localStorage.setItem(
        "rememberMe",
        "true"
    );

} else {

    // Remove old remembered login
    localStorage.removeItem(
        "currentUser"
    );

    localStorage.removeItem(
        "rememberMe"
    );

    // Save session login
    sessionStorage.setItem(
        "currentUser",
        JSON.stringify(user)
    );

}
        // Create Welcome Notification
setTimeout(function () {

    if (typeof createNotificationForUser === "function") {

        createNotificationForUser(
            user.email,
            "Welcome to Mini Amazon",
            "Your account login was successful. Happy shopping!",
            "success",
            "🎉"
        );

    } else {

        console.error(
            "createNotificationForUser function not loaded"
        );

    }

}, 200);

        showToast(
            "Login Successful!",
            "success"
        );

        setTimeout(function () {

            window.location.href =
                "index.html";

        }, 1000);

    });

}