// public/js/dashboard.js
document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  
  // Display user name
  const user = getUser();
  if (user) {
    const userNameSpan = document.getElementById('userName');
    if (userNameSpan) userNameSpan.textContent = user.name;
  }
  
  // Load trips
  await loadTrips();
  
  // Setup create trip form
  const createTripForm = document.getElementById('createTripForm');
  if (createTripForm) {
    createTripForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const destination = document.getElementById('destination').value;
      const budget = parseFloat(document.getElementById('budget').value);
      const days = parseInt(document.getElementById('days').value);
      
      try {
        await apiRequest('/trips', {
          method: 'POST',
          body: JSON.stringify({ destination, budget, days })
        });
        
        // Reset form and reload trips
        createTripForm.reset();
        await loadTrips();
        showMessage('Trip created successfully!', 'success');
      } catch (error) {
        showMessage(error.message, 'error');
      }
    });
  }
});

async function loadTrips() {
  try {
    const trips = await apiRequest('/trips');
    const tripsList = document.getElementById('tripsList');
    const noTripsMsg = document.getElementById('noTripsMessage');
    
    if (!tripsList) return;
    
    if (trips.length === 0) {
      tripsList.innerHTML = '';
      if (noTripsMsg) noTripsMsg.style.display = 'block';
      return;
    }
    
    if (noTripsMsg) noTripsMsg.style.display = 'none';
    
    tripsList.innerHTML = trips.map(trip => `
      <tr>
        <td>${escapeHtml(trip.destination)}</td>
        <td>$${trip.budget.toFixed(2)}</td>
        <td>${trip.days}</td>
        <td>$${trip.totalExpenses.toFixed(2)}</td>
        <td>$${trip.remainingBudget.toFixed(2)}</td>
        <td>
          ${trip.isOverBudgetWarning ? '<span class="badge-warning">⚠️ Over 80%</span>' : '<span class="badge-safe">✅ Safe</span>'}
        </td>
        <td class="action-buttons">
          <button class="btn-view" data-id="${trip._id}">View</button>
          <button class="btn-delete" data-id="${trip._id}">Delete</button>
        </td>
      </tr>
    `).join('');
    
    // Add event listeners to view and delete buttons
    document.querySelectorAll('.btn-view').forEach(btn => {
      btn.addEventListener('click', () => {
        const tripId = btn.getAttribute('data-id');
        window.location.href = `/trip.html?tripId=${tripId}`;
      });
    });
    
    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', async () => {
        const tripId = btn.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this trip? All expenses will be deleted.')) {
          try {
            await apiRequest(`/trips/${tripId}`, { method: 'DELETE' });
            await loadTrips();
            showMessage('Trip deleted successfully', 'success');
          } catch (error) {
            showMessage(error.message, 'error');
          }
        }
      });
    });
    
  } catch (error) {
    showMessage(error.message, 'error');
  }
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

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}