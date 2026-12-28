
import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
    collection, query, where, onSnapshot,
    updateDoc, doc, getDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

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

        const student = userDoc.data();

        document.getElementById("welcomeMessage").textContent =
            "Welcome, " + student.name + "!";

        document.getElementById("studentEmail").textContent = student.email;
        document.querySelector("main").hidden = false;

        // LOAD STUDENT COMPLAINTS
        const complaintsQuery = query(
            collection(db, "complaints"),
            where("studentId", "==", user.uid)
        );

        onSnapshot(complaintsQuery, function(snapshot) {
            const complaints = snapshot.docs.map(d => ({
                firestoreId: d.id,
                ...d.data()
            }));

            complaints.sort((a, b) =>
                (b.createdAt?.toMillis?.() || 0) -
                (a.createdAt?.toMillis?.() || 0)
            );

            document.getElementById("totalComplaints").textContent =
                complaints.length;

            document.getElementById("pendingComplaints").textContent =
                complaints.filter(c => c.status === "Pending").length;

            document.getElementById("resolvedComplaints").textContent =
                complaints.filter(c => c.status === "Resolved").length;

            const tbody = document.getElementById("recentComplaints");
            const message = document.getElementById("complaintMessage");

            tbody.replaceChildren();

            if (complaints.length === 0) {
                message.textContent = "No complaints submitted yet.";
                return;
            }

            message.textContent = "Your recent complaints";

            complaints.slice(0, 5).forEach(c => {
                const row = document.createElement("tr");

                [
                    c.complaintId || c.firestoreId,
                    c.title,
                    c.category,
                    c.status
                ].forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value || "-";
                    row.appendChild(cell);
                });

                tbody.appendChild(row);
            });

        }, function(error) {
            console.error("Complaint loading error:", error);
            document.getElementById("complaintMessage").textContent =
                "Unable to load complaints: " + error.message;
        });

        // LOAD STUDENT NOTIFICATIONS
        const notificationQuery = query(
            collection(db, "notifications"),
            where("studentId", "==", user.uid)
        );

        onSnapshot(notificationQuery, function(snapshot) {
            const notificationsList =
                document.getElementById("notificationsList");

            const notificationMessage =
                document.getElementById("notificationMessage");

            notificationsList.replaceChildren();

            if (snapshot.empty) {
                notificationMessage.textContent = "No notifications yet.";
                return;
            }

            const notifications = snapshot.docs.map(d => ({
                id: d.id,
                ...d.data()
            }));

            notifications.sort((a, b) =>
                (b.createdAt?.toMillis?.() || 0) -
                (a.createdAt?.toMillis?.() || 0)
            );

            notificationMessage.textContent =
                "You have " + notifications.length + " notifications.";

            notifications.forEach(n => {
                const item = document.createElement("div");
                item.className = "notification-item";

                const heading = document.createElement("h3");
                heading.textContent =
                    n.complaintTitle || "Complaint Update";

                const message = document.createElement("p");
                message.textContent = n.message;

                const status = document.createElement("p");
                status.textContent = "Status: " + n.status;

                const date = document.createElement("small");
                date.textContent = n.createdAt?.toDate
                    ? n.createdAt.toDate().toLocaleString()
                    : "Just now";

                item.append(heading, message, status, date);

                notificationsList.appendChild(item);
            });

        }, function(error) {
            console.error("Notification error:", error);
            document.getElementById("notificationMessage").textContent =
                "Unable to load notifications: " + error.message;
        });

    } catch (error) {
        console.error("Dashboard error:", error);
        alert("Unable to load dashboard: " + error.message);
    }
});
