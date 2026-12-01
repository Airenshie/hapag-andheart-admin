const loginForm = document.getElementById("loginForm");
const loginPage = document.getElementById("loginPage");
const adminPanel = document.getElementById("adminPanel");

const bookingTable = document.getElementById("bookingTable");
const emptyMessage = document.getElementById("emptyMessage");
const searchBooking = document.getElementById("searchBooking");

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "hapag123";

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        loginPage.hidden = true;
        adminPanel.hidden = false;

        loadBookings();
    } else {
        document.getElementById("loginMessage").textContent =
            "Invalid username or password. Please try again.";
    }
});

document.getElementById("logoutBtn").addEventListener("click", function() {
    adminPanel.hidden = true;
    loginPage.hidden = false;
    loginForm.reset();
});

function getBookings() {
    try {
        return JSON.parse(localStorage.getItem("hapagBookings")) || [];
    } catch {
        return [];
    }
}

function saveBookings(bookings) {
    localStorage.setItem("hapagBookings", JSON.stringify(bookings));
}

function updateDashboard(bookings) {
    document.getElementById("totalBookings").textContent =
        bookings.length;

    document.getElementById("pendingBookings").textContent =
        bookings.filter(b => !b.status || b.status === "Pending").length;

    document.getElementById("confirmedBookings").textContent =
        bookings.filter(b => b.status === "Confirmed").length;

    document.getElementById("cancelledBookings").textContent =
        bookings.filter(b => b.status === "Cancelled").length;
}

function displayBookings() {
    const bookings = getBookings();

    updateDashboard(bookings);

    const search = searchBooking.value.toLowerCase();

    const filteredBookings = bookings
        .map((booking, index) => ({ booking, index }))
        .filter(item => {
            const name = (item.booking.name || "").toLowerCase();
            const event = (item.booking.event || "").toLowerCase();

            return name.includes(search) || event.includes(search);
        });

    bookingTable.innerHTML = "";

    emptyMessage.hidden = filteredBookings.length !== 0;

    filteredBookings.forEach(item => {
        const booking = item.booking;
        const index = item.index;

        const row = document.createElement("tr");

        function addCell(value) {
            const cell = document.createElement("td");
            cell.textContent = value || "-";
            row.appendChild(cell);
            return cell;
        }

        addCell(booking.name);
        addCell(booking.event);
        addCell(booking.date);
        addCell(booking.guests);
        addCell(booking.package);

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        ["Pending", "Confirmed", "Cancelled"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            statusSelect.appendChild(option);
        });

        statusSelect.value = booking.status || "Pending";

        statusSelect.addEventListener("change", function() {
            const updatedBookings = getBookings();

            updatedBookings[index].status = statusSelect.value;

            saveBookings(updatedBookings);
            displayBookings();
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            if (confirm("Are you sure you want to delete this booking?")) {
                const updatedBookings = getBookings();

                updatedBookings.splice(index, 1);

                saveBookings(updatedBookings);
                displayBookings();
            }
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        bookingTable.appendChild(row);
    });
}

function loadBookings() {
    displayBookings();
}

searchBooking.addEventListener("input", displayBookings);

document.getElementById("refreshBtn").addEventListener("click", function() {
    displayBookings();
});

window.addEventListener("storage", function(event) {
    if (event.key === "hapagBookings" && !adminPanel.hidden) {
        displayBookings();
    }
});
