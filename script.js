let currentType = 'spend';
let balance = 0;
let transactions = [];

// Load data from localStorage
function loadData() {
    const saved = localStorage.getItem('pocketMoneyData');
    if (saved) {
        const data = JSON.parse(saved);
        balance = data.balance || 0;
        transactions = data.transactions || [];
        updateUI();
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('pocketMoneyData', JSON.stringify({
        balance,
        transactions
    }));
}

// Set transaction type
function setType(type) {
    currentType = type;
    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    const categorySelect = document.getElementById('category');
    if (type === 'spend') {
        categorySelect.classList.add('visible');
    } else {
        categorySelect.classList.remove('visible');
    }
}

// Add transaction
function addTransaction() {
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const note = document.getElementById('note').value;

    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }

    const transaction = {
        id: Date.now(),
        amount: amount,
        category: category,
        type: currentType,
        note: note,
        date: new Date().toISOString()
    };

    transactions.unshift(transaction);
    balance = currentType === 'receive' ? balance + amount : balance - amount;

    document.getElementById('amount').value = '';
    document.getElementById('note').value = '';

    saveData();
    updateUI();
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Update UI
function updateUI() {
    // Update balance
    document.getElementById('balance').textContent = '₹' + balance.toFixed(2);

    // Update category breakdown
    const spending = {};
    let totalSpent = 0;
    
    transactions.filter(t => t.type === 'spend').forEach(t => {
        spending[t.category] = (spending[t.category] || 0) + t.amount;
        totalSpent += t.amount;
    });

    const categoryBreakdown = document.getElementById('categoryBreakdown');
    const spendingCard = document.getElementById('spendingCard');

    if (totalSpent > 0) {
        spendingCard.classList.add('visible');
        categoryBreakdown.innerHTML = Object.entries(spending)
            .sort((a, b) => b[1] - a[1])
            .map(([cat, amt]) => `
                <div class="category-item">
                    <span class="category-name">${cat}</span>
                    <div class="category-right">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(amt / totalSpent) * 100}%"></div>
                        </div>
                        <span class="category-amount">₹${amt.toFixed(2)}</span>
                    </div>
                </div>
            `).join('');
    } else {
        spendingCard.classList.remove('visible');
    }

    // Update transaction list
    const transactionList = document.getElementById('transactionList');
    if (transactions.length === 0) {
        transactionList.innerHTML = '<div class="empty-state">No transactions yet. Start tracking!</div>';
    } else {
        transactionList.innerHTML = transactions.slice(0, 10).map(t => `
            <div class="transaction">
                <div class="transaction-info">
                    <p class="transaction-title">${t.type === 'receive' ? 'Money Received' : t.category}</p>
                    ${t.note ? `<p class="transaction-note">${t.note}</p>` : ''}
                    <p class="transaction-date">${formatDate(t.date)}</p>
                </div>
                <span class="transaction-amount ${t.type === 'receive' ? 'positive' : 'negative'}">
                    ${t.type === 'receive' ? '+' : '-'}₹${t.amount.toFixed(2)}
                </span>
            </div>
        `).join('');
    }
}

// Initialize
loadData();

// Allow Enter key to add transaction
document.getElementById('amount').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') addTransaction();
});
document.getElementById('note').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') addTransaction();
});