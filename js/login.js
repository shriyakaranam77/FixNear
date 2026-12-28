
import { auth, db } from "./firebase-config.js";
import { signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");
    const button = document.getElementById("loginButton");

    try {
        button.disabled = true;
        button.textContent = "Logging in...";
        message.textContent = "";

        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!userDoc.exists() || userDoc.data().role !== "student") {
            await signOut(auth);
            message.textContent = "Student account not found.";
            return;
        }

        message.textContent = "Login successful!";
        window.location.replace("student-dashboard.html");

    } catch (error) {
        console.error("Login error:", error);
        message.textContent = "Login failed: " + error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});
