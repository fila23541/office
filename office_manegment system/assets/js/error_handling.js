// error-handler.js
window.onerror = function(msg, url, lineNo, columnNo, error) {
    console.error('Error:', msg, 'URL:', url, 'Line:', lineNo, 'Column:', columnNo, 'Error object:', error);
    return false;
};

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    event.preventDefault();
});

// Check if Auth is loaded
window.addEventListener('load', function() {
    if (!window.Auth) {
        console.error('Auth system failed to load');
        // Try to load it manually
        const script = document.createElement('script');
        script.src = 'auth.js';
        script.onload = function() {
            console.log('Auth system loaded manually');
        };
        document.head.appendChild(script);
    }
});