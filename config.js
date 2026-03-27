// Centralized configuration for Shuddhi Platform
const config = {
    // API_BASE_URL: 'https://your-production-app.herokuapp.com' // Example for production
    API_BASE_URL: 'http://localhost:5000'
};

// Make it globally accessible
window.API_BASE_URL = config.API_BASE_URL;
