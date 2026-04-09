document.addEventListener('DOMContentLoaded', () => {
    // Dynamic Header based on Auth
    function checkAuth() {
        try {
            const user = api.getUser();
            const navLinks = document.querySelector('.nav-links');
            if (!user || !navLinks) return;

            // Implementation of Premium Account Dropdown
            let authItem = document.getElementById('auth-nav-item');
            
            // Fallback for older headers
            if (!authItem) {
                const loginLink = Array.from(navLinks.querySelectorAll('a')).find(a => 
                    a.getAttribute('href') === 'login.html' || a.innerText.includes('دخول')
                );
                if (loginLink) authItem = loginLink.parentElement;
            }

            if (authItem) {
                authItem.className = 'account-nav-item';
                
                // Premium Neutral Placeholder for Clients
                const avatarUrl = user.avatar_url && !user.avatar_url.includes('default-') 
                    ? user.avatar_url 
                    : null;

                const avatarDisplay = avatarUrl 
                    ? `<img src="${avatarUrl}" class="nav-avatar" style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover;">` 
                    : `<i class="fas fa-user-circle" style="font-size: 1.5rem; color: var(--gold);"></i>`;

                authItem.innerHTML = `
                    <div class="account-trigger" style="display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 5px 15px; border: 1px solid rgba(212, 175, 55, 0.3); border-radius: 50px; background: rgba(212, 175, 55, 0.05); transition: var(--transition);">
                        ${avatarDisplay}
                        <span class="nav-account-text" style="color: var(--gold); font-size: 0.9rem; font-weight: 600;">حسابي</span>
                        <i class="fas fa-chevron-down" style="font-size: 0.7rem; color: var(--gold); transition: transform 0.3s ease;"></i>
                    </div>
                    <div class="account-dropdown">
                        ${api.isAdmin() ? `
                        <a href="admin.html" class="dropdown-link">
                            <i class="fas fa-user-shield"></i> لوحة الإدارة
                        </a>` : ''}
                        ${api.isDoctor() ? `
                        <a href="doctor-dashboard.html" class="dropdown-link">
                            <i class="fas fa-stethoscope"></i> لوحة الطبيب
                        </a>` : ''}
                        <a href="account.html" class="dropdown-link">
                            <i class="fas fa-user-circle"></i> الملف الشخصي
                        </a>
                        <a href="account.html#bookings" class="dropdown-link">
                            <i class="fas fa-calendar-check"></i> حجوزاتي
                        </a>
                        <a href="#" class="dropdown-link logout" onclick="logout()">
                            <i class="fas fa-sign-out-alt"></i> تسجيل الخروج
                        </a>
                    </div>
                `;

                // Toggle logic
                const trigger = authItem.querySelector('.account-trigger');
                const dropdown = authItem.querySelector('.account-dropdown');
                const chevron = authItem.querySelector('.fa-chevron-down');

                trigger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdown.classList.toggle('show');
                    if (chevron) chevron.style.transform = dropdown.classList.contains('show') ? 'rotate(180deg)' : 'rotate(0)';
                });

                document.addEventListener('click', () => {
                    dropdown.classList.remove('show');
                    if (chevron) chevron.style.transform = 'rotate(0)';
                });
            }
        } catch (e) {
            console.error("Auth check failed:", e);
        }
    }
    
    // Global Logout Function
    window.logout = function() {
        api.clearUser();
        window.location.href = 'login.html';
    };

    checkAuth();

    // Attach listener to all Login links to save return URL
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (link && link.getAttribute('href') && (link.getAttribute('href').includes('login.html') || link.getAttribute('href').includes('register'))) {
            if (typeof api !== 'undefined' && api.saveReturnUrl) {
                api.saveReturnUrl();
            }
        }
    });

