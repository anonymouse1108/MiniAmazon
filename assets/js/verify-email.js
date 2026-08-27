"use strict";

const logo = document.getElementById("logo");
const verifyForm = document.getElementById("verifyForm");
const otpInput = document.getElementById("otp");
const resendBtn = document.getElementById("resendBtn");
const timer = document.getElementById("timer");
const countdown = document.getElementById("countdown");

let seconds = 30;

// Logo Click
if (logo) {

    logo.addEventListener("click", function () {

        window.location.href = "index.html";

    });

}

// Get Saved Data
let savedOTP =
    localStorage.getItem("verificationOTP");

const verificationEmail =
    localStorage.getItem("verificationEmail");

const otpExpiry =
    Number(localStorage.getItem("otpExpiry"));

// No OTP Found
if (!savedOTP || !verificationEmail) {

    showToast(
        "Please register first.",
        "warning"
    );

    setTimeout(function () {

        window.location.href =
            "register.html";

    }, 1000);

}

// OTP Expired
else if (
    !otpExpiry ||
    Date.now() > otpExpiry
) {

    showToast(
        "OTP has expired. Please resend OTP.",
        "error"
    );

    localStorage.removeItem(
        "verificationOTP"
    );

    localStorage.removeItem(
        "otpExpiry"
    );

}

// Countdown Timer
function startCountdown() {

    if (!resendBtn) return;

    resendBtn.disabled = true;

    countdown.style.display = "block";

    seconds = 30;

    timer.textContent = seconds;

    const interval = setInterval(function () {

        seconds--;

        timer.textContent = seconds;

        if (seconds <= 0) {

            clearInterval(interval);

            resendBtn.disabled = false;

            countdown.style.display = "none";

        }

    }, 1000);

}

// Verify Form
if (verifyForm) {

    verifyForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const enteredOTP =
            otpInput.value.replace(/\s/g, "").trim();

        if (enteredOTP === "") {

            showToast(
                "Please enter OTP.",
                "warning"
            );

            return;

        }

        savedOTP =
            localStorage.getItem("verificationOTP");

        const expiry =
            Number(localStorage.getItem("otpExpiry"));

        if (
            !expiry ||
            Date.now() > expiry
        ) {

            showToast(
                "OTP has expired. Please resend OTP.",
                "error"
            );

            return;

        }

        if (enteredOTP !== savedOTP) {

            showToast(
                "Invalid OTP.",
                "error"
            );

            return;

        }

        const users =
            JSON.parse(
                localStorage.getItem("users")
            ) || [];

        const currentUser =
            users.find(function (user) {

                return (
                    user.email ===
                    verificationEmail
                );

            });

        if (currentUser) {

            currentUser.verified = true;

        }

        localStorage.setItem(
            "users",
            JSON.stringify(users)
        );

        // Clear Verification Data
        localStorage.removeItem(
            "verificationOTP"
        );

        localStorage.removeItem(
            "verificationEmail"
        );

        localStorage.removeItem(
            "otpExpiry"
        );

        showToast(
            "Email verified successfully!",
            "success"
        );

        setTimeout(function () {

            window.location.href =
                "login.html";

        }, 1000);

    });

}

// Resend OTP
if (resendBtn) {

    resendBtn.addEventListener("click", function () {

        const newOTP =
            Math.floor(
                100000 +
                Math.random() * 900000
            );

        localStorage.setItem(
            "verificationOTP",
            newOTP
        );

        localStorage.setItem(
            "otpExpiry",
            Date.now() + 20000
        );

        savedOTP =
            String(newOTP);

        console.log(
            "New OTP:",
            newOTP
        );

showToast(
    "New OTP generated.",
    "success"
);

setTimeout(function () {

    window.location.href =
        "email-preview.html";

}, 1000);

    });

}

// Start Countdown
if (resendBtn) {

}
console.log("verify-email.js loaded");
console.log("Starting countdown...");
startCountdown();