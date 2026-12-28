
import { auth, db } from "./firebase-config.js";

import {
    createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


// Get the registration form
const registerForm = document.getElementById("registerForm");


// Listen for form submission
registerForm.addEventListener("submit", async function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Get values from HTML inputs
    const name = document.getElementById("studentName").value.trim();
    const email = document.getElementById("email").value.trim();
    const rollNumber = document.getElementById("rollNumber").value.trim();
    const department = document.getElementById("department").value;

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const message = document.getElementById("registerMessage");
    const button = document.getElementById("registerButton");


    // Check if passwords match
    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match!";
        return;
    }

    // Check required text fields
    if (!name || !email || !rollNumber || !department) {
        message.textContent = "Please fill in all fields.";
        return;
    }

    try {

        button.disabled = true;
        button.textContent = "Creating Account...";
        message.textContent = "";

        // STEP 1: Create Firebase Authentication account
        const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        // Get the newly created user's details
        const user = userCredential.user;

        // STEP 2: Create a student profile in Firestore
        await setDoc(doc(db, "users", user.uid), {

            uid: user.uid,
            name: name,
            email: email,
            rollNumber: rollNumber,
            department: department,
            role: "student",
            createdAt: serverTimestamp()

        });

        // STEP 3: Show success message
        message.textContent = "Registration successful!";

        // STEP 4: Redirect to login page
        setTimeout(function() {
            window.location.href = "login.html";
        }, 1500);

    }

    catch (error) {
    console.error("Registration error:", error);
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);

    message.textContent = error.code + ": " + error.message;
}

    finally {

        button.disabled = false;
        button.textContent = "Register";

    }

});
