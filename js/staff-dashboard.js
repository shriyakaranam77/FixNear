import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { doc, getDoc, collection, onSnapshot, updateDoc, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

let allComplaints = [];

onAuthStateChanged(auth, async function(user) {
    if (!user) {
        window.location.replace("staff-login.html");
        return;
    }

    try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!userDoc.exists() || userDoc.data().role !== "maintenance") {
            await signOut(auth);
            window.location.replace("staff-login.html");
            return;
        }

        document.getElementById("staffName").textContent =
            "Welcome, " + (userDoc.data().name || "Maintenance Staff") + "!";

        document.querySelector("main").hidden = false;

        const searchInput = document.getElementById("searchComplaint");
        const filterStatus = document.getElementById("filterStatus");

        searchInput.addEventListener("input", displayComplaints);
        filterStatus.addEventListener("change", displayComplaints);

        onSnapshot(collection(db, "complaints"), function(snapshot) {
            allComplaints = snapshot.docs.map(d => ({
                firestoreId: d.id,
                ...d.data()
            }));

            allComplaints.sort((a, b) =>
                (b.createdAt?.toMillis?.() || 0) -
                (a.createdAt?.toMillis?.() || 0)
            );

            document.getElementById("totalComplaints").textContent = allComplaints.length;
            document.getElementById("pendingComplaints").textContent =
                allComplaints.filter(c => c.status === "Pending").length;
            document.getElementById("progressComplaints").textContent =
                allComplaints.filter(c => c.status === "In Progress").length;
            document.getElementById("resolvedComplaints").textContent =
                allComplaints.filter(c => c.status === "Resolved").length;

            displayComplaints();
        }, function(error) {
            console.error("Complaint loading error:", error);
            document.getElementById("complaintMessage").textContent =
                "Unable to load complaints: " + error.message;
        });

    } catch (error) {
        console.error("Dashboard error:", error);
        alert("Unable to load dashboard: " + error.message);
    }
});

function displayComplaints() {
    const tbody = document.getElementById("complaintsBody");
    const message = document.getElementById("complaintMessage");
    const search = document.getElementById("searchComplaint").value.toLowerCase().trim();
    const status = document.getElementById("filterStatus").value;

    tbody.replaceChildren();

    const filtered = allComplaints.filter(c => {
        const matchesSearch =
            (c.complaintId || "").toLowerCase().includes(search) ||
            (c.title || "").toLowerCase().includes(search) ||
            (c.studentName || "").toLowerCase().includes(search);

        const matchesStatus = status === "All" || c.status === status;

        return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
        message.textContent = "No matching complaints found.";
        return;
    }

    message.textContent = "Showing " + filtered.length + " complaints";

    filtered.forEach(c => {
        const row = document.createElement("tr");

        [
            c.complaintId || c.firestoreId,
            c.studentName,
            c.title,
            c.category,
            c.location
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value || "-";
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        statusCell.textContent = c.status || "Pending";
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const select = document.createElement("select");

        ["Pending", "In Progress", "Resolved"].forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });

        select.value = c.status || "Pending";

        select.addEventListener("change", async function() {
            const newStatus = select.value;
            select.disabled = true;

            try {
                await updateDoc(doc(db, "complaints", c.firestoreId), {
    status: newStatus
});

await addDoc(collection(db, "notifications"), {
    studentId: c.studentId,
    complaintId: c.complaintId || c.firestoreId,
    complaintDocId: c.firestoreId,
    complaintTitle: c.title,
    message: "Your complaint status has been changed to " + newStatus,
    status: newStatus,
    createdAt: serverTimestamp(),
    read: false
});
            } catch (error) {
                console.error("Status update error:", error);
                alert("Unable to update status: " + error.message);
                select.value = c.status || "Pending";
            }

            select.disabled = false;
        });

       actionCell.appendChild(select);
row.appendChild(actionCell);

const detailsCell = document.createElement("td");
const detailsButton = document.createElement("button");
detailsButton.textContent = "View Details";

detailsButton.addEventListener("click", function() {
    const modal = document.getElementById("detailsModal");
    const content = document.getElementById("detailsContent");

    const details = [
        ["Complaint ID", c.complaintId || c.firestoreId],
        ["Student Name", c.studentName],
        ["Email", c.studentEmail],
        ["Roll Number", c.rollNumber],
        ["Department", c.department],
        ["Title", c.title],
        ["Category", c.category],
        ["Location", c.location],
        ["Description", c.description],
        ["Status", c.status || "Pending"]
    ];

    content.replaceChildren();

    details.forEach(([label, value]) => {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = label + ": ";
        p.appendChild(strong);
        p.appendChild(document.createTextNode(value || "-"));
        content.appendChild(p);
    });

    const date = c.createdAt?.toDate
        ? c.createdAt.toDate().toLocaleString()
        : "Processing";

    const dateElement = document.createElement("p");
    const dateLabel = document.createElement("strong");
    dateLabel.textContent = "Submitted On: ";
    dateElement.appendChild(dateLabel);
    dateElement.appendChild(document.createTextNode(date));
    content.appendChild(dateElement);

    modal.hidden = false;
});

detailsCell.appendChild(detailsButton);
row.appendChild(detailsCell);
tbody.appendChild(row);
    });
}
document.getElementById("closeModal").addEventListener("click", function() {
    document.getElementById("detailsModal").hidden = true;
});