// Top-level Global Loader Hider (Safe)
window.addEventListener('load', () => {
    const loader = document.getElementById('premium-loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => loader.style.display = 'none', 800);
        }, 300);
    }
});
// Failsafe: if page takes > 3s, hide loader anyway
setTimeout(() => {
    const loader = document.getElementById('premium-loader');
    if (loader && loader.style.display !== 'none') {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 800);
    }
}, 3000);


    // Load Featured Services from API if needed
    // For now we have static data in index.html, but we can dynamic load them:
    /*
    api.get('/services').then(services => {
        if (services && services.length > 0) {
            const container = document.getElementById('featured-services');
            // clear and render
        }
    });
    */

    // Simple Throttle Function for Performance
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }

    // Header scroll effect with Throttling
    window.addEventListener('scroll', throttle(() => {
        const header = document.querySelector('header');
        if (!header) return;

        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }, 100));

    // Mobile Menu Toggle Logic
    const initMobileMenu = () => {
        const navContainer = document.querySelector('.nav-container');
        const navLinks = document.querySelector('.nav-links');
        
        if (!navContainer || !navLinks) return;

        // 1. Create Toggle Button if not exists (Failsafe)
        let toggleBtn = document.querySelector('.mobile-menu-toggle');
        if (!toggleBtn) {
            toggleBtn = document.createElement('button');
            toggleBtn.className = 'mobile-menu-toggle';
            toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
            navContainer.appendChild(toggleBtn);
        }

        // 2. Toggle Function
        const toggleMenu = (e) => {
            if (e) e.stopPropagation();
            navLinks.classList.toggle('show');
            toggleBtn.innerHTML = navLinks.classList.contains('show') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
            
            // Add/Remove body scroll lock
            document.body.style.overflow = navLinks.classList.contains('show') ? 'hidden' : '';
        };

        toggleBtn.addEventListener('click', toggleMenu);

        // 3. Close on link click
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('show');
                toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
                document.body.style.overflow = '';
            });
        });

        // 4. Close on outside click
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('show') && !navLinks.contains(e.target) && !toggleBtn.contains(e.target)) {
                navLinks.classList.remove('show');
                toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
                document.body.style.overflow = '';
            }
        });
    };

    initMobileMenu();

    // Dynamic Footer Rendering will be called from pages after fetching settings
    window.renderFooter = async function(settings) {
        if (!settings) return;

        // 1. Social Icons
        const socialContainer = document.getElementById('footer-socials');
        if (socialContainer) {
            let socialHtml = '';
            if (settings.facebook && settings.facebook !== '#') socialHtml += `<a href="${settings.facebook}" target="_blank" style="margin-right: -10px; padding: 10px;"><i class="fab fa-facebook-f"></i></a>`;
            if (settings.instagram && settings.instagram !== '#') socialHtml += `<a href="${settings.instagram}" target="_blank" style="margin-right: 15px; padding: 10px;"><i class="fab fa-instagram"></i></a>`;
            if (settings.whatsapp && settings.whatsapp !== '#') socialHtml += `<a href="https://wa.me/${settings.whatsapp.replace(/\D/g,'')}" target="_blank" style="margin-right: 15px; padding: 10px;"><i class="fab fa-whatsapp"></i></a>`;
            if (settings.tiktok && settings.tiktok !== '#') socialHtml += `<a href="${settings.tiktok}" target="_blank" style="margin-right: 15px; padding: 10px;"><i class="fab fa-tiktok"></i></a>`;
            socialContainer.innerHTML = socialHtml;
        }

        // 2. Contact Information
        const contactList = document.getElementById('footer-contact-list');
        if (contactList) {
            let contactHtml = '';
            
            // Try to fetch branches from database
            try {
                const branches = await api.get('/branches');
                if (branches && branches.length > 0) {
                    branches.forEach(branch => {
                        contactHtml += `<li style="margin-bottom: 10px; display: flex; align-items: flex-start; gap: 10px;">
                            <i class="fas fa-map-marker-alt" style="color: var(--gold); margin-top: 5px;"></i> 
                            <div>
                                <strong style="display: block; color: #fff; font-size: 0.85rem;">${branch.name}</strong>
                                <span style="font-size: 0.8rem; color: #ccc;">${branch.address}</span>
                            </div>
                        </li>`;
                    });
                } else if (settings.addresses) {
                    const addrs = settings.addresses.split('\n').filter(a => a.trim());
                    addrs.forEach(addr => {
                        contactHtml += `<li style="margin-bottom: 10px; display: flex; align-items: flex-start; gap: 10px;"><i class="fas fa-map-marker-alt" style="color: var(--gold); margin-top: 5px;"></i> <span>${addr}</span></li>`;
                    });
                }
            } catch (e) {
                console.error("Footer branches fetch failed", e);
            }

            // Phones
            if (settings.phone) {
                const phones = settings.phone.split(',').filter(p => p.trim());
                phones.forEach(p => {
                    contactHtml += `<li style="margin-bottom: 10px; display: flex; align-items: center; gap: 10px;"><i class="fas fa-phone" style="color: var(--gold);"></i> <span dir="ltr">${p.trim()}</span></li>`;
                });
            }

            // Email
            if (settings.email) {
                contactHtml += `<li style="margin-bottom: 10px; display: flex; align-items: center; gap: 10px;"><i class="fas fa-envelope" style="color: var(--gold);"></i> <span>${settings.email}</span></li>`;
            }

            contactList.innerHTML = contactHtml;
        }

        // 3. Legal Links (Paymob Compliance)
        const legalCol = document.getElementById('footer-legal-links');
        if (legalCol) {
            legalCol.innerHTML = `
                <li><a href="terms.html"><i class="fas fa-file-contract"></i> الشروط والأحكام</a></li>
                <li><a href="privacy.html"><i class="fas fa-user-shield"></i> سياسة الخصوصية</a></li>
                <li><a href="refund.html"><i class="fas fa-undo"></i> سياسة الاسترجاع والإلغاء</a></li>
            `;
        }
    }

    // Scroll Reveal functionality
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.section').forEach(section => {
        observer.observe(section);
    });

    // Global Collapsible Footer Logic for Mobile
    document.addEventListener('click', (e) => {
        const header = e.target.closest('footer .footer-col h4');
        if (header && window.innerWidth <= 768) {
            header.parentElement.classList.toggle('active');
        }
    });
});

// Reusable Carousel Scroller
function initCarousel(containerId, indicatorId) {
    const container = document.getElementById(containerId);
    const indicator = document.getElementById(indicatorId);
    if (!container || !indicator) return;

    container.addEventListener('scroll', () => {
        // Handle RTL: scrollLeft might be negative or decreasing
        const scrollLeft = Math.abs(container.scrollLeft);
        const maxScroll = container.scrollWidth - container.clientWidth;
        const scrollPercentage = scrollLeft / maxScroll;
        
        const dots = indicator.querySelectorAll('.scroll-dot');
        const activeIndex = Math.min(Math.round(scrollPercentage * (dots.length - 1)), dots.length - 1);
        
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === activeIndex);
        });
    }, { passive: true });
}

function scrollCarousel(containerId, direction) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    // In RTL, "next" is actually left, which means scrollLeft becomes more negative or increases
    // But since we use CSS scroll-behavior: smooth and button meanings, let's keep it simple:
    const isMobile = window.innerWidth <= 768;
    // On mobile, scroll by exactly one card width + gap to align with snapping
    const scrollAmount = isMobile 
        ? (container.querySelector('.card, .voucher')?.offsetWidth || container.clientWidth) + 15
        : container.clientWidth * 0.8;

    if (direction === 'next') {
        container.scrollLeft -= scrollAmount;
    } else {
        container.scrollLeft += scrollAmount;
    }
}
