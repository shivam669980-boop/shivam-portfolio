// --- Loader & Intro Animation ---
document.addEventListener("DOMContentLoaded", () => {
    const loader = document.querySelector('.loader-wrapper');
    const progressBar = document.querySelector('.loader-progress-bar');
    const logoContainer = document.querySelector('.loader-logo-container');
    const body = document.body;

    // 1. Smooth 3D Mouse Tilt Interaction
    if (logoContainer) {
        const handleMove = (x, y) => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            
            // Normalize cursor position from -1 to 1
            const normX = (x - width / 2) / (width / 2);
            const normY = (y - height / 2) / (height / 2);
            
            // Subtle premium tilt angles (max 12 degrees)
            const rotateX = -normY * 12;
            const rotateY = normX * 12;
            
            // Push it slightly back and apply 3D rotations
            logoContainer.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.04, 1.04, 1.04)`;
        };

        document.addEventListener('mousemove', (e) => {
            // Only calculate if loader is active and visible
            if (!loader.classList.contains('fade-out')) {
                handleMove(e.clientX, e.clientY);
            }
        });

        // Touch support for mobile devices
        document.addEventListener('touchmove', (e) => {
            if (!loader.classList.contains('fade-out') && e.touches.length > 0) {
                handleMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        // Reset to original state when mouse leaves window
        document.addEventListener('mouseleave', () => {
            logoContainer.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    }

    // 2. Realistic Simulated Loading Progress
    let progress = 0;
    const progressInterval = setInterval(() => {
        // Increment by random values to feel like real data is fetching
        const increment = Math.floor(Math.random() * 12) + 5; 
        progress = Math.min(progress + increment, 100);

        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }

        // Once progress hits 100%, trigger the outro sequence
        if (progress >= 100) {
            clearInterval(progressInterval);
            
            setTimeout(() => {
                // Reset tilt smoothly before fade
                if (logoContainer) {
                    logoContainer.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
                }
                
                // Add fade out state to trigger CSS transition
                loader.classList.add('fade-out');

                setTimeout(() => {
                    loader.style.display = 'none';
                    body.classList.remove('loading');
                    triggerScrollReveals(); // Trigger initial reveals
                }, 1000); // Match style.css loader transition duration
            }, 300);
        }
    }, 100);
});

// --- Sticky Navigation ---
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// --- Mobile Menu Toggle ---
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const icon = menuToggle.querySelector('i');
    if (navLinks.classList.contains('active')) {
        icon.classList.remove('bx-menu');
        icon.classList.add('bx-x');
    } else {
        icon.classList.remove('bx-x');
        icon.classList.add('bx-menu');
    }
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-link, .btn-nav').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const icon = menuToggle.querySelector('i');
        icon.classList.remove('bx-x');
        icon.classList.add('bx-menu');
    });
});

// --- Smooth Scrolling for Anchor Links ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            // Delay scroll on mobile if it's a nav link so menu transition finishes smoothly
            const isNavMenuLink = this.closest('.nav-links');
            const isMobile = window.innerWidth <= 768;
            const delay = (isMobile && isNavMenuLink) ? 400 : 0;

            setTimeout(() => {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }, delay);
        }
    });
});

// --- Scroll Reveal Animations ---
function triggerScrollReveals() {
    const reveals = document.querySelectorAll('.reveal');

    reveals.forEach(reveal => {
        const windowHeight = window.innerHeight;
        const elementTop = reveal.getBoundingClientRect().top;
        const elementVisible = 100;

        if (elementTop < windowHeight - elementVisible) {
            reveal.classList.add('active');
        }
    });
}

window.addEventListener('scroll', triggerScrollReveals);

// --- Portfolio Filtering ---
const filterBtns = document.querySelectorAll('.filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        portfolioItems.forEach(item => {
            if (filterValue === 'all' || item.classList.contains(filterValue)) {
                item.style.display = 'flex';
                // Small delay to allow display:flex to apply before animating opacity
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }, 50);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 300);
            }
        });
    });
});

// --- Form Submission with Formspree & Success Modal ---
const contactForm = document.querySelector('.contact-form');
const successModal = document.getElementById('successModal');
const successCloseBtn = document.getElementById('successCloseBtn');
const successModalBackdrop = document.querySelector('.success-modal-backdrop');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('button');
        const originalText = btn.innerHTML;

        btn.innerHTML = 'Sending... <i class="bx bx-loader-alt bx-spin"></i>';
        btn.disabled = true;

        try {
            const response = await fetch(contactForm.action || 'https://formspree.io/f/mwvygpkr', {
                method: 'POST',
                body: new FormData(contactForm),
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                btn.innerHTML = 'Message Sent! <i class="bx bx-check"></i>';
                btn.style.background = '#10b981'; // Premium Green matching status badge
                btn.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.4)';
                contactForm.reset();

                // Open success modal instantly
                if (successModal) {
                    successModal.classList.add('active');
                    document.body.style.overflow = 'hidden'; // Disable scroll
                }
                
                // Reset button state
                btn.innerHTML = originalText;
                btn.style.background = '';
                btn.style.boxShadow = '';
                btn.disabled = false;

            } else {
                const data = await response.json();
                throw new Error(data.errors ? data.errors.map(err => err.message).join(', ') : 'Submission failed');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            btn.innerHTML = 'Error! Try Again <i class="bx bx-error-circle"></i>';
            btn.style.background = '#ef4444'; // Red
            btn.style.boxShadow = '0 0 20px rgba(239, 68, 68, 0.4)';
            btn.disabled = false;

            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '';
                btn.style.boxShadow = '';
            }, 3000);
        }
    });
}

// Success Modal Closing Logic
const closeSuccessModal = () => {
    if (successModal) {
        successModal.classList.remove('active');
        document.body.style.overflow = ''; // Enable scroll
    }
};

if (successCloseBtn) successCloseBtn.addEventListener('click', closeSuccessModal);
if (successModalBackdrop) successModalBackdrop.addEventListener('click', closeSuccessModal);

// --- Scroll Progress Bar ---
window.addEventListener('scroll', () => {
    const scrollBar = document.getElementById('scrollBar');
    if (scrollBar) {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (scrollTop / scrollHeight) * 100;
        scrollBar.style.width = scrolled + '%';
    }
});

// --- Mouse Parallax for Hero Visual ---
const heroSection = document.querySelector('.hero');
if (heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
        const { clientX, clientY } = e;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const moveX = (clientX - centerX) / 40;
        const moveY = (clientY - centerY) / 40;

        // Parallax for floating cards
        const cards = document.querySelectorAll('.glass-card');
        cards.forEach((card, index) => {
            const depth = (index + 1) * 0.4;
            card.style.transform = `translate3d(${moveX * depth}px, ${moveY * depth}px, 50px)`;
        });

        // Parallax for the profile container (slight tilt)
        const profileContainer = document.querySelector('.profile-container');
        if (profileContainer) {
            profileContainer.style.transform = `rotateX(${-moveY * 0.15}deg) rotateY(${moveX * 0.15}deg)`;

        }

        // Parallax for background orbs/grid
        const bgGrid = document.querySelector('.hero-bg-grid');
        if (bgGrid) {
            bgGrid.style.transform = `translate3d(${moveX * 0.2}px, ${moveY * 0.2}px, 0)`;
        }
    });
}

// --- Mobile Carousel Navigation ---
document.addEventListener('DOMContentLoaded', () => {
    // About Carousel
    const aboutNext = document.querySelector('.about-next');
    const aboutTrack = document.querySelector('.about-carousel-track');
    const aboutContainer = document.querySelector('.about-carousel-container');
    let aboutIndex = 0;
    let aboutInterval;
    let isManualAbout = false;
    let aboutExited = false;

    const nextAboutSlide = () => {
        aboutIndex = (aboutIndex + 1) % 3; // 3 items
        aboutTrack.style.transform = `translateX(-${aboutIndex * 100}%)`;
    };

    const startAboutAutoSlide = () => {
        clearInterval(aboutInterval);
        aboutInterval = setInterval(nextAboutSlide, 3500);
    };

    if (aboutNext && aboutTrack && aboutContainer) {
        // Start autoplay on load
        startAboutAutoSlide();

        aboutNext.addEventListener('click', () => {
            isManualAbout = true;
            clearInterval(aboutInterval); // Close autoplay option when user clicks > button
            nextAboutSlide(); // Advance immediately
        });

        // IntersectionObserver to re-enable autoplay once the slide has gone out of view and scrolled back to
        const aboutObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    if (isManualAbout) {
                        aboutExited = true; // Mark as gone up/down (exited viewport)
                    }
                } else {
                    if (isManualAbout && aboutExited) {
                        isManualAbout = false;
                        aboutExited = false;
                        startAboutAutoSlide(); // Refresh autoplay once scrolled back in
                    }
                }
            });
        }, { threshold: 0.05 });
        aboutObserver.observe(aboutContainer);
    }

    // Feedback Carousel
    const feedbackNext = document.querySelector('.feedback-next');
    const feedbackTrack = document.querySelector('.feedback-carousel-wrapper .carousel-track');
    const feedbackContainer = document.querySelector('.feedback-carousel-wrapper');
    let feedbackInterval;
    let isManualFeedback = false;
    let feedbackExited = false;

    const scrollFeedback = () => {
        const card = feedbackTrack.querySelector('.testimonial-card');
        if (!card) return;
        
        const style = window.getComputedStyle(feedbackTrack);
        const gap = parseInt(style.gap) || 30;
        const cardWidth = card.offsetWidth + gap;
        const maxScroll = feedbackTrack.scrollWidth - feedbackTrack.offsetWidth;
        
        if (feedbackTrack.scrollLeft >= maxScroll - 10) {
            feedbackTrack.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            feedbackTrack.scrollBy({ left: cardWidth, behavior: 'smooth' });
        }
    };

    const startFeedbackAutoSlide = () => {
        clearInterval(feedbackInterval);
        feedbackInterval = setInterval(scrollFeedback, 5000);
    };

    if (feedbackNext && feedbackTrack && feedbackContainer) {
        // Start autoplay on load
        startFeedbackAutoSlide();

        feedbackNext.addEventListener('click', () => {
            isManualFeedback = true;
            clearInterval(feedbackInterval); // Close autoplay option when user clicks > button
            scrollFeedback(); // Advance immediately
        });

        feedbackTrack.addEventListener('mouseenter', () => {
            if (!isManualFeedback) clearInterval(feedbackInterval);
        });
        feedbackTrack.addEventListener('mouseleave', () => {
            if (!isManualFeedback) startFeedbackAutoSlide();
        });

        // IntersectionObserver to re-enable autoplay once the slide has gone out of view and scrolled back to
        const feedbackObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    if (isManualFeedback) {
                        feedbackExited = true; // Mark as gone up/down (exited viewport)
                    }
                } else {
                    if (isManualFeedback && feedbackExited) {
                        isManualFeedback = false;
                        feedbackExited = false;
                        startFeedbackAutoSlide(); // Refresh autoplay once scrolled back in
                    }
                }
            });
        }, { threshold: 0.05 });
        feedbackObserver.observe(feedbackContainer);
    }

    // Expertise Carousel
    const expertiseNext = document.querySelector('.expertise-next');
    const expertiseTrack = document.querySelector('.expertise-carousel-wrapper .carousel-track');
    const expertiseContainer = document.querySelector('.expertise-carousel-wrapper');
    let expertiseInterval;
    let isManualExpertise = false;
    let expertiseExited = false;

    const scrollExpertise = () => {
        const card = expertiseTrack.querySelector('.service-card');
        if (!card) return;
        const style = window.getComputedStyle(expertiseTrack);
        const gap = parseInt(style.gap) || 20;
        const cardWidth = card.offsetWidth + gap;
        const maxScroll = expertiseTrack.scrollWidth - expertiseTrack.offsetWidth;
        
        if (expertiseTrack.scrollLeft >= maxScroll - 10) {
            expertiseTrack.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            expertiseTrack.scrollBy({ left: cardWidth, behavior: 'smooth' });
        }
    };

    const startExpertiseAutoSlide = () => {
        clearInterval(expertiseInterval);
        expertiseInterval = setInterval(scrollExpertise, 4000);
    };

    if (expertiseNext && expertiseTrack && expertiseContainer) {
        // Start autoplay on load
        startExpertiseAutoSlide();

        expertiseNext.addEventListener('click', () => {
            isManualExpertise = true;
            clearInterval(expertiseInterval); // Close autoplay option when user clicks > button
            scrollExpertise(); // Advance immediately
        });

        expertiseTrack.addEventListener('mouseenter', () => {
            if (!isManualExpertise) clearInterval(expertiseInterval);
        });
        expertiseTrack.addEventListener('mouseleave', () => {
            if (!isManualExpertise) startExpertiseAutoSlide();
        });

        // IntersectionObserver to re-enable autoplay once the slide has gone out of view and scrolled back to
        const expertiseObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    if (isManualExpertise) {
                        expertiseExited = true; // Mark as gone up/down (exited viewport)
                    }
                } else {
                    if (isManualExpertise && expertiseExited) {
                        isManualExpertise = false;
                        expertiseExited = false;
                        startExpertiseAutoSlide(); // Refresh autoplay once scrolled back in
                    }
                }
            });
        }, { threshold: 0.05 });
        expertiseObserver.observe(expertiseContainer);
    }
    // Work Section Interaction (Spotlight + Expansion)
    const viewMoreWeb = document.getElementById('viewMoreWeb');
    const viewMoreGraphics = document.getElementById('viewMoreGraphics');
    const expandedWeb = document.getElementById('expandedWeb');
    const expandedGraphics = document.getElementById('expandedGraphics');
    const workCards = document.querySelectorAll('.work-category-card');

    workCards.forEach(card => {
        // Click Logic
        card.addEventListener('click', (e) => {
            if (card.classList.contains('graphics')) {
                if (e.target !== viewMoreGraphics && !viewMoreGraphics.contains(e.target)) {
                    toggleSection(expandedGraphics, viewMoreGraphics, 'Collections');
                }
            } else if (card.classList.contains('web')) {
                if (e.target !== viewMoreWeb && !viewMoreWeb.contains(e.target)) {
                    toggleSection(expandedWeb, viewMoreWeb, 'Projects');
                }
            }
        });
    });

    if (viewMoreWeb) {
        viewMoreWeb.addEventListener('click', () => {
            toggleSection(expandedWeb, viewMoreWeb, 'Projects');
        });
    }

    if (viewMoreGraphics) {
        viewMoreGraphics.addEventListener('click', () => {
            toggleSection(expandedGraphics, viewMoreGraphics, 'Collections');
        });
    }

    function toggleSection(container, button, type) {
        // Close other section if open
        if (container === expandedWeb && expandedGraphics.classList.contains('active')) {
            expandedGraphics.classList.remove('active');
            viewMoreGraphics.innerHTML = `View Collections <i class='bx bx-plus'></i>`;
        } else if (container === expandedGraphics && expandedWeb.classList.contains('active')) {
            expandedWeb.classList.remove('active');
            viewMoreWeb.innerHTML = `View Projects <i class='bx bx-plus'></i>`;
        }

        container.classList.toggle('active');
        const isExpanded = container.classList.contains('active');
        
        if (isExpanded) {
            button.innerHTML = `Collapse <i class="bx bx-minus"></i>`;
            setTimeout(() => {
                container.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 300);
        } else {
            button.innerHTML = `View ${type} <i class='bx bx-plus'></i>`;
        }
    }

    // Expanded Portfolios Swiper Navigation Chevrons & Dots (Mobile only)
    const setupExpandedSwiper = (prevBtnSelector, nextBtnSelector, containerSelector, dotsSelector) => {
        const prevBtn = document.querySelector(prevBtnSelector);
        const nextBtn = document.querySelector(nextBtnSelector);
        const container = document.querySelector(containerSelector);
        const dotsContainer = document.querySelector(dotsSelector);
        
        if (!container) return;
        
        const items = container.querySelectorAll('.web-project-card, .thumbnail-col');
        if (items.length === 0) return;

        let currentIndex = 0;
        let autoplayInterval = null;
        let isUserInteracted = false;

        // Permanently stop autoplay upon user interaction (click, scroll, touch)
        const stopAutoplay = () => {
            isUserInteracted = true;
            if (autoplayInterval) {
                clearInterval(autoplayInterval);
                autoplayInterval = null;
            }
        };

        const scrollToCard = (index) => {
            const targetItem = items[index];
            if (targetItem) {
                const targetScrollLeft = targetItem.offsetLeft - (container.clientWidth / 2) + (targetItem.clientWidth / 2);
                container.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
                currentIndex = index;
            }
        };

        // 1. Navigation Button Click Scroll Bindings
        if (prevBtn && nextBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                stopAutoplay();
                let nextIdx = currentIndex - 1;
                if (nextIdx < 0) nextIdx = items.length - 1;
                scrollToCard(nextIdx);
            });
            
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                stopAutoplay();
                let nextIdx = currentIndex + 1;
                if (nextIdx >= items.length) nextIdx = 0;
                scrollToCard(nextIdx);
            });
        }

        // 2. Real-Time Active Dot & Card Highlights Update on Swipe
        const dots = dotsContainer ? dotsContainer.querySelectorAll('.expanded-dot') : [];
        
        const updateActiveState = () => {
            const containerCenter = container.scrollLeft + (container.clientWidth / 2);
            let closestIndex = 0;
            let closestDistance = Infinity;

            items.forEach((item, index) => {
                const itemCenter = item.offsetLeft + (item.clientWidth / 2);
                const distance = Math.abs(containerCenter - itemCenter);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            currentIndex = closestIndex;

            // Highlight active centered card
            items.forEach((item, index) => {
                if (index === closestIndex) {
                    item.classList.add('active-slide');
                } else {
                    item.classList.remove('active-slide');
                }
            });

            // Expand active dot
            dots.forEach((dot, index) => {
                if (index === closestIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        };

        container.addEventListener('scroll', updateActiveState);
        
        // Listen to manual scrolling to trigger autoplay cancellation
        container.addEventListener('touchstart', stopAutoplay, { passive: true });
        container.addEventListener('mousedown', stopAutoplay);

        // 3. Dot Clicking Scroll Integration
        dots.forEach((dot, index) => {
            dot.addEventListener('click', (e) => {
                e.stopPropagation();
                stopAutoplay();
                scrollToCard(index);
            });
        });

        // Initialize active state highlight
        updateActiveState();

        // 4. Premium Automatic Sliding (Autoplay every 3.5 seconds)
        const startAutoplay = () => {
            if (autoplayInterval) clearInterval(autoplayInterval);
            autoplayInterval = setInterval(() => {
                if (isUserInteracted) return;
                const parentSection = container.closest('.work-expanded-container');
                if (parentSection && parentSection.classList.contains('active')) {
                    let nextIdx = currentIndex + 1;
                    if (nextIdx >= items.length) nextIdx = 0;
                    scrollToCard(nextIdx);
                }
            }, 3500);
        };

        // Resume autoplay when the user scrolls the page vertically (refresh and slide)
        let scrollTimeout = null;
        window.addEventListener('scroll', () => {
            if (!isUserInteracted) return; // Only resume if autoplay was previously halted by interaction
            
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                const parentSection = container.closest('.work-expanded-container');
                if (parentSection && parentSection.classList.contains('active')) {
                    isUserInteracted = false; // Reset the interaction flag
                    startAutoplay(); // Refresh and start sliding again!
                }
            }, 250); // Debounced scroll detection
        });

        // Delayed start to autoplay so page load/initial expand remains clean
        setTimeout(startAutoplay, 1000);
    };
    
    setupExpandedSwiper('.expanded-web-prev', '.expanded-web-next', '.web-projects-grid', '.web-dots');
    setupExpandedSwiper('.expanded-graphics-prev', '.expanded-graphics-next', '.thumbnail-showcase-grid', '.graphics-dots');
});

// --- Creative Gallery Modal Handler ---
document.addEventListener("DOMContentLoaded", () => {
    const galleryModal = document.getElementById('galleryModal');
    const galleryCloseBtn = document.getElementById('galleryCloseBtn');
    const galleryModalBackdrop = document.querySelector('.gallery-modal-backdrop');
    const galleryModalTitle = document.getElementById('galleryModalTitle');
    const galleryModalSubtitle = document.getElementById('galleryModalSubtitle');
    const galleryShowcaseGrid = document.getElementById('galleryShowcaseGrid');

    const galleries = {
        shorts: {
            title: "Shorts & <span class='accent-text'>Reels</span>",
            subtitle: "High-retention, high-impact vertical short-form thumbnail designs",
            items: [
                { src: "assets/reel-safari-wild.png", title: "Epic Jungle Safari (Wildest Encounters)", aspect: "shorts-aspect" },
                { src: "assets/reel-trading-charts.png", title: "Intraday Trading (Masterclass Edition)", aspect: "shorts-aspect" },
                { src: "assets/reel-vlog-day3.png", title: "10K Subscribers in 30 Days (Mini Vlog)", aspect: "shorts-aspect" },
                { src: "assets/reel-finance-scam.png", title: "Smart Money & Scam Alert Grid Series", aspect: "shorts-aspect" },
                { src: "assets/reel-gamerfleet-collage.png", title: "Mr Beast secrets & Pro Editing collage", aspect: "shorts-aspect" }
            ]
        },
        long: {
            title: "Long Form <span class='accent-text'>Videos</span>",
            subtitle: "High-CTR horizontal thumbnails designed for maximum visibility and clicks",
            items: [
                { src: "assets/long-side-hustles.png", title: "7 Side Hustles for Financial Freedom", aspect: "long-aspect" },
                { src: "assets/long-gardener-disney.png", title: "Gardener Disneyland Tour Vlogs", aspect: "long-aspect" },
                { src: "assets/long-aura-goku.png", title: "Goku Ultra Instinct Aura (Dragon Ball Z)", aspect: "long-aspect" },
                { src: "assets/long-janmashtami-special.png", title: "Janmashtami Special Devotional Vrats & Bhajans", aspect: "long-aspect" },
                { src: "assets/long-poor-vs-rich.png", title: "GTA V Poor vs Rich Challenge", aspect: "long-aspect" }
            ]
        },
        marketing: {
            title: "Marketing <span class='accent-text'>Banners & Ads-Designs</span>",
            subtitle: "Sleek social media posters, ad creatives, and high-converting banners",
            items: [
                { src: "assets/marketing-gaming-banners-1.png", title: "Ultimate YouTube Gaming Channel Covers (Pack 1)", aspect: "marketing-aspect" },
                { src: "assets/marketing-gaming-banners-2.png", title: "Ultimate YouTube Gaming Channel Covers (Pack 2)", aspect: "marketing-aspect" },
                { src: "assets/marketing-whey-vs-plant.png", title: "Whey vs Plant Protein Infographic Poster", aspect: "marketing-aspect" },
                { src: "assets/marketing-glasses-ad.png", title: "Twice As Nice Glasses Premium Retail Ad", aspect: "marketing-aspect" }
            ]
        }
    };

    // Open Modal
    document.querySelectorAll('.view-gallery-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent toggling outer categories
            const galleryKey = btn.getAttribute('data-gallery');
            const data = galleries[galleryKey];

            if (data) {
                // Populate Title & Subtitle
                galleryModalTitle.innerHTML = data.title;
                galleryModalSubtitle.textContent = data.subtitle;

                // Clear and Populate Grid
                galleryShowcaseGrid.innerHTML = '';
                data.items.forEach((item, index) => {
                    const card = document.createElement('div');
                    card.className = `gallery-item glass-panel ${item.aspect}`;
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    card.style.transition = 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
                    card.style.transitionDelay = `${index * 0.08}s`;

                    card.innerHTML = `
                        <img src="${item.src}" alt="${item.title}">
                        <div class="gallery-item-title-overlay">${item.title}</div>
                    `;

                    card.addEventListener('click', () => {
                        if (window.innerWidth >= 992) {
                            openImageLightbox(data.items, index);
                        }
                    });

                    galleryShowcaseGrid.appendChild(card);

                    // Trigger staggered entry transition
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                });

                // Show Modal
                galleryModal.classList.add('active');
                document.body.style.overflow = 'hidden'; // Disable scroll under modal
            }
        });
    });

    // Close Modal Function
    const closeModal = () => {
        galleryModal.classList.remove('active');
        document.body.style.overflow = ''; // Re-enable background scrolling
    };

    if (galleryCloseBtn) galleryCloseBtn.addEventListener('click', closeModal);
    if (galleryModalBackdrop) galleryModalBackdrop.addEventListener('click', closeModal);

    // Escape Key Close
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && galleryModal.classList.contains('active')) {
            closeModal();
        }
    });

    // --- Fullscreen Image Lightbox & Slider Handler ---
    const imageLightbox = document.getElementById('imageLightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
    const lightboxZoomBtn = document.getElementById('lightboxZoomBtn');
    const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
    const lightboxNextBtn = document.getElementById('lightboxNextBtn');
    const lightboxBackdrop = document.querySelector('.lightbox-backdrop');
    const lightboxContent = document.querySelector('.lightbox-content');

    let activeGalleryItems = [];
    let activeGalleryIndex = -1;
    let isShifting = false;

    const openImageLightbox = (items, index) => {
        if (imageLightbox && lightboxImage && lightboxCaption) {
            activeGalleryItems = items;
            activeGalleryIndex = index;
            
            // Set initial content without transition
            lightboxImage.src = items[index].src;
            lightboxCaption.textContent = items[index].title;
            
            // Reset zoom state on open
            if (lightboxContent) lightboxContent.classList.remove('zoomed');
            if (lightboxZoomBtn) {
                const icon = lightboxZoomBtn.querySelector('i');
                if (icon) icon.className = 'bx bx-zoom-in';
            }
            
            imageLightbox.classList.add('active');
        }
    };

    const closeImageLightbox = () => {
        if (imageLightbox) {
            imageLightbox.classList.remove('active');
            // Reset zoom state on close
            if (lightboxContent) lightboxContent.classList.remove('zoomed');
        }
    };

    const shiftImage = (newIndex) => {
        if (isShifting || activeGalleryItems.length === 0) return;
        isShifting = true;
        activeGalleryIndex = newIndex;

        // Apply shift animation
        if (lightboxContent) {
            lightboxContent.classList.add('shifting');
        }

        // Wait for fade-out, update source, then fade-in
        setTimeout(() => {
            if (lightboxImage && lightboxCaption) {
                const item = activeGalleryItems[activeGalleryIndex];
                lightboxImage.src = item.src;
                lightboxCaption.textContent = item.title;
            }

            setTimeout(() => {
                if (lightboxContent) {
                    lightboxContent.classList.remove('shifting');
                }
                isShifting = false;
            }, 50);
        }, 150);
    };

    const showNextImage = () => {
        if (activeGalleryItems.length === 0) return;
        const nextIndex = (activeGalleryIndex + 1) % activeGalleryItems.length;
        shiftImage(nextIndex);
    };

    const showPrevImage = () => {
        if (activeGalleryItems.length === 0) return;
        const prevIndex = (activeGalleryIndex - 1 + activeGalleryItems.length) % activeGalleryItems.length;
        shiftImage(prevIndex);
    };

    if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeImageLightbox);
    if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeImageLightbox);
    
    // Zoom Button and Direct Image Zoom Toggle Event Binding
    const toggleZoom = () => {
        if (lightboxContent && lightboxZoomBtn) {
            lightboxContent.classList.toggle('zoomed');
            const icon = lightboxZoomBtn.querySelector('i');
            if (lightboxContent.classList.contains('zoomed')) {
                if (icon) icon.className = 'bx bx-zoom-out';
            } else {
                if (icon) icon.className = 'bx bx-zoom-in';
            }
        }
    };
    
    if (lightboxZoomBtn) {
        lightboxZoomBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleZoom();
        });
    }
    
    if (lightboxImage) {
        lightboxImage.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleZoom(); // Tapping the template image zooms in/out!
        });
    }

    if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', (e) => { e.stopPropagation(); showPrevImage(); });
    if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', (e) => { e.stopPropagation(); showNextImage(); });

    // Keyboard controls for Lightbox (Escape, ArrowLeft, ArrowRight)
    window.addEventListener('keydown', (e) => {
        if (imageLightbox && imageLightbox.classList.contains('active')) {
            if (e.key === 'Escape') {
                closeImageLightbox();
            } else if (e.key === 'ArrowRight') {
                showNextImage();
            } else if (e.key === 'ArrowLeft') {
                showPrevImage();
            }
        }
    });

    // --- Process Cards Spotlight Effect ---
    const processCards = document.querySelectorAll('.process-card');
    processCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mouse-x', `${x}%`);
            card.style.setProperty('--mouse-y', `${y}%`);
        });
    });

    // --- Process Timeline Trail Growth & Active Step Monitoring ---
    let activeStep = 1; // Parent-scoped coordinate synced across swipe dots, sticky HUD, arrows, and autoplay timers
    const updateProcessTimeline = () => {
        const timelineContainer = document.querySelector('.process-timeline-container');
        const progressLine = document.getElementById('processLineProgress');
        const spark = document.getElementById('processTimelineSpark');
        
        if (timelineContainer && progressLine) {
            const rect = timelineContainer.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            
            // Start calculation when the top of the timeline is in the middle of the screen
            const startPoint = windowHeight * 0.75;
            // End calculation when the bottom of the timeline is at the middle of the screen
            const endPoint = windowHeight * 0.25;
            
            const totalHeight = rect.height;
            const currentProgress = startPoint - rect.top;
            
            let percentage = (currentProgress / (totalHeight - (startPoint - endPoint))) * 100;
            
            // Clamp between 0 and 100
            percentage = Math.max(0, Math.min(percentage, 100));
            
            progressLine.style.height = percentage + '%';

            // Animate spark vertical position and morph colors dynamically (5 steps)
            if (spark) {
                spark.style.top = percentage + '%';
                
                if (percentage > 0) {
                    spark.style.opacity = '1';
                    
                    let themeColor = '#00f3ff';
                    let themeGlow = 'rgba(0, 243, 255, 0.4)';
                    
                    if (percentage > 83) {
                        themeColor = '#fbbf24'; // Step 6: Royal Gold
                        themeGlow = 'rgba(251, 191, 36, 0.4)';
                    } else if (percentage > 66) {
                        themeColor = '#10b981'; // Step 5: Neon Emerald
                        themeGlow = 'rgba(16, 185, 129, 0.4)';
                    } else if (percentage > 50) {
                        themeColor = '#3b82f6'; // Step 4: High-End Blue
                        themeGlow = 'rgba(59, 130, 246, 0.4)';
                    } else if (percentage > 33) {
                        themeColor = '#f43f5e'; // Step 3: Cyberpunk Pink
                        themeGlow = 'rgba(244, 63, 94, 0.4)';
                    } else if (percentage > 16) {
                        themeColor = '#a855f7'; // Step 2: Ultraviolet Purple
                        themeGlow = 'rgba(168, 85, 247, 0.4)';
                    }
                    
                    spark.style.setProperty('--accent', themeColor);
                    spark.style.setProperty('--accent-glow', themeGlow);
                } else {
                    spark.style.opacity = '0';
                }
            }

            // Track active card and toggle sticky left indicator list
            const stepItems = document.querySelectorAll('.process-step-item');
            const phaseItems = document.querySelectorAll('.phase-item');

            if (window.innerWidth <= 992) {
                // Mobile swipe tracking: detect which card intersects with the horizontal center of the viewport
                stepItems.forEach(item => {
                    const itemRect = item.getBoundingClientRect();
                    const viewportCenter = window.innerWidth / 2;
                    if (itemRect.left <= viewportCenter && itemRect.right >= viewportCenter) {
                        activeStep = parseInt(item.getAttribute('data-step')) || 1;
                    }
                });
            } else {
                // Desktop/Laptop: activeStep is controlled exclusively by manual hover/clicks or slideshow autoplay loop.
                // We do NOT modify activeStep on desktop vertical scroll events to prevent stacked card coordinate collisions!
            }

            // Toggle active classes on the step items themselves for immersive styling
            stepItems.forEach(item => {
                const stepNum = parseInt(item.getAttribute('data-step')) || 1;
                if (stepNum === activeStep) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });

            // Update interactive active indicators and pass active colors up to the sticky HUD!
            phaseItems.forEach(phase => {
                const stepNum = parseInt(phase.getAttribute('data-step'));
                if (stepNum === activeStep) {
                    phase.classList.add('active');
                    
                    // Pull color styles from the corresponding step item CSS variables
                    const stepElement = document.querySelector(`.process-step-item[data-step="${stepNum}"]`);
                    if (stepElement) {
                        const themeColor = getComputedStyle(stepElement).getPropertyValue('--theme-color').trim();
                        const themeGlow = getComputedStyle(stepElement).getPropertyValue('--theme-glow').trim();
                        const themeColorRgb = getComputedStyle(stepElement).getPropertyValue('--theme-color-rgb').trim();
                        
                        phase.style.setProperty('--theme-color', themeColor);
                        phase.style.setProperty('--theme-glow', themeGlow);

                        // Pass variables up to sticky container for the futuristic HUD border active glow!
                        const stickyContent = document.querySelector('.process-sticky-content');
                        if (stickyContent) {
                            stickyContent.style.setProperty('--theme-color', themeColor);
                            stickyContent.style.setProperty('--theme-glow', themeGlow);
                            stickyContent.style.setProperty('--theme-color-rgb', themeColorRgb);
                        }

                        // Smoothly morph the giant ambient glow circle backdrop color!
                        const glowCircle = document.querySelector('.process-glow-circle');
                        if (glowCircle) {
                            glowCircle.style.background = `radial-gradient(circle, rgba(${themeColorRgb}, 0.05) 0%, rgba(${themeColorRgb}, 0.01) 50%, transparent 70%)`;
                        }
                    }
                } else {
                    phase.classList.remove('active');
                }
            });

            // Update dots indicator active states in real-time on mobile viewports
            const dotNodes = document.querySelectorAll('.process-dot-node');
            dotNodes.forEach(dot => {
                const stepNum = parseInt(dot.getAttribute('data-step')) || 1;
                if (stepNum === activeStep) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }
    };

    // Helper function to scroll Process Cards horizontally on mobile, or swap absolutely on desktop!
    const scrollToProcessCard = (stepNum) => {
        const processSteps = document.querySelector('.process-steps');
        const targetStep = document.querySelector(`.process-step-item[data-step="${stepNum}"]`);
        if (processSteps && targetStep) {
            if (window.innerWidth <= 992) {
                const cardOffsetLeft = targetStep.offsetLeft;
                const containerWidth = processSteps.clientWidth;
                const cardWidth = targetStep.clientWidth;
                const targetScrollLeft = cardOffsetLeft - (containerWidth / 2) + (cardWidth / 2);
                
                processSteps.scrollTo({
                    left: targetScrollLeft,
                    behavior: 'smooth'
                });
            } else {
                activeStep = parseInt(stepNum) || 1;
                updateProcessTimeline();
            }
        }
    };

    // Tabbed Console Switching on Sidebar Indicator Click & Hover (Desktop)
    const phaseItems = document.querySelectorAll('.phase-item');
    phaseItems.forEach(item => {
        // Hover switching on desktop/laptop
        item.addEventListener('mouseenter', () => {
            if (window.innerWidth > 992) {
                const stepNum = item.getAttribute('data-step');
                scrollToProcessCard(stepNum);
                isProcessManual = true;
                if (processInterval) clearInterval(processInterval);
            }
        });

        // Click switching on both mobile and desktop
        item.addEventListener('click', () => {
            const stepNum = item.getAttribute('data-step');
            isProcessManual = true;
            if (processInterval) clearInterval(processInterval);
            
            scrollToProcessCard(stepNum);
        });
    });

    window.addEventListener('scroll', updateProcessTimeline);
    window.addEventListener('resize', updateProcessTimeline);

    // Attach horizontal scroll listener to the mobile swipe container for real-time HUD updates
    const processSteps = document.querySelector('.process-steps');
    if (processSteps) {
        processSteps.addEventListener('scroll', updateProcessTimeline);
    }

    // Dot Node Navigation Clicks (Mobile Swiper Deck)
    const dotNodes = document.querySelectorAll('.process-dot-node');
    dotNodes.forEach(dot => {
        dot.addEventListener('click', () => {
            // Close autoplay loop on manual swipe indicator click
            isProcessManual = true;
            if (processInterval) clearInterval(processInterval);

            const stepNum = dot.getAttribute('data-step');
            scrollToProcessCard(stepNum);
        });
    });

    // Next/Prev Swiper Buttons (Mobile Swiper Deck)
    const processPrevBtn = document.querySelector('.process-prev');
    const processNextBtn = document.querySelector('.process-next');
    
    if (processPrevBtn && processNextBtn) {
        processPrevBtn.addEventListener('click', () => {
            // Close autoplay loop
            isProcessManual = true;
            if (processInterval) clearInterval(processInterval);
            
            // Go to previous step card
            const prevStep = activeStep > 1 ? activeStep - 1 : 6;
            scrollToProcessCard(prevStep);
        });
        
        processNextBtn.addEventListener('click', () => {
            // Close autoplay loop
            isProcessManual = true;
            if (processInterval) clearInterval(processInterval);
            
            // Go to next step card
            const nextStep = activeStep < 6 ? activeStep + 1 : 1;
            scrollToProcessCard(nextStep);
        });
    }

    // Automatic Slideshow Loop for Process Console
    let processInterval = null;
    let isProcessManual = false;
    let hasProcessExited = false;
    
    const startProcessAutoplay = () => {
        if (processInterval) clearInterval(processInterval);
        
        processInterval = setInterval(() => {
            if (isProcessManual) return;
            
            const nextStep = activeStep < 6 ? activeStep + 1 : 1;
            scrollToProcessCard(nextStep);
        }, 5000); // Premium, comfortable reading pace of 5 seconds
    };
    
    // Start initial autoplay (both desktop & mobile!)
    startProcessAutoplay();

    // Pause Autoplay on desktop hover over the entire process console to let users read in peace!
    const processConsole = document.querySelector('.process-split-layout');
    if (processConsole) {
        processConsole.addEventListener('mouseenter', () => {
            if (!isProcessManual && window.innerWidth > 992) {
                clearInterval(processInterval);
                processInterval = null;
            }
        });
        processConsole.addEventListener('mouseleave', () => {
            if (!isProcessManual && window.innerWidth > 992) {
                startProcessAutoplay();
            }
        });
    }
    
    // Viewport-aware Reset using IntersectionObserver
    const processContainer = document.querySelector('.process-timeline-container');
    if (processContainer && 'IntersectionObserver' in window) {
        const processObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    if (isProcessManual) {
                        hasProcessExited = true; // User scrolled it fully out of view
                    }
                } else {
                    if (hasProcessExited) {
                        // User scrolled back in! Refresh/Restart autoplay loop cleanly!
                        isProcessManual = false;
                        hasProcessExited = false;
                        startProcessAutoplay();
                    } else if (!isProcessManual && !processInterval) {
                        startProcessAutoplay();
                    }
                }
            });
        }, { threshold: 0.1 });
        processObserver.observe(processContainer);
    }
    
    // Initial call to set positions correctly on load
    setTimeout(updateProcessTimeline, 100);

    // --- Mobile Footer Accordions ---
    const footerColTitles = document.querySelectorAll('.footer-col-title');
    footerColTitles.forEach(title => {
        title.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                const parentCol = title.parentElement;
                
                // Toggle active class on the clicked column wrapper
                parentCol.classList.toggle('active');
                
                // Collapse all other accordion columns for elite Nike/Apple experience
                footerColTitles.forEach(otherTitle => {
                    const otherCol = otherTitle.parentElement;
                    if (otherCol !== parentCol && otherCol.classList.contains('active')) {
                        otherCol.classList.remove('active');
                    }
                });
            }
        });
    });
});

