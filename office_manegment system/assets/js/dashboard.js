// Dashboard JavaScript - Office Management System

document.addEventListener('DOMContentLoaded', function() {
    // In dashboard.js, update the WOW.js initialization:
document.addEventListener('DOMContentLoaded', function() {
    // Check if WOW.js is loaded
    if (typeof WOW !== 'undefined') {
        new WOW().init();
    } else {
        console.warn('WOW.js not loaded');
    }
    
    // Rest of your code...
});
    
    // Preloader
    $(window).on('load', function() {
        $('.preloader').fadeOut('slow');
    });
    
    // Mobile sidebar toggle
    const menuToggle = document.createElement('button');
    menuToggle.className = 'menu-toggle';
    menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    
    const logoContainer = document.querySelector('#logo');
    if (logoContainer) {
        logoContainer.parentNode.insertBefore(menuToggle, logoContainer.nextSibling);
    }
    
    menuToggle.addEventListener('click', function() {
        document.querySelector('.sidebar-area').classList.toggle('active');
    });
    
    // Notification dropdown
    const notificationIcon = document.querySelector('.notification-icon');
    if (notificationIcon) {
        const notificationDropdown = document.createElement('div');
        notificationDropdown.className = 'notification-dropdown';
        notificationDropdown.innerHTML = `
            <h4>Notifications (3)</h4>
            <div class="notification-item">
                <i class="fas fa-check-circle text-success"></i>
                <div>
                    <p>System backup completed</p>
                    <small>10 minutes ago</small>
                </div>
            </div>
            <div class="notification-item">
                <i class="fas fa-user-plus text-info"></i>
                <div>
                    <p>New user registered</p>
                    <small>2 hours ago</small>
                </div>
            </div>
            <div class="notification-item">
                <i class="fas fa-exclamation-triangle text-warning"></i>
                <div>
                    <p>Low disk space alert</p>
                    <small>5 hours ago</small>
                </div>
            </div>
            <a href="#" class="view-all">View all notifications</a>
        `;
        
        notificationIcon.addEventListener('click', function(e) {
            e.stopPropagation();
            document.querySelectorAll('.notification-dropdown').forEach(dropdown => {
                if (dropdown !== notificationDropdown) dropdown.remove();
            });
            
            if (notificationDropdown.parentNode) {
                notificationDropdown.remove();
            } else {
                notificationIcon.appendChild(notificationDropdown);
            }
        });
        
        // Close notification dropdown when clicking elsewhere
        document.addEventListener('click', function() {
            if (notificationDropdown.parentNode) {
                notificationDropdown.remove();
            }
        });
    }
    
    // Module card hover effects
    const moduleCards = document.querySelectorAll('.module-card');
    moduleCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Quick stats animation
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Active nav item highlighting
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage || (currentPage === '' && linkHref === 'dashboard.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    // Update time ago for activities
    function updateActivityTimes() {
        const activityTimes = document.querySelectorAll('.activity-time');
        activityTimes.forEach(timeElement => {
            const timeText = timeElement.textContent;
            // This is a placeholder - in a real app you would use actual timestamps
            // and calculate relative time
            if (timeText.includes('minutes')) {
                // Keep as is or update if needed
            }
        });
    }
    
    // Simulate real-time updates
    setInterval(() => {
        // Update any dynamic content here
        updateActivityTimes();
    }, 60000); // Update every minute
    
    // Initialize tooltips
    $('[data-toggle="tooltip"]').tooltip();
    
    // Logout functionality
    const logoutLink = document.querySelector('a[href="index.html"]');
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                // Clear any session data here
                localStorage.removeItem('userSession');
                sessionStorage.clear();
                window.location.href = 'index.html';
            }
        });
    }
    
    // System status indicator
    const statusIndicators = {
        database: document.querySelector('.status-badge.online:nth-of-type(1)'),
        api: document.querySelector('.status-badge.online:nth-of-type(2)'),
        backup: document.querySelector('.status-badge.warning'),
        activity: document.querySelector('.status-badge.online:nth-of-type(3)')
    };
    
    // Simulate status changes (for demo purposes)
    setInterval(() => {
        // Randomly change backup status for demo
        if (Math.random() > 0.7) {
            statusIndicators.backup.textContent = Math.random() > 0.5 ? 'Online' : 'Warning';
            statusIndicators.backup.className = 'status-badge ' + 
                (statusIndicators.backup.textContent === 'Online' ? 'online' : 'warning');
        }
    }, 10000); // Every 10 seconds
});