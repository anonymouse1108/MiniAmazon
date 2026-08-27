"use strict";
const ADMIN_EMAIL_KEY = "adminLoginEmail";
const ADMIN_PASSWORD_KEY = "adminPassword";

const DEFAULT_ADMIN_EMAIL = "admin@gmail.com";
const DEFAULT_ADMIN_PASSWORD = "admin123";


function getAdminLoginEmail() {

    return (
        localStorage.getItem(ADMIN_EMAIL_KEY) ||
        DEFAULT_ADMIN_EMAIL
    );

}

function getAdminLoginPassword() {

    return (
        localStorage.getItem(ADMIN_PASSWORD_KEY) ||
        DEFAULT_ADMIN_PASSWORD
    );

}

const adminLoginForm =
    document.getElementById("adminLoginForm");


if (adminLoginForm) {

    adminLoginForm.addEventListener(
        "submit",
        (event) => {

            event.preventDefault();


            const emailInput =
                document.getElementById("adminEmail");

            const passwordInput =
                document.getElementById("adminPassword");


            if (!emailInput || !passwordInput) {
                return;
            }


            const email =
                emailInput.value.trim().toLowerCase();

            const password =
                passwordInput.value;


            const savedEmail =
                getAdminLoginEmail()
                    .trim()
                    .toLowerCase();

            const savedPassword =
                getAdminLoginPassword();


            if (
                email === savedEmail &&
                password === savedPassword
            ) {

                localStorage.setItem(
                    "adminSession",
                    "true"
                );


                window.location.href =
                    "admin.html";

            } else {

                alert(
                    "Invalid Admin Login"
                );

            }

        }
    );

}