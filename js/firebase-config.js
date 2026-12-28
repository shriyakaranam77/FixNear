import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDDU6ElyeLyVotvXRniPliliQA3_0PQcD8",
    authDomain: "fixnear-42c0a.firebaseapp.com",
    projectId: "fixnear-42c0a",
    storageBucket: "fixnear-42c0a.firebasestorage.app",
    messagingSenderId: "231571792511",
    appId: "1:231571792511:web:1b245990b67e54c2a6d54a",
    measurementId: "G-4R5KMBZ08B"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);