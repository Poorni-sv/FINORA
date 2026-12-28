// FINORA - Personal Finance Tracker

let transactions = JSON.parse(
    localStorage.getItem("finoraTransactions")
) || [];

let expenseChart;

// Open transaction form
function openForm() {
    alert("Button is working!");
    document.getElementById("transactionForm").style.display = "flex";
}

// Close transaction form
function closeForm() {
    document.getElementById("transactionForm").style.display = "none";
}

// Add new transaction
function addTransaction() {
    const title = document.getElementById("title").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;

    if (title === "" || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid name and amount!");
        return;
    }

    const transaction = {
        id: Date.now(),
        title: title,
        amount: amount,
        type: type,
        category: category,
        date: new Date().toLocaleDateString(),
        dateISO: new Date().toISOString().slice(0, 10)
    };

    transactions.unshift(transaction);

    saveData();
    updateDashboard();

    document.getElementById("title").value = "";
    document.getElementById("amount").value = "";

    closeForm();
}

// Save transactions
function saveData() {
    localStorage.setItem(
        "finoraTransactions",
        JSON.stringify(transactions)
    );
}

// Update dashboard
function updateDashboard() {
    let income = 0;
    let expense = 0;

    transactions.forEach(item => {
        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });

    const balance = income - expense;

    document.getElementById("balance").textContent =
        "₹" + balance.toLocaleString("en-IN");

    document.getElementById("income").textContent =
        "₹" + income.toLocaleString("en-IN");

    document.getElementById("expense").textContent =
        "₹" + expense.toLocaleString("en-IN");

    displayTransactions();
    updateChart();
}
function filterTransactions() {
    const selectedMonth =
        document.getElementById("monthFilter").value;

    const filtered = selectedMonth
        ? transactions.filter(item =>
            item.dateISO &&
            item.dateISO.startsWith(selectedMonth)
          )
        : transactions;

    displayTransactions(filtered);
}
// Display transaction history
function displayTransactions(list = transactions) {
    const container = document.getElementById("transactions");

    if (list.length === 0) {
        container.innerHTML =
            '<p class="empty">No transactions yet.</p>';
        return;
    }

    container.innerHTML = transactions.map(item => `
        <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:10px;
            padding:14px 0;
            border-bottom:1px solid #eee;
        ">
            <div>
                <strong>${escapeHTML(item.title)}</strong>
                <p style="color:#999;font-size:12px;margin-top:5px;">
                    ${escapeHTML(item.category)} • ${escapeHTML(item.date)}
                </p>
            </div>

            <div style="text-align:right;">
                <strong style="color:${item.type === "income" ? "green" : "#e05270"}">
                    ${item.type === "income" ? "+" : "-"}₹${item.amount.toLocaleString("en-IN")}
                </strong>
                <br>
                <button onclick="deleteTransaction(${item.id})"
                    style="border:0;background:none;color:#7654d8;cursor:pointer;margin-top:5px;">
                    Delete
                </button>
            </div>
        </div>
    `).join("");
}

// Prevent HTML injection in transaction text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function editTransaction(id) {
    const item = transactions.find(t => t.id === id);

    if (!item) return;

    const newTitle = prompt("Enter transaction name:", item.title);
    if (newTitle === null) return;

    const newAmount = prompt("Enter amount:", item.amount);
    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (newTitle.trim() === "" || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid details!");
        return;
    }

    item.title = newTitle.trim();
    item.amount = amount;

    saveData();
    updateDashboard();

    alert("Transaction updated successfully!");
}
// Delete transaction
function deleteTransaction(id) {
    if (confirm("Delete this transaction?")) {
        transactions = transactions.filter(
            item => item.id !== id
        );

        saveData();
        updateDashboard();
    }
}

// Expense analytics chart
function updateChart() {
    const categories = {};

    transactions
        .filter(item => item.type === "expense")
        .forEach(item => {
            categories[item.category] =
                (categories[item.category] || 0) + item.amount;
        });

    const labels = Object.keys(categories);
    const values = Object.values(categories);

    const ctx = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    "#7654d8",
                    "#a48af0",
                    "#f4a6c1",
                    "#66b9ad",
                    "#f2c66d"
                ],
                borderWidth: 2,
                borderColor: "#ffffff"
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

// Load saved data when website opens
updateDashboard();