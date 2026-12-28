import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { doc, getDoc, collection, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

onAuthStateChanged(auth, async function(user) {
    if (!user) {
        window.location.replace("login.html");
        return;
    }

    try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!userDoc.exists() || userDoc.data().role !== "student") {
            await signOut(auth);
            window.location.replace("login.html");
            return;
        }

        document.querySelector("main").hidden = false;

        const complaintsQuery = query(
            collection(db, "complaints"),
            where("studentId", "==", user.uid)
        );

        onSnapshot(complaintsQuery, function(snapshot) {
            const complaints = snapshot.docs.map(d => ({
                firestoreId: d.id,
                ...d.data()
            }));

            complaints.sort((a, b) => {
                const timeA = a.createdAt?.toMillis?.() || 0;
                const timeB = b.createdAt?.toMillis?.() || 0;
                return timeB - timeA;
            });

            const tbody = document.getElementById("myComplaintsBody");
            const message = document.getElementById("complaintMessage");

            tbody.replaceChildren();

            if (complaints.length === 0) {
                message.textContent = "You haven't submitted any complaints yet.";
                return;
            }

            message.textContent = "Your submitted complaints";

            complaints.forEach(c => {
                const row = document.createElement("tr");

                const date = c.createdAt?.toDate
                    ? c.createdAt.toDate().toLocaleDateString()
                    : "Processing";

                const values = [
                    c.complaintId || c.firestoreId,
                    c.title,
                    c.category,
                    c.location,
                    date,
                    c.status
                ];

                values.forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value || "-";
                    row.appendChild(cell);
                });

                tbody.appendChild(row);
            });
        }, function(error) {
            console.error("Complaints error:", error);
            document.getElementById("complaintMessage").textContent =
                "Unable to load complaints: " + error.message;
        });

    } catch (error) {
        console.error("Page error:", error);
        alert("Unable to load your complaints: " + error.message);
    }
});