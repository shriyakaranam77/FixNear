import { auth, db } from "./firebase-config.js";
import { signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const form = document.getElementById("staffLoginForm");
const message = document.getElementById("loginMessage");

form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "Logging in...";

    try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const user = result.user;

        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!userDoc.exists() || userDoc.data().role !== "maintenance") {
            await signOut(auth);
            message.textContent = "Access denied. This account is not authorized as maintenance staff.";
            return;
        }

        window.location.href = "staff-dashboard.html";

    } catch (error) {
        console.error("Staff login error:", error);
        message.textContent = "Login failed: " + error.message;
    }
});