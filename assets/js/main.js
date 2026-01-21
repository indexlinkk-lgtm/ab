/**
 * Abdullah CV Website - Main JavaScript
 * Optimized for performance with debouncing, lazy loading, and efficient DOM manipulation
 */

(function() {
    'use strict';

    // ==========================================
    // CONFIGURATION & UTILITIES
    // ==========================================
    
    const CONFIG = {
        navScrollThreshold: 50,
        revealOffset: 100,
        debounceDelay: 15,
        scrollTopThreshold: 300
    };

    /**
     * Debounce function to limit execution rate
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    const debounce = (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    };

    /**
     * Check if element is in viewport
     * @param {HTMLElement} element - Element to check
     * @returns {boolean} True if element is in viewport
     */
    const isInViewport = (element) => {
        const rect = element.getBoundingClientRect();
        return (
            rect.top <= (window.innerHeight || document.documentElement.clientHeight) - CONFIG.revealOffset &&
            rect.bottom >= 0
        );
    };

    /**
     * Smooth scroll to element
     * @param {string} target - Target element selector
     */
    const smoothScrollTo = (target) => {
        const element = document.querySelector(target);
        if (element) {
            const navHeight = document.getElementById('navbar').offsetHeight;
            const targetPosition = element.offsetTop - navHeight;
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    };

    // ==========================================
    // NAVIGATION
    // ==========================================
    
    class Navigation {
        constructor() {
            this.navbar = document.getElementById('navbar');
            this.navToggle = document.getElementById('navToggle');
            this.navMenu = document.getElementById('navMenu');
            this.navLinks = document.querySelectorAll('.nav-link');
            this.activeSection = null;
            
            this.init();
        }

        init() {
            // Sticky navbar on scroll
            window.addEventListener('scroll', debounce(() => {
                this.handleScroll();
            }, CONFIG.debounceDelay));

            // Mobile menu toggle
            if (this.navToggle) {
                this.navToggle.addEventListener('click', () => this.toggleMenu());
            }

            // Nav links click
            this.navLinks.forEach(link => {
                link.addEventListener('click', (e) => this.handleNavClick(e));
            });

            // Update active section on scroll
            window.addEventListener('scroll', debounce(() => {
                this.updateActiveSection();
            }, CONFIG.debounceDelay));
        }

        handleScroll() {
            if (window.scrollY > CONFIG.navScrollThreshold) {
                this.navbar.classList.add('scrolled');
            } else {
                this.navbar.classList.remove('scrolled');
            }
        }

        toggleMenu() {
            this.navMenu.classList.toggle('active');
            this.navToggle.classList.toggle('active');
            document.body.style.overflow = this.navMenu.classList.contains('active') ? 'hidden' : '';
        }

        closeMenu() {
            this.navMenu.classList.remove('active');
            this.navToggle.classList.remove('active');
            document.body.style.overflow = '';
        }

        handleNavClick(e) {
            e.preventDefault();
            const target = e.target.getAttribute('href');
            
            if (target && target.startsWith('#')) {
                smoothScrollTo(target);
                this.closeMenu();
                
                // Update active state
                this.navLinks.forEach(link => link.classList.remove('active'));
                e.target.classList.add('active');
            }
        }

        updateActiveSection() {
            const sections = document.querySelectorAll('section[id]');
            const navHeight = this.navbar.offsetHeight;
            const scrollPosition = window.scrollY + navHeight + 100;

            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');

                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    this.navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${sectionId}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }
    }

    // ==========================================
    // SCROLL ANIMATIONS
    // ==========================================
    
    class ScrollAnimations {
        constructor() {
            this.elements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
            this.init();
        }

        init() {
            // Initial check
            this.revealElements();

            // Check on scroll
            window.addEventListener('scroll', debounce(() => {
                this.revealElements();
            }, CONFIG.debounceDelay));
        }

        revealElements() {
            this.elements.forEach(element => {
                if (isInViewport(element)) {
                    element.classList.add('active');
                }
            });
        }
    }

    // ==========================================
    // BACK TO TOP BUTTON
    // ==========================================
    
    class BackToTop {
        constructor() {
            this.button = document.getElementById('backToTop');
            this.init();
        }

        init() {
            if (!this.button) return;

            // Show/hide button on scroll
            window.addEventListener('scroll', debounce(() => {
                this.toggleVisibility();
            }, CONFIG.debounceDelay));

            // Scroll to top on click
            this.button.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }

        toggleVisibility() {
            if (window.scrollY > CONFIG.scrollTopThreshold) {
                this.button.classList.add('visible');
            } else {
                this.button.classList.remove('visible');
            }
        }
    }

    // ==========================================
    // CONTACT FORM
    // ==========================================
    
    class ContactForm {
        constructor() {
            this.form = document.getElementById('contactForm');
            this.messageDiv = document.getElementById('formMessage');
            this.init();
        }

        init() {
            if (!this.form) return;

            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        async handleSubmit(e) {
            e.preventDefault();

            // Get form data
            const formData = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                subject: document.getElementById('subject').value.trim(),
                message: document.getElementById('message').value.trim()
            };

            // Validate
            if (!this.validateForm(formData)) {
                this.showMessage('Please fill in all fields correctly.', 'error');
                return;
            }

            // In production, send to backend API
            // For demo, show success message
            try {
                // Simulate API call
                await this.sendForm(formData);
                this.showMessage('Thank you for your message! I will get back to you soon.', 'success');
                this.form.reset();
            } catch (error) {
                this.showMessage('Oops! Something went wrong. Please try again.', 'error');
            }
        }

        validateForm(data) {
            // Basic validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            
            return (
                data.name.length >= 2 &&
                emailRegex.test(data.email) &&
                data.subject.length >= 3 &&
                data.message.length >= 10
            );
        }

        async sendForm(data) {
            // In production, replace with actual API endpoint
            // Example: await fetch('/api/contact', { method: 'POST', body: JSON.stringify(data) });
            
            return new Promise((resolve) => {
                setTimeout(() => {
                    console.log('Form data:', data);
                    resolve();
                }, 1000);
            });
        }

        showMessage(text, type) {
            if (!this.messageDiv) return;

            this.messageDiv.textContent = text;
            this.messageDiv.className = `form-message ${type}`;
            this.messageDiv.style.display = 'block';

            // Auto-hide after 5 seconds
            setTimeout(() => {
                this.messageDiv.style.display = 'none';
            }, 5000);
        }
    }

    // ==========================================
    // PERFORMANCE OPTIMIZATIONS
    // ==========================================
    
    class PerformanceOptimizer {
        constructor() {
            this.init();
        }

        init() {
            // Lazy load images
            this.lazyLoadImages();
            
            // Preload critical resources
            this.preloadResources();
        }

        lazyLoadImages() {
            const images = document.querySelectorAll('img[loading="lazy"]');
            
            if ('IntersectionObserver' in window) {
                const imageObserver = new IntersectionObserver((entries, observer) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const img = entry.target;
                            img.src = img.dataset.src || img.src;
                            img.classList.add('loaded');
                            observer.unobserve(img);
                        }
                    });
                });

                images.forEach(img => imageObserver.observe(img));
            }
        }

        preloadResources() {
            // Preload hero image if not already loaded
            const heroImage = document.querySelector('.hero-image');
            if (heroImage && heroImage.getAttribute('loading') !== 'eager') {
                const img = new Image();
                img.src = heroImage.src;
            }
        }
    }

    // ==========================================
    // STATS COUNTER ANIMATION
    // ==========================================
    
    class StatsCounter {
        constructor() {
            this.stats = document.querySelectorAll('.stat-number');
            this.animated = false;
            this.init();
        }

        init() {
            if (this.stats.length === 0) return;

            const statsSection = document.querySelector('.stats-grid');
            if (!statsSection) return;

            window.addEventListener('scroll', debounce(() => {
                if (!this.animated && isInViewport(statsSection)) {
                    this.animateStats();
                    this.animated = true;
                }
            }, CONFIG.debounceDelay));
        }

        animateStats() {
            this.stats.forEach(stat => {
                const target = stat.textContent;
                const number = parseInt(target.replace(/\D/g, ''));
                const suffix = target.replace(/[\d.]/g, '');
                const duration = 2000;
                const increment = number / (duration / 16);
                let current = 0;

                const updateCounter = () => {
                    current += increment;
                    if (current < number) {
                        stat.textContent = Math.floor(current) + suffix;
                        requestAnimationFrame(updateCounter);
                    } else {
                        stat.textContent = target;
                    }
                };

                updateCounter();
            });
        }
    }

    // ==========================================
    // ACCESSIBILITY ENHANCEMENTS
    // ==========================================
    
    class AccessibilityEnhancer {
        constructor() {
            this.init();
        }

        init() {
            // Keyboard navigation for custom elements
            this.enhanceKeyboardNav();
            
            // Skip to content link
            this.addSkipLink();
        }

        enhanceKeyboardNav() {
            // Handle escape key to close mobile menu
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    const navMenu = document.getElementById('navMenu');
                    if (navMenu && navMenu.classList.contains('active')) {
                        const nav = new Navigation();
                        nav.closeMenu();
                    }
                }
            });
        }

        addSkipLink() {
            // Add skip to main content link for screen readers
            const skipLink = document.createElement('a');
            skipLink.href = '#about';
            skipLink.className = 'skip-link';
            skipLink.textContent = 'Skip to main content';
            skipLink.style.cssText = `
                position: absolute;
                top: -40px;
                left: 0;
                background: var(--accent-color);
                color: var(--primary-color);
                padding: 8px;
                text-decoration: none;
                z-index: 10000;
            `;
            
            skipLink.addEventListener('focus', () => {
                skipLink.style.top = '0';
            });
            
            skipLink.addEventListener('blur', () => {
                skipLink.style.top = '-40px';
            });
            
            document.body.insertBefore(skipLink, document.body.firstChild);
        }
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================
    
    const init = () => {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initializeApp);
        } else {
            initializeApp();
        }
    };

    const initializeApp = () => {
        // Initialize all modules
        new Navigation();
        new ScrollAnimations();
        new BackToTop();
        new ContactForm();
        new PerformanceOptimizer();
        new StatsCounter();
        new AccessibilityEnhancer();

        // Log initialization for debugging (remove in production)
        console.log('%c✓ Abdullah CV Website Initialized', 'color: #d4af37; font-weight: bold; font-size: 14px;');
        console.log('%cBuilt with performance and accessibility in mind', 'color: #2c5f8d; font-size: 12px;');
    };

    // Start the application
    init();

    // ==========================================
    // ERROR HANDLING
    // ==========================================
    
    window.addEventListener('error', (e) => {
        console.error('Application error:', e.error);
        // In production, send to error tracking service
    });

    // Prevent memory leaks on page unload
    window.addEventListener('beforeunload', () => {
        // Clean up any intervals or listeners if needed
    });

})();