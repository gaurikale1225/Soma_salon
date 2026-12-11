/* ==========================================================================
   Soma's Unisex Saloon (Rahuri) — Interactive Scripts
   Libraries: Bootstrap 5, AOS, GSAP (with ScrollTrigger), SweetAlert2
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    /* ---------- 1. Page Loader ---------- */
    const pageLoader = document.getElementById('pageLoader');
    const hideLoader = () => {
        if (pageLoader && !pageLoader.classList.contains('hidden')) {
            pageLoader.classList.add('hidden');
        }
    };
    window.addEventListener('load', () => setTimeout(hideLoader, 350));
    setTimeout(hideLoader, 2500); // Safety fallback if external asset is slow

    /* ---------- 2. Initialize AOS (Animate On Scroll) ---------- */
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 850,
            easing: 'ease-out-cubic',
            once: true,
            offset: 80
        });
    }

    /* ---------- 3. GSAP Hero & Parallax Animations ---------- */
    if (typeof gsap !== 'undefined') {
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        heroTl
            .from('.hero-badge', { y: 24, opacity: 0, duration: 0.7, delay: 0.25 })
            .from('.hero-title', { y: 36, opacity: 0, duration: 0.85 }, '-=0.45')
            .from('.hero-subtitle', { y: 26, opacity: 0, duration: 0.75 }, '-=0.55')
            .from('.hero-cta-group', { y: 22, opacity: 0, duration: 0.7 }, '-=0.5')
            .from('.hero-floating-card', { y: 30, opacity: 0, duration: 0.8 }, '-=0.55');

        if (typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            gsap.to('.hero-bg-media', {
                yPercent: 16,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#home',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true
                }
            });
        }
    }

    /* ---------- 4. Sticky Navbar & Scroll-to-Top ---------- */
    const mainNav = document.getElementById('mainNav');
    const scrollTopBtn = document.getElementById('scrollTopBtn');

    const handleScrollState = () => {
        const y = window.scrollY || window.pageYOffset;
        if (mainNav) {
            mainNav.classList.toggle('scrolled', y > 60);
        }
        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('visible', y > 380);
        }
    };

    window.addEventListener('scroll', handleScrollState, { passive: true });
    handleScrollState();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* Close mobile menu cleanly after clicking a nav link */
    const navCollapse = document.getElementById('navbarCollapse');
    if (navCollapse && typeof bootstrap !== 'undefined') {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navCollapse, { toggle: false });
        navCollapse.querySelectorAll('a.nav-link, a.nav-book-btn').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth < 992 && navCollapse.classList.contains('show')) {
                    bsCollapse.hide();
                }
            });
        });
    }

    /* ---------- 5. Animated Experience Counters ---------- */
    const counters = document.querySelectorAll('.counter-value');
    const animateCounter = (el) => {
        const target = parseInt(el.dataset.target || '0', 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1800;
        const startTime = performance.now();

        const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
            const current = Math.round(eased * target);
            el.textContent = current.toLocaleString() + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };
        requestAnimationFrame(step);
    };

    if (counters.length > 0 && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.45 });

        counters.forEach(counter => counterObserver.observe(counter));
    }

    /* ---------- 6. About "Read More" Toggle ---------- */
    const readMoreBtn = document.getElementById('readMoreAboutBtn');
    const aboutMoreWrap = document.getElementById('aboutMoreCollapse');
    if (readMoreBtn && aboutMoreWrap) {
        aboutMoreWrap.addEventListener('shown.bs.collapse', () => {
            readMoreBtn.innerHTML = 'Show Less <i class="bi bi-chevron-up ms-1"></i>';
        });
        aboutMoreWrap.addEventListener('hidden.bs.collapse', () => {
            readMoreBtn.innerHTML = 'Read More <i class="bi bi-chevron-down ms-1"></i>';
        });
    }

    /* ---------- 7. Service Detail Modal & Pre-fill Booking ---------- */
    const serviceModalEl = document.getElementById('serviceDetailModal');
    const bookingServiceSelect = document.getElementById('bookingService');

    const prefillBookingService = (serviceName) => {
        if (!bookingServiceSelect || !serviceName) return;
        const options = Array.from(bookingServiceSelect.options);
        const match = options.find(opt =>
            opt.value.toLowerCase().includes(serviceName.toLowerCase()) ||
            serviceName.toLowerCase().includes(opt.value.toLowerCase())
        );
        if (match) {
            bookingServiceSelect.value = match.value;
        }
    };

    if (serviceModalEl && typeof bootstrap !== 'undefined') {
        const serviceModal = bootstrap.Modal.getOrCreateInstance(serviceModalEl);
        const modalImg = document.getElementById('serviceModalImg');
        const modalTitle = document.getElementById('serviceModalTitle');
        const modalPrice = document.getElementById('serviceModalPrice');
        const modalDuration = document.getElementById('serviceModalDuration');
        const modalDesc = document.getElementById('serviceModalDesc');
        const modalIncludes = document.getElementById('serviceModalIncludes');
        const modalBookBtn = document.getElementById('serviceModalBookBtn');

        document.querySelectorAll('.explore-service-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const title = btn.dataset.title || '';
                modalImg.src = btn.dataset.img || '';
                modalImg.alt = title;
                modalTitle.textContent = title;
                modalPrice.textContent = btn.dataset.price || '';
                modalDuration.textContent = btn.dataset.duration || '';
                modalDesc.textContent = btn.dataset.desc || '';

                const items = (btn.dataset.includes || '').split('|').filter(Boolean);
                modalIncludes.innerHTML = items
                    .map(item => `<li><i class="bi bi-check2-circle text-rose-gold me-2"></i>${item.trim()}</li>`)
                    .join('');

                modalBookBtn.dataset.service = title;
                serviceModal.show();
            });
        });

        modalBookBtn.addEventListener('click', () => {
            prefillBookingService(modalBookBtn.dataset.service);
            serviceModal.hide();
            document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth' });
        });
    }

    /* Package CTA buttons pre-select package & scroll to booking */
    document.querySelectorAll('.book-package-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const pkgName = btn.dataset.package;
            if (bookingServiceSelect && pkgName) {
                let opt = Array.from(bookingServiceSelect.options).find(o => o.value === pkgName);
                if (!opt) {
                    opt = new Option(pkgName, pkgName);
                    bookingServiceSelect.add(opt);
                }
                bookingServiceSelect.value = pkgName;
            }
            document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth' });
        });
    });

    /* ---------- 7b. Service Category Filters ---------- */
    const serviceFilterBtns = document.querySelectorAll('.service-filter-btn');
    const serviceItemCols = document.querySelectorAll('.service-item-col');

    serviceFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.serviceFilter || 'all';
            serviceFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            serviceItemCols.forEach(col => {
                const cat = col.dataset.serviceCategory || '';
                const show = filter === 'all' || cat === filter;
                col.classList.toggle('d-none', !show);
            });

            if (typeof AOS !== 'undefined') {
                AOS.refresh();
            }
        });
    });

    /* ---------- 8. Gallery Filter & Interactive Lightbox ---------- */
    const filterButtons = document.querySelectorAll('.gallery-filter-btn');
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item-col'));

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            galleryItems.forEach(item => {
                const category = item.dataset.category || '';
                const show = filter === 'all' || category === filter;
                item.classList.toggle('d-none', !show);
            });

            if (typeof AOS !== 'undefined') {
                AOS.refresh();
            }
        });
    });

    const lightboxModalEl = document.getElementById('galleryLightboxModal');
    if (lightboxModalEl && typeof bootstrap !== 'undefined') {
        const lightboxModal = bootstrap.Modal.getOrCreateInstance(lightboxModalEl);
        const lightboxImg = document.getElementById('lightboxImage');
        const lightboxCat = document.getElementById('lightboxCategory');
        const lightboxTitle = document.getElementById('lightboxTitle');
        const prevBtn = document.getElementById('lightboxPrevBtn');
        const nextBtn = document.getElementById('lightboxNextBtn');
        let currentIndex = 0;

        const getVisibleCards = () =>
            Array.from(document.querySelectorAll('.gallery-item-col:not(.d-none) .gallery-card'));

        const openLightboxAt = (index) => {
            const cards = getVisibleCards();
            if (!cards.length) return;
            currentIndex = (index + cards.length) % cards.length;
            const card = cards[currentIndex];
            const img = card.querySelector('img');
            lightboxImg.src = img?.src || '';
            lightboxImg.alt = img?.alt || '';
            lightboxCat.textContent = card.dataset.categoryLabel || '';
            lightboxTitle.textContent = card.dataset.title || '';
            lightboxModal.show();
        };

        document.querySelectorAll('.gallery-card').forEach(card => {
            card.addEventListener('click', () => {
                const visibleCards = getVisibleCards();
                const idx = visibleCards.indexOf(card);
                openLightboxAt(idx >= 0 ? idx : 0);
            });
        });

        prevBtn?.addEventListener('click', () => openLightboxAt(currentIndex - 1));
        nextBtn?.addEventListener('click', () => openLightboxAt(currentIndex + 1));

        document.addEventListener('keydown', (e) => {
            if (!lightboxModalEl.classList.contains('show')) return;
            if (e.key === 'ArrowLeft') openLightboxAt(currentIndex - 1);
            if (e.key === 'ArrowRight') openLightboxAt(currentIndex + 1);
        });
    }

    /* ---------- 9. Appointment Date Min Attribute ---------- */
    const dateInput = document.getElementById('bookingDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    /* ---------- 10. Appointment Form Validation & SweetAlert2 ---------- */
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const fullName = document.getElementById('bookingName').value.trim();
            const mobile = document.getElementById('bookingMobile').value.trim();
            const email = document.getElementById('bookingEmail').value.trim();
            const service = document.getElementById('bookingService').value;
            const date = document.getElementById('bookingDate').value;
            const time = document.getElementById('bookingTime').value;

            const phoneDigits = mobile.replace(/\D/g, '');
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            let errorMessage = '';
            if (fullName.length < 2) {
                errorMessage = 'Please enter your full name.';
            } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
                errorMessage = 'Please enter a valid 10 to 15 digit mobile number.';
            } else if (!emailRegex.test(email)) {
                errorMessage = 'Please enter a valid email address.';
            } else if (!service) {
                errorMessage = 'Please select a beauty service or package.';
            } else if (!date) {
                errorMessage = 'Please choose your preferred appointment date.';
            } else if (!time) {
                errorMessage = 'Please select your preferred appointment time.';
            }

            if (errorMessage) {
                appointmentForm.classList.add('was-validated');
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Please Check Your Details',
                        text: errorMessage,
                        confirmButtonColor: '#B77B70'
                    });
                }
                return;
            }

            const notes = document.getElementById('bookingMessage')?.value.trim() || '';
            const waText = encodeURIComponent(
                `Hello Soma's Unisex Saloon (Rahuri), I'd like to book an appointment:\n` +
                `Name: ${fullName}\n` +
                `Mobile: ${mobile}\n` +
                `Service: ${service}\n` +
                `Date: ${date} at ${time}` +
                (notes ? `\nNotes: ${notes}` : '')
            );
            const waUrl = `https://wa.me/919923555184?text=${waText}`;

            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'success',
                    title: 'Appointment Request Received',
                    html: `
                        <p class="mb-2">Thank you, <strong>${escapeHtml(fullName)}</strong>!</p>
                        <p class="small text-muted mb-3">
                            Your request for <strong>${escapeHtml(service)}</strong> on
                            <strong>${escapeHtml(date)}</strong> at <strong>${escapeHtml(time)}</strong>
                            at Soma's Unisex Saloon, Rahuri has been logged.
                        </p>
                        <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-rose btn-sm">
                            <i class="bi bi-whatsapp me-1"></i> Send Instantly on WhatsApp
                        </a>
                    `,
                    confirmButtonText: 'Done',
                    confirmButtonColor: '#542B36'
                });
            }

            appointmentForm.reset();
            appointmentForm.classList.remove('was-validated');
        });
    }

    /* ---------- 11. Footer Newsletter Subscription ---------- */
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailEl = document.getElementById('newsletterEmail');
            const val = emailEl ? emailEl.value.trim() : '';
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(val)) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'error',
                        title: 'Invalid Email',
                        text: 'Please enter a valid email address to subscribe.',
                        confirmButtonColor: '#B77B70'
                    });
                }
                return;
            }

            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'success',
                    title: "Welcome to Soma's Unisex Saloon",
                    text: 'You are now subscribed to our Rahuri seasonal beauty edits and private member offers.',
                    confirmButtonColor: '#542B36'
                });
            }
            newsletterForm.reset();
        });
    }

    /* ---------- Utility: Escape HTML ---------- */
    function escapeHtml(str) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };
        return String(str).replace(/[&<>"']/g, m => map[m]);
    }
});
