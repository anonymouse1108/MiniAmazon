"use strict";

const userEmail =
    document.getElementById("userEmail");

const otpCode =
    document.getElementById("otpCode");

const verifyBtn =
    document.getElementById("verifyBtn");

// Get email and OTP from localStorage
const email =
    localStorage.getItem("verificationEmail");

const otp =
    localStorage.getItem("verificationOTP");

// Display email
if (userEmail) {

    userEmail.textContent =
        email || "Guest";

}

// Display OTP (Simulation)
if (otpCode) {

    otpCode.textContent =
        otp || "000000";

}

// Verify button
if (verifyBtn) {

    verifyBtn.addEventListener("click", function () {

        window.location.href =
            "verify-email.html";

    });

}