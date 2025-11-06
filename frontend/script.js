const API_URL = 'http://localhost:5000/api';

let currentUser = null;
let selectedSpot = null;

// ============= Authentication Functions =============

// Check if user is logged in
function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        updateNavbar();
    }
}

// Update navbar based on auth status
function updateNavbar() {
    const authLinks = document.getElementById('authLinks');
    const userInfo = document.getElementById('userInfo');
    
    if (currentUser && authLinks && userInfo) {
        authLinks.style.display = 'none';
        userInfo.style.display = 'flex';
        userInfo.querySelector('.user-name').textContent = `Hi, ${currentUser.name}`;
    } else if (authLinks && userInfo) {
        authLinks.style.display = 'flex';
        userInfo.style.display = 'none';
    }
}

// Handle Login
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_URL}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Save user to localStorage
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            
            showMessage('loginMessage', 'Login successful! Redirecting...', 'success');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            showMessage('loginMessage', data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showMessage('loginMessage', 'Error connecting to server', 'error');
    }
}

// Handle Register
async function handleRegister(event) {
    event.preventDefault();
    
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    // Check if passwords match
    if (password !== confirmPassword) {
        showMessage('registerMessage', 'Passwords do not match', 'error');
        return;
    }
    
    const userData = {
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        phone: document.getElementById('registerPhone').value,
        vehicleNumber: document.getElementById('registerVehicle').value,
        password: password
    };
    
    try {
        const response = await fetch(`${API_URL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('registerMessage', 'Registration successful! Redirecting to login...', 'success');
            
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            showMessage('registerMessage', data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        showMessage('registerMessage', 'Error connecting to server', 'error');
    }
}

// Handle Logout
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        currentUser = null;
        window.location.href = 'index.html';
    }
}

// ============= Booking Page Functions =============

// Initialize booking page
function initBookingPage() {
    checkAuth();
    
    const loginRequired = document.getElementById('loginRequired');
    const bookingContent = document.getElementById('bookingContent');
    
    if (!currentUser) {
        if (loginRequired) loginRequired.style.display = 'block';
        if (bookingContent) bookingContent.style.display = 'none';
    } else {
        if (loginRequired) loginRequired.style.display = 'none';
        if (bookingContent) bookingContent.style.display = 'block';
        loadSpotsForBooking();
    }
}

// Load available spots on home page
async function loadAvailableSpots() {
    try {
        const response = await fetch(`${API_URL}/parking/available`);
        const spots = await response.json();
        
        const spotsList = document.getElementById('spotsList');
        
        if (!spotsList) return;
        
        if (spots.length === 0) {
            spotsList.innerHTML = '<p class="info-text">No parking spots available at the moment.</p>';
            return;
        }
        
        spotsList.innerHTML = spots.map(spot => `
            <div class="spot-card">
                <h3>Spot ${spot.spotNumber}</h3>
                <div class="spot-info">
                    <p><strong>Floor:</strong> ${spot.floor}</p>
                    <p><strong>Type:</strong> ${spot.type}</p>
                    <p><strong>Location:</strong> ${spot.location}</p>
                    <p><strong>Price:</strong> ₹${spot.pricePerHour}/hour</p>
                </div>
                <span class="spot-badge badge-available">${spot.status}</span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading spots:', error);
        const spotsList = document.getElementById('spotsList');
        if (spotsList) {
            spotsList.innerHTML = '<p class="info-text">Error loading parking spots. Please make sure the backend is running.</p>';
        }
    }
}

// Load spots for booking
async function loadSpotsForBooking() {
    try {
        const response = await fetch(`${API_URL}/parking/available`);
        const spots = await response.json();
        
        const spotsContainer = document.getElementById('availableSpots');
        
        if (!spotsContainer) return;
        
        if (spots.length === 0) {
            spotsContainer.innerHTML = '<p class="info-text">No available spots at the moment.</p>';
            return;
        }
        
        spotsContainer.innerHTML = spots.map(spot => `
            <div class="spot-card" onclick="selectSpot('${spot._id}', '${spot.spotNumber}', ${spot.floor}, '${spot.type}', ${spot.pricePerHour}, '${spot.location}')">
                <h3>Spot ${spot.spotNumber}</h3>
                <div class="spot-info">
                    <p><strong>Floor:</strong> ${spot.floor}</p>
                    <p><strong>Type:</strong> ${spot.type}</p>
                    <p><strong>Location:</strong> ${spot.location}</p>
                    <p><strong>Price:</strong> ₹${spot.pricePerHour}/hour</p>
                </div>
                <span class="spot-badge badge-available">Available</span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading spots:', error);
    }
}

// Select parking spot
function selectSpot(id, number, floor, type, price, location) {
    selectedSpot = { id, number, floor, type, price, location };
    
    // Highlight selected spot
    document.querySelectorAll('.spot-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.target.closest('.spot-card').classList.add('selected');
    
    // Show booking details
    document.getElementById('bookingDetails').style.display = 'block';
    document.getElementById('selectedSpotInfo').innerHTML = `
        <div class="spot-card selected">
            <h3>Selected: Spot ${number}</h3>
            <div class="spot-info">
                <p><strong>Floor:</strong> ${floor}</p>
                <p><strong>Type:</strong> ${type}</p>
                <p><strong>Location:</strong> ${location}</p>
                <p><strong>Price:</strong> ₹${price}/hour</p>
            </div>
        </div>
    `;
    
    // Set minimum start time to now
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    document.getElementById('startTime').min = now.toISOString().slice(0, 16);
    
    // Calculate price on time change
    document.getElementById('endTime').addEventListener('change', calculatePrice);
}

// Calculate estimated price
function calculatePrice() {
    const startTime = new Date(document.getElementById('startTime').value);
    const endTime = new Date(document.getElementById('endTime').value);
    
    if (startTime && endTime && endTime > startTime) {
        const hours = Math.ceil((endTime - startTime) / (1000 * 60 * 60));
        const totalPrice = hours * selectedSpot.price;
        
        document.getElementById('priceEstimate').innerHTML = `
            <p>Duration: ${hours} hour(s)</p>
            <p>Total Price: ₹${totalPrice}</p>
        `;
    }
}

// Confirm booking
async function confirmBooking() {
    if (!currentUser || !selectedSpot) {
        showMessage('bookingMessage', 'Please complete all steps', 'error');
        return;
    }
    
    const bookingData = {
        user: currentUser._id,
        parkingSpot: selectedSpot.id,
        startTime: document.getElementById('startTime').value,
        endTime: document.getElementById('endTime').value,
        vehicleNumber: currentUser.vehicleNumber
    };
    
    try {
        const response = await fetch(`${API_URL}/reservations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('bookingMessage', 
                `Booking confirmed! Reservation ID: ${data._id}`, 
                'success'
            );
            
            setTimeout(() => {
                window.location.href = 'my-reservations.html';
            }, 2000);
        } else {
            showMessage('bookingMessage', data.message || 'Booking failed', 'error');
        }
    } catch (error) {
        showMessage('bookingMessage', 'Error connecting to server', 'error');
    }
}

// ============= Reservations Functions =============

// Search reservations (now uses logged-in user)
async function searchReservations() {
    checkAuth();
    
    if (!currentUser) {
        document.getElementById('reservationsList').innerHTML = 
            '<p class="info-text">Please <a href="login.html">login</a> to view your reservations.</p>';
        return;
    }
    
    try {
        // Get user's reservations
        const reservationsResponse = await fetch(`${API_URL}/reservations/user/${currentUser._id}`);
        const reservations = await reservationsResponse.json();
        
        displayReservations(reservations);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('reservationsList').innerHTML = 
            '<p class="info-text">Error loading reservations. Please make sure backend is running.</p>';
    }
}

// Display reservations
function displayReservations(reservations) {
    const container = document.getElementById('reservationsList');
    
    if (!container) return;
    
    if (reservations.length === 0) {
        container.innerHTML = '<p class="info-text">No reservations found.</p>';
        return;
    }
    
    container.innerHTML = reservations.map(res => `
        <div class="reservation-card">
            <h3>Reservation #${res._id.slice(-6)}</h3>
            <div class="reservation-info">
                <p><strong>Spot:</strong> ${res.parkingSpot.spotNumber}</p>
                <p><strong>Floor:</strong> ${res.parkingSpot.floor}</p>
                <p><strong>Vehicle:</strong> ${res.vehicleNumber}</p>
                <p><strong>Start:</strong> ${new Date(res.startTime).toLocaleString()}</p>
                <p><strong>End:</strong> ${new Date(res.endTime).toLocaleString()}</p>
                <p><strong>Total Price:</strong> ₹${res.totalPrice}</p>
            </div>
            <span class="status-badge status-${res.status}">${res.status}</span>
            ${res.status !== 'cancelled' && res.status !== 'completed' ? 
                `<button class="btn btn-danger" onclick="cancelReservation('${res._id}')">Cancel Reservation</button>` 
                : ''}
        </div>
    `).join('');
}

// Cancel reservation
async function cancelReservation(id) {
    if (!confirm('Are you sure you want to cancel this reservation?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/reservations/${id}/cancel`, {
            method: 'PATCH'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Reservation cancelled successfully');
            searchReservations(); // Reload reservations
        } else {
            alert(data.message || 'Failed to cancel reservation');
        }
    } catch (error) {
        alert('Error connecting to server');
    }
}

// Show message helper
function showMessage(elementId, message, type) {
    const messageEl = document.getElementById(elementId);
    if (messageEl) {
        messageEl.textContent = message;
        messageEl.className = `message ${type}`;
        messageEl.style.display = 'block';
    }
}