// public/js/trip.js
let currentTripId = null;
let currentExpenses = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  
  // Get tripId from URL
  const urlParams = new URLSearchParams(window.location.search);
  currentTripId = urlParams.get('tripId');
  
  if (!currentTripId) {
    showMessage('No trip specified', 'error');
    setTimeout(() => window.location.href = '/dashboard.html', 2000);
    return;
  }
  
  // Load trip details and expenses
  await loadTripDetails();
  await loadExpenses();
  
  // Setup add expense form
  const addExpenseForm = document.getElementById('addExpenseForm');
  if (addExpenseForm) {
    addExpenseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const category = document.getElementById('expenseCategory').value;
      const amount = parseFloat(document.getElementById('expenseAmount').value);
      const date = document.getElementById('expenseDate').value;
      
      try {
        await apiRequest('/expenses', {
          method: 'POST',
          body: JSON.stringify({ tripId: currentTripId, category, amount, date })
        });
        
        addExpenseForm.reset();
        document.getElementById('expenseDate').valueAsDate = new Date();
        await loadExpenses();
        await loadTripDetails(); // Refresh budget info
        showMessage('Expense added successfully', 'success');
      } catch (error) {
        showMessage(error.message, 'error');
      }
    });
  }
  
  // Setup edit expense modal close
  const closeModal = document.querySelector('.close');
  if (closeModal) {
    closeModal.addEventListener('click', () => {
      document.getElementById('editModal').style.display = 'none';
    });
  }
  
  window.addEventListener('click', (e) => {
    const modal = document.getElementById('editModal');
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });
});

async function loadTripDetails() {
  try {
    const trip = await apiRequest(`/trips/${currentTripId}`);
    
    document.getElementById('tripDestination').textContent = trip.destination;
    document.getElementById('tripBudget').textContent = `$${trip.budget.toFixed(2)}`;
    document.getElementById('tripDays').textContent = trip.days;
    document.getElementById('totalExpenses').textContent = `$${trip.totalExpenses.toFixed(2)}`;
    document.getElementById('remainingBudget').textContent = `$${trip.remainingBudget.toFixed(2)}`;
    
    // Show warning if over 80%
    const budgetWarning = document.getElementById('budgetWarning');
    if (trip.isOverBudgetWarning) {
      budgetWarning.style.display = 'block';
      budgetWarning.innerHTML = '<strong>⚠️ Warning:</strong> You have spent more than 80% of your budget!';
    } else {
      budgetWarning.style.display = 'none';
    }
    
  } catch (error) {
    showMessage('Error loading trip details', 'error');
  }
}

async function loadExpenses() {
  try {
    currentExpenses = await apiRequest(`/expenses/${currentTripId}`);
    displayExpenses(currentExpenses);
    generateInsights(currentExpenses);
  } catch (error) {
    showMessage('Error loading expenses', 'error');
  }
}

function displayExpenses(expenses) {
  const expensesList = document.getElementById('expensesList');
  const noExpensesMsg = document.getElementById('noExpensesMessage');
  
  if (!expensesList) return;
  
  if (expenses.length === 0) {
    expensesList.innerHTML = '';
    if (noExpensesMsg) noExpensesMsg.style.display = 'block';
    return;
  }
  
  if (noExpensesMsg) noExpensesMsg.style.display = 'none';
  
  expensesList.innerHTML = expenses.map(expense => `
    <tr>
      <td>${expense.category}</td>
      <td>$${expense.amount.toFixed(2)}</td>
      <td>${new Date(expense.date).toLocaleDateString()}</td>
      <td class="action-buttons">
        <button class="btn-edit" data-id="${expense._id}" data-category="${expense.category}" data-amount="${expense.amount}" data-date="${expense.date.split('T')[0]}">Edit</button>
        <button class="btn-delete-expense" data-id="${expense._id}">Delete</button>
      </td>
    </tr>
  `).join('');
  
  // Add edit event listeners
  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const category = btn.getAttribute('data-category');
      const amount = btn.getAttribute('data-amount');
      const date = btn.getAttribute('data-date');
      openEditModal(id, category, amount, date);
    });
  });
  
  // Add delete event listeners
  document.querySelectorAll('.btn-delete-expense').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      if (confirm('Delete this expense?')) {
        try {
          await apiRequest(`/expenses/${id}`, { method: 'DELETE' });
          await loadExpenses();
          await loadTripDetails();
          showMessage('Expense deleted', 'success');
        } catch (error) {
          showMessage(error.message, 'error');
        }
      }
    });
  });
}

function openEditModal(id, category, amount, date) {
  document.getElementById('editExpenseId').value = id;
  document.getElementById('editCategory').value = category;
  document.getElementById('editAmount').value = amount;
  document.getElementById('editDate').value = date;
  document.getElementById('editModal').style.display = 'block';
  
  const saveEditBtn = document.getElementById('saveEditBtn');
  saveEditBtn.onclick = async () => {
    const newCategory = document.getElementById('editCategory').value;
    const newAmount = parseFloat(document.getElementById('editAmount').value);
    const newDate = document.getElementById('editDate').value;
    
    try {
      await apiRequest(`/expenses/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ category: newCategory, amount: newAmount, date: newDate })
      });
      
      document.getElementById('editModal').style.display = 'none';
      await loadExpenses();
      await loadTripDetails();
      showMessage('Expense updated', 'success');
    } catch (error) {
      showMessage(error.message, 'error');
    }
  };
}

function generateInsights(expenses) {
  if (!expenses || expenses.length === 0) {
    document.getElementById('insightsContent').innerHTML = '<p>Add expenses to see spending insights.</p>';
    return;
  }
  
  // Calculate spending by category
  const categoryTotals = {};
  expenses.forEach(expense => {
    categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
  });
  
  // Find highest spending category
  let highestCategory = null;
  let highestAmount = 0;
  for (const [category, amount] of Object.entries(categoryTotals)) {
    if (amount > highestAmount) {
      highestAmount = amount;
      highestCategory = category;
    }
  }
  
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  
  // Generate insight message
  let insightHtml = '<div class="insight-card">';
  insightHtml += `<h3>💡 Spending Insights</h3>`;
  
  if (highestCategory) {
    const percentage = ((highestAmount / totalSpent) * 100).toFixed(1);
    insightHtml += `<p><strong>Highest spending category:</strong> ${highestCategory} ($${highestAmount.toFixed(2)} - ${percentage}% of total)</p>`;
    insightHtml += `<p class="insight-message">📌 You are spending too much on <strong>${highestCategory.toLowerCase()}</strong>. Consider budgeting more carefully for this category.</p>`;
  }
  
  insightHtml += '</div>';
  
  document.getElementById('insightsContent').innerHTML = insightHtml;
}

function showMessage(message, type) {
  const messageDiv = document.getElementById('message');
  if (messageDiv) {
    messageDiv.textContent = message;
    messageDiv.className = `alert alert-${type}`;
    messageDiv.style.display = 'block';
    setTimeout(() => {
      messageDiv.style.display = 'none';
    }, 3000);
  }
}