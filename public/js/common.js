// public/js/common.js
const API_BASE_URL = '/api';

// Helper to get auth token
function getToken() {
  return localStorage.getItem('token');
}

// Helper to save auth token
function setToken(token) {
  localStorage.setItem('token', token);
}

// Helper to remove auth token
function removeToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Helper to get user info
function getUser() {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
}

// Helper to save user info
function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

// Check if user is authenticated
function isAuthenticated() {
  return !!getToken();
}

// Redirect to login if not authenticated
function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

// API request helper with authentication
async function apiRequest(url, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers
  });
  
  if (response.status === 401) {
    removeToken();
    window.location.href = '/login.html';
    throw new Error('Session expired');
  }
  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  
  return data;
}

// Logout function
function logout() {
  removeToken();
  window.location.href = '/login.html';
}