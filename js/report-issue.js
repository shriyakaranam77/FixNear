
import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { collection, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const form = document.getElementById("complaintForm");
const message = document.getElementById("complaintMessage");
const button = document.getElementById("submitBtn");

let currentUser = null;

onAuthStateChanged(auth, function(user) {
    if (!user) {
        window.location.replace("login.html");
        return;
    }
    currentUser = user;
});

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!currentUser) {
        message.textContent = "Please login first.";
        return;
    }

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const location = document.getElementById("location").value.trim();
    const description = document.getElementById("description").value.trim();

    if (!title || !category || !location || !description) {
        message.textContent = "Please fill all required fields.";
        return;
    }

    try {
        button.disabled = true;
        button.textContent = "Submitting...";
        message.textContent = "";

        const userDoc = await getDoc(doc(db, "users", currentUser.uid));

        if (!userDoc.exists() || userDoc.data().role !== "student") {
            throw new Error("Only registered students can submit complaints.");
        }

        const student = userDoc.data();
        const complaintRef = doc(collection(db, "complaints"));
        const complaintId = "FN-" + complaintRef.id.slice(0, 8).toUpperCase();

        await setDoc(complaintRef, {
            complaintId: complaintId,
            title: title,
            category: category,
            location: location,
            description: description,
            imageURL: "",
            studentId: currentUser.uid,
            studentName: student.name,
            studentEmail: student.email,
            rollNumber: student.rollNumber,
            department: student.department,
            status: "Pending",
            createdAt: serverTimestamp()
        });

        message.textContent = "Complaint submitted successfully! ID: " + complaintId;
        form.reset();

        setTimeout(function() {
            window.location.href = "my-complaints.html";
        }, 2000);

    } catch (error) {
        console.error("Complaint submission error:", error);
        message.textContent = "Submission failed: " + error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Submit Complaint";
    }
});
