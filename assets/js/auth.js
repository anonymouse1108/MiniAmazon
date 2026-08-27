"use strict";

// GET CURRENT LOGGED-IN USER

function getCurrentUser() {

    try {

        let savedUser =
            localStorage.getItem("currentUser");

        if (!savedUser) {

            savedUser =
                sessionStorage.getItem("currentUser");

        }

        if (!savedUser) {

            return null;

        }

        return JSON.parse(savedUser);

    } catch (error) {

        console.error(
            "Unable to read current user:",
            error
        );

        localStorage.removeItem("currentUser");
        sessionStorage.removeItem("currentUser");

        return null;

    }

}

// CHECK LOGIN SESSION

function checkSession() {

    const user = getCurrentUser();

    return Boolean(user && user.email);

}

// PROTECT LOGIN-REQUIRED PAGES

function checkLogin() {

    if (!checkSession()) {

        showToast(
            "Please login first.",
            "warning"
        );

        setTimeout(function () {

            window.location.href =
                "login.html";

        }, 1000);

        return false;

    }

    return true;

}

// LOGOUT

function logout() {

    localStorage.removeItem("currentUser");

    sessionStorage.removeItem("currentUser");

    localStorage.removeItem("rememberMe");

    showToast(
        "Logged out successfully!",
        "success"
    );

    setTimeout(function () {

        window.location.href =
            "login.html";

    }, 1000);

}