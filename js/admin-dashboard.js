import { auth, db } from "./firebase-config.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

onAuthStateChanged(auth, async function(user) {

  // If nobody is logged in, go to login page
  if (!user) {
    window.location.replace("login.html");
    return;
  }

  try {
    // Get this user's profile from Firestore
    const userDoc = await getDoc(doc(db, "users", user.uid));

    // Check whether the user is an admin
    if (!userDoc.exists() || userDoc.data().role !== "admin") {
      alert("You are not authorized to access this page.");
      window.location.replace("login.html");
      return;
    }

    // Admin access allowed
    console.log("Admin access granted");
    document.querySelector("main").hidden = false;

  } catch (error) {
    console.error("Admin access error:", error);
    window.location.replace("login.html");
  }

});