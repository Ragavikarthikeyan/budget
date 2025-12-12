// ---------- LocalStorage ----------
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// ---------- DOM Elements ----------
const trackerForm = document.querySelector("#tracker-form");
const typeSelect = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const amountInput = document.querySelector("#amount");
const transactionTable = document.querySelector("#transaction-table tbody");
const dailyBtn = document.querySelector("#daily-view");
const monthlyBtn = document.querySelector("#monthly-view");
const chartCanvas = document.querySelector("#expenseChart");

let currentView = "daily";

// ---------- Functions ----------
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function renderTransactions() {
    if(!transactionTable) return;
    transactionTable.innerHTML = "";
    const today = new Date();
    let filtered = transactions;

    if(currentView === "daily") {
        filtered = transactions.filter(t=>{
            const tDate = new Date(t.date);
            return tDate.toDateString() === today.toDateString();
        });
    } else if(currentView === "monthly") {
        filtered = transactions.filter(t=>{
            const tDate = new Date(t.date);
            return tDate.getMonth() === today.getMonth() && tDate.getFullYear() === today.getFullYear();
        });
    }

    filtered.forEach((t,index)=>{
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${t.date.split("T")[0]}</td>
            <td>${t.type}</td>
            <td>${t.category}</td>
            <td>${t.amount.toFixed(2)}</td>
            <td><button class="btn delete-btn" data-index="${index}">Delete</button></td>
        `;
        transactionTable.appendChild(tr);
    });

    document.querySelectorAll(".delete-btn").forEach(btn=>{
        btn.onclick = ()=>{
            transactions.splice(btn.dataset.index,1);
            saveTransactions();
            renderTransactions();
            renderChart();
        }
    });
}

function addTransaction(type,category,amount){
    transactions.push({
        type,
        category,
        amount: parseFloat(amount),
        date: new Date().toISOString()
    });
    saveTransactions();
    renderTransactions();
    renderChart();
}

function renderChart(){
    if(!chartCanvas) return;
    const ctx = chartCanvas.getContext("2d");

    // Prepare data
    let expenseData = {};
    transactions.filter(t=>t.type==="Expense").forEach(t=>{
        expenseData[t.category] = (expenseData[t.category] || 0) + t.amount;
    });

    const labels = Object.keys(expenseData);
    const data = Object.values(expenseData);

    if(window.expenseChartInstance) window.expenseChartInstance.destroy();

    window.expenseChartInstance = new Chart(ctx,{
        type: 'pie',
        data: {
            labels,
            datasets: [{
                label: 'Expenses',
                data,
                backgroundColor: [
                    '#ff6384','#36a2eb','#ffce56','#4bc0c0','#9966ff','#ff9f40'
                ]
            }]
        },
        options: { responsive:true }
    });
}

// ---------- Event Listeners ----------
if(trackerForm){
    trackerForm.onsubmit = (e)=>{
        e.preventDefault();
        addTransaction(typeSelect.value, categoryInput.value, amountInput.value);
        trackerForm.reset();
    }
}

if(dailyBtn) dailyBtn.onclick = ()=>{
    currentView="daily";
    renderTransactions();
    renderChart();
}
if(monthlyBtn) monthlyBtn.onclick = ()=>{
    currentView="monthly";
    renderTransactions();
    renderChart();
}

// ---------- Initial Render ----------
renderTransactions();
renderChart();
