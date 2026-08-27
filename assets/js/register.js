"use strict";

const logo = document.getElementById("logo");

if (logo) {

    logo.addEventListener("click", function () {

        window.location.href = "index.html";

    });

}

// Register Form
const registerForm = document.getElementById("registerForm");

const passwordInput =
    document.getElementById("password");

const strengthBar =
    document.getElementById("strengthBar");

const strengthText =
    document.getElementById("strengthText");

if (registerForm) {
// Password Strength Meter
if (passwordInput) {

    passwordInput.addEventListener("input", function () {

        const password =
            passwordInput.value;

        let strength = 0;

        // Length
        if (password.length >= 6) {

            strength++;

        }

        // Uppercase
        if (/[A-Z]/.test(password)) {

            strength++;

        }

        // Number
        if (/[0-9]/.test(password)) {

            strength++;

        }

        // Special Character
        if (/[^A-Za-z0-9]/.test(password)) {

            strength++;

        }

        if (strength === 0) {

if (strengthBar && strengthText) {

    strengthBar.style.width = "0%";
    strengthBar.style.background = "#ccc";
    strengthText.textContent = "Password Strength";

}

        }

        else if (strength <= 2) {

            strengthBar.style.width = "33%";

            strengthBar.style.background = "red";

            strengthText.textContent =
                "Weak Password";

        }

        else if (strength === 3) {

            strengthBar.style.width = "66%";

            strengthBar.style.background = "orange";

            strengthText.textContent =
                "Medium Password";

        }

        else {

            strengthBar.style.width = "100%";

            strengthBar.style.background = "green";

            strengthText.textContent =
                "Strong Password";

        }

    });

}
    registerForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name =
            document.getElementById("name").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        // Empty Fields
        if (
            name === "" ||
            email === "" ||
            password === "" ||
            confirmPassword === ""
        ) {

            showToast(
                "Please fill all fields.",
                "warning"
            );

            return;

        }

        // Email Validation
        if (
            !email.includes("@") ||
            !email.includes(".")
        ) {

            showToast(
                "Enter a valid email.",
                "warning"
            );

            return;

        }

        // Password Length
        if (password.length < 6) {

            showToast(
                "Password must be at least 6 characters.",
                "warning"
            );

            return;

        }
        // Password Strength Validation
let passwordStrength = 0;

if (password.length >= 6) {

    passwordStrength++;

}

if (/[A-Z]/.test(password)) {

    passwordStrength++;

}

if (/[0-9]/.test(password)) {

    passwordStrength++;

}

if (/[^A-Za-z0-9]/.test(password)) {

    passwordStrength++;

}

let missing = [];

if (!/[A-Z]/.test(password)) {

    missing.push("an uppercase letter");

}

if (!/[0-9]/.test(password)) {

    missing.push("a number");

}

if (!/[^A-Za-z0-9]/.test(password)) {

    missing.push("a special character");

}

if (passwordStrength <= 2) {

    showToast(

        "Password must contain " +

        missing.join(", "),

        "warning"

    );

    return;

}

        // Password Match
        if (password !== confirmPassword) {

            showToast(
                "Passwords do not match.",
                "error"
            );

            return;

        }

        const users =
            JSON.parse(
                localStorage.getItem("users")
            ) || [];

        // Check Existing User
        const existingUser =
            users.find(function (user) {

                return (
                    user.email.toLowerCase() ===
                    email.toLowerCase()
                );

            });

        if (existingUser) {

            showToast(
                "Email already registered.",
                "error"
            );

            return;

        }

        // New User
        const user = {

            name: name,

            email: email,

            password: password,

            verified: false

        };

        // Save User
// Save User
users.push(user);

localStorage.setItem(
    "users",
    JSON.stringify(users)
);

// Create Admin Notification
if (typeof createAdminNotification === "function") {

    createAdminNotification({

        type: "user",

        title: "New User Registered",

        message:
            `${user.name} has created a new account.`,

        icon: "👤",

        userEmail:
            user.email

    });

}
// Create Welcome Notification
if (typeof createNotificationForUser === "function") {

    createNotificationForUser(
        user.email,
        "Welcome to Mini Amazon",
        "Your account has been created successfully. Please verify your email.",
        "success",
        "🎉"
    );

}

        // Generate 6-digit OTP
        const otp =
            Math.floor(
                100000 +
                Math.random() * 900000
            );

        // Save OTP
localStorage.setItem(
    "verificationOTP",
    String(otp)
);
        // Save OTP Expiry Time (30 Seconds)
localStorage.setItem(
    "otpExpiry",
    Date.now() + 30000
);

        // Save Email
        localStorage.setItem(
            "verificationEmail",
            email
        );

      console.log(
    "🔐 Your OTP is:",
    otp
);

        showToast(
            "Registration Successful! Please verify your email.",
            "success"
        );

setTimeout(() => {

    window.location.href =
        "email-preview.html";

}, 1000);

    });

}