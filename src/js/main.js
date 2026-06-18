/**
 * World Cup Travel 2026 - Animations & i18n
 * Uses GSAP + ScrollTrigger for scroll-based animations
 */

(function() {
    'use strict';

    var $ = function(s) { return document.querySelector(s); };
    var $$ = function(s) { return document.querySelectorAll(s); };

    var isTouch = window.matchMedia('(pointer: coarse)').matches;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ============ LOADER ============ */
    function initLoader() {
        var loader = $('#pageLoader');
        var bar = $('#loaderProgressBar');
        var status = $('#loaderStatus');
        if (!loader || !bar) {
            initHeroAnimations();
            return;
        }

        var progress = 0;
        var t = (window.TRANSLATIONS && TRANSLATIONS[currentLang()]) || TRANSLATIONS.pt || {};
        var messages = [
            t.loader_loading || 'Carregando...',
            t.loader_preparing || 'Preparando...',
            t.loader_almost || 'Quase pronto...',
            t.loader_ready || 'Pronto!'
        ];
        var update = function() {
            progress += Math.random() * 15 + 5;
            if (progress > 100) progress = 100;
            if (bar) bar.style.width = progress + '%';

            var idx = Math.min(Math.floor(progress / 25), 3);
            if (status && messages[idx]) status.textContent = messages[idx];

            if (progress < 100) {
                setTimeout(update, 100 + Math.random() * 100);
            } else {
                setTimeout(hideLoader, 300);
            }
        };

        setTimeout(update, 150);

        // Safety: force hide after 5s in case of any issue
        setTimeout(function() {
            var l = $('#pageLoader');
            if (l && !l.classList.contains('hidden')) {
                hideLoader();
            }
        }, 5000);
    }

    function hideLoader() {
        var loader = $('#pageLoader');
        if (loader) {
            loader.classList.add('hidden');
            document.body.classList.add('loaded');
        }
        initHeroAnimations();
    }

    /* ============ CURSOR ============ */
    function initCursor() {
        if (isTouch) return;

        var cursor = $('#cursor');
        if (!cursor) return;
        var ball = cursor.querySelector('.cursor-ball');
        if (!ball) return;

        var mx = 0, my = 0, cx = 0, cy = 0, rotation = 0;
        // Suavidade do follow
        var smoothing = 0.15;

        document.addEventListener('mousemove', function(e) {
            mx = e.clientX;
            my = e.clientY;
        });

        var animate = function() {
            cx += (mx - cx) * smoothing;
            cy += (my - cy) * smoothing;

            // Rotação leve limitada a 360°
            var dx = mx - cx;
            var speed = Math.sqrt(dx * dx + (my - cy) * (my - cy));
            rotation += Math.min(speed * 0.8, 12);
            rotation = rotation % 360;

            // JS seta posição e rotação via CSS var
            ball.style.left = cx + 'px';
            ball.style.top = cy + 'px';
            ball.style.setProperty('--ball-rotation', rotation + 'deg');

            requestAnimationFrame(animate);
        };
        animate();

        $$('a, button, [data-hover], input, select').forEach(function(el) {
            el.addEventListener('mouseenter', function() { cursor.classList.add('hover'); });
            el.addEventListener('mouseleave', function() { cursor.classList.remove('hover'); });
        });
    }

    /* ============ NAVIGATION ============ */
    function initNav() {
        var nav = $('#nav');
        var progressBar = $('#navProgress');
        var toggle = $('#navToggle');
        var mobile = $('#navMobile');

        if (!nav) return;

        var ticking = false;
        window.addEventListener('scroll', function() {
            if (!ticking) {
                requestAnimationFrame(function() {
                    var scrollY = window.scrollY;
                    var docH = document.documentElement.scrollHeight - window.innerHeight;

                    if (progressBar && docH > 0) {
                        progressBar.style.width = (scrollY / docH * 100) + '%';
                    }

                    if (scrollY > 80) {
                        nav.classList.add('scrolled');
                    } else {
                        nav.classList.remove('scrolled');
                    }
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });

        if (toggle && mobile) {
            toggle.addEventListener('click', function() {
                toggle.classList.toggle('active');
                mobile.classList.toggle('active');
                document.body.style.overflow = mobile.classList.contains('active') ? 'hidden' : '';
            });

            mobile.querySelectorAll('a, button').forEach(function(el) {
                el.addEventListener('click', function() {
                    toggle.classList.remove('active');
                    mobile.classList.remove('active');
                    document.body.style.overflow = '';
                });
            });
        }
    }

    /* ============ GSAP SCROLL ANIMATIONS ============ */
    function initGSAPAnimations() {
        if (reducedMotion || !window.gsap) {
            // Fallback: show all elements immediately
            $$('[data-animate]').forEach(function(el) {
                el.style.opacity = '1';
                el.style.visibility = 'visible';
                el.style.transform = 'none';
            });
            return;
        }

        gsap.registerPlugin(ScrollTrigger);

        // Animate ALL elements with data-animate attribute (except hero elements)
        var animatedElements = $$('section [data-animate], .marquee-section [data-animate], .awards [data-animate]');

        animatedElements.forEach(function(el) {
            var animateType = el.dataset.animate;
            var delay = parseInt(el.dataset.delay) || 0;

            var fromVars = { autoAlpha: 0 };
            var toVars = {
                autoAlpha: 1,
                duration: 0.6,
                ease: 'power3.out',
                delay: delay / 1000,
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            };

            switch(animateType) {
                case 'fade-up':
                    fromVars.y = 30;
                    toVars.y = 0;
                    toVars.duration = 0.6;
                    break;
                case 'fade':
                    toVars.duration = 0.5;
                    break;
                case 'reveal-left':
                    fromVars.x = -50;
                    toVars.x = 0;
                    toVars.duration = 0.8;
                    break;
                case 'reveal-right':
                    fromVars.x = 50;
                    toVars.x = 0;
                    toVars.duration = 0.8;
                    break;
                case 'scale':
                    fromVars.scale = 0.8;
                    fromVars.y = 20;
                    toVars.scale = 1;
                    toVars.y = 0;
                    toVars.duration = 0.5;
                    break;
                case 'draw-line':
                    fromVars.scaleX = 0;
                    toVars.scaleX = 1;
                    toVars.duration = 0.8;
                    toVars.ease = 'power2.inOut';
                    break;
                default:
                    fromVars.y = 20;
                    toVars.y = 0;
            }

            gsap.fromTo(el, fromVars, toVars);
        });

        // Also animate the elements that need stagger/grouping
        animateStaggeredGroups();

        // Refresh ScrollTrigger after all animations are set up
        ScrollTrigger.refresh();
    }

    function animateStaggeredGroups() {
        // Destination cards - staggered
        var destCards = $$('.destinations-grid .destination-card');
        if (destCards.length) {
            gsap.fromTo(destCards,
                { y: 50, autoAlpha: 0 },
                {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.7,
                    stagger: 0.15,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.destinations-grid',
                        start: 'top 80%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // Package cards - staggered with scale
        var pkgCards = $$('.packages-grid .package-card');
        if (pkgCards.length) {
            gsap.fromTo(pkgCards,
                { y: 40, autoAlpha: 0, scale: 0.95 },
                {
                    y: 0,
                    autoAlpha: 1,
                    scale: 1,
                    duration: 0.7,
                    stagger: 0.2,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.packages-grid',
                        start: 'top 80%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // Process steps - sequential timeline
        var steps = $$('.process-step');
        if (steps.length) {
            gsap.fromTo(steps,
                { y: 40, autoAlpha: 0 },
                {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.6,
                    stagger: 0.2,
                    ease: 'back.out(1.2)',
                    scrollTrigger: {
                        trigger: '.process-timeline',
                        start: 'top 80%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // Gallery items - staggered grid reveal
        var galItems = $$('.gallery-grid .gallery-item');
        if (galItems.length) {
            gsap.fromTo(galItems,
                { scale: 0.8, autoAlpha: 0 },
                {
                    scale: 1,
                    autoAlpha: 1,
                    duration: 0.5,
                    stagger: 0.1,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: '.gallery-grid',
                        start: 'top 80%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // Testimonial cards - staggered slide
        var testCards = $$('.testimonials-grid .testimonial-card');
        if (testCards.length) {
            gsap.fromTo(testCards,
                { x: -30, autoAlpha: 0 },
                {
                    x: 0,
                    autoAlpha: 1,
                    duration: 0.7,
                    stagger: 0.15,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.testimonials-grid',
                        start: 'top 80%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // Philosophy section - split animation
        var philoImage = $('.philosophy-image');
        var philoContent = $('.philosophy-content');
        if (philoImage) {
            gsap.fromTo(philoImage,
                { x: -50, autoAlpha: 0 },
                {
                    x: 0,
                    autoAlpha: 1,
                    duration: 0.9,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.philosophy-grid',
                        start: 'top 75%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }
        if (philoContent) {
            gsap.fromTo(philoContent,
                { x: 50, autoAlpha: 0 },
                {
                    x: 0,
                    autoAlpha: 1,
                    duration: 0.9,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.philosophy-grid',
                        start: 'top 75%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // Feature cards - stagger from left
        var featureCards = $$('.feature-card');
        if (featureCards.length) {
            gsap.fromTo(featureCards,
                { x: -30, autoAlpha: 0 },
                {
                    x: 0,
                    autoAlpha: 1,
                    duration: 0.6,
                    stagger: 0.12,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: '.philosophy-features',
                        start: 'top 85%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // CTA section - zoom in
        var ctaContent = $('.cta-content');
        if (ctaContent) {
            gsap.fromTo(ctaContent,
                { scale: 0.9, autoAlpha: 0 },
                {
                    scale: 1,
                    autoAlpha: 1,
                    duration: 0.8,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.cta-section',
                        start: 'top 75%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // Awards items
        var awardItems = $$('.award-item');
        if (awardItems.length) {
            gsap.fromTo(awardItems,
                { y: 20, autoAlpha: 0 },
                {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.5,
                    stagger: 0.1,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: '.awards-grid',
                        start: 'top 85%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        }

        // Parallax on hero background
        var heroBg = $('.hero-bg-image');
        if (heroBg) {
            gsap.to(heroBg, {
                y: 100,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true
                }
            });
        }
    }

    /* ============ HERO ANIMATIONS (GSAP) ============ */
    function initHeroAnimations() {
        if (reducedMotion || !window.gsap) {
            $$('.hero [data-animate]').forEach(function(el) {
                el.style.opacity = '1';
                el.style.visibility = 'visible';
                el.style.transform = 'none';
            });
            return;
        }

        var tl = gsap.timeline({ delay: 0.2 });

        var heroTag = $('.hero-tag');
        var heroTitle = $('.hero-title');
        var heroDesc = $('.hero-description');
        var heroActions = $('.hero-actions');
        var heroStats = $('.hero-stats');
        var heroScroll = $('.hero-scroll-indicator');

        if (heroTag) {
            tl.fromTo(heroTag, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' });
        }
        if (heroTitle) {
            tl.fromTo(heroTitle, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out' }, '-=0.3');
        }
        if (heroDesc) {
            tl.fromTo(heroDesc, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' }, '-=0.4');
        }
        if (heroActions) {
            tl.fromTo(heroActions, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' }, '-=0.3');
        }
        if (heroStats) {
            tl.fromTo(heroStats, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' }, '-=0.2');
        }
        if (heroScroll) {
            tl.fromTo(heroScroll, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, '-=0.1');
        }
    }

    /* ============ COUNTERS (GSAP) ============ */
    function initCounters() {
        var counters = $$('[data-count]');
        if (!counters.length) return;

        if (reducedMotion) {
            counters.forEach(function(el) {
                var target = parseInt(el.dataset.count);
                el.textContent = target >= 1000 ? target.toLocaleString(currentLocale()) : target;
            });
            return;
        }

        if (window.gsap) {
            counters.forEach(function(el) {
                var target = parseInt(el.dataset.count);
                var obj = { val: 0 };

                ScrollTrigger.create({
                    trigger: el,
                    start: 'top 85%',
                    once: true,
                    onEnter: function() {
                        gsap.to(obj, {
                            val: target,
                            duration: 1.8,
                            ease: 'power2.out',
                            onUpdate: function() {
                                var v = Math.floor(obj.val);
                                el.textContent = target >= 1000 ? v.toLocaleString(currentLocale()) : v;
                            }
                        });
                    }
                });
            });
        } else {
            // Fallback without GSAP
            var observer = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            counters.forEach(function(c) { observer.observe(c); });
        }
    }

    function animateCounter(el) {
        var target = parseInt(el.dataset.count);
        var duration = 1500;
        var start = performance.now();

        var tick = function(now) {
            var p = Math.min((now - start) / duration, 1);
            var easedP = 1 - Math.pow(1 - p, 4);
            var val = Math.floor(easedP * target);
            el.textContent = target >= 1000 ? val.toLocaleString(currentLocale()) : val;
            if (p < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
    }

    /* ============ SMOOTH SCROLL ============ */
    function initSmoothScroll() {
        $$('a[href^="#"]').forEach(function(a) {
            a.addEventListener('click', function(e) {
                var href = a.getAttribute('href');
                if (href === '#') return;

                var target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    var navH = $('#nav') ? $('#nav').offsetHeight : 0;
                    var top = target.getBoundingClientRect().top + window.scrollY - navH - 20;
                    window.scrollTo({ top: top, behavior: reducedMotion ? 'auto' : 'smooth' });
                }
            });
        });
    }

    /* ============ LANGUAGE SELECTOR ============ */
    function applyTranslation(lang) {
        if (!window.TRANSLATIONS || !TRANSLATIONS[lang]) return;

        var t = TRANSLATIONS[lang];

        // Nav links
        var navLinks = $$('.nav-links .nav-link span');
        if (navLinks[0] && t.nav_about) navLinks[0].textContent = t.nav_about;
        if (navLinks[1] && t.nav_destinations) navLinks[1].textContent = t.nav_destinations;
        if (navLinks[2] && t.nav_packages) navLinks[2].textContent = t.nav_packages;
        if (navLinks[3] && t.nav_gallery) navLinks[3].textContent = t.nav_gallery;
        if (navLinks[4] && t.nav_testimonials) navLinks[4].textContent = t.nav_testimonials;

        var ctaText = $('.nav-cta .cta-text');
        if (ctaText && t.nav_cta) ctaText.textContent = t.nav_cta;

        // Mobile nav
        var mobileLinks = $$('.mobile-nav-link span');
        if (mobileLinks[0] && t.nav_about) mobileLinks[0].textContent = t.nav_about;
        if (mobileLinks[1] && t.nav_destinations) mobileLinks[1].textContent = t.nav_destinations;
        if (mobileLinks[2] && t.nav_packages) mobileLinks[2].textContent = t.nav_packages;
        if (mobileLinks[3] && t.nav_gallery) mobileLinks[3].textContent = t.nav_gallery;
        if (mobileLinks[4] && t.nav_testimonials) mobileLinks[4].textContent = t.nav_testimonials;

        var mobileCta = $('.mobile-nav-cta');
        if (mobileCta && t.pkg_btn) mobileCta.textContent = t.pkg_btn;

        // Hero
        var heroTag = $('.hero-tag .tag-text');
        if (heroTag && t.hero_tag) heroTag.textContent = t.hero_tag;

        var heroTitle = $('.hero-title');
        if (heroTitle && t.hero_title) heroTitle.innerHTML = t.hero_title;

        var heroDesc = $('.hero-description');
        if (heroDesc && t.hero_description) heroDesc.textContent = t.hero_description;

        var heroBtn = $('.btn-hero-text');
        if (heroBtn && t.hero_btn) heroBtn.textContent = t.hero_btn;

        var heroBtn2 = $('.btn-secondary span:last-child');
        if (heroBtn2 && t.hero_btn2) heroBtn2.textContent = t.hero_btn2;

        // Stats
        var statLabels = $$('.stat-label');
        if (statLabels[0] && t.stat_experience) statLabels[0].textContent = t.stat_experience;
        if (statLabels[1] && t.stat_fans) statLabels[1].textContent = t.stat_fans;
        if (statLabels[2] && t.stat_countries) statLabels[2].textContent = t.stat_countries;

        var scrollText = $('.scroll-text');
        if (scrollText && t.scroll_text) scrollText.textContent = t.scroll_text;

        // About
        var aboutBadge = $('.philosophy .badge-text');
        if (aboutBadge && t.about_badge) aboutBadge.textContent = t.about_badge;

        var sobreEventBadge = document.querySelector('.image-badge .badge-text');
        if (sobreEventBadge && t.sobre_event_badge) sobreEventBadge.textContent = t.sobre_event_badge;

        var aboutTitle = $('.philosophy .section-title');
        if (aboutTitle && t.about_title) aboutTitle.innerHTML = t.about_title;

        var aboutQuote = $('.philosophy-quote p');
        if (aboutQuote && t.about_quote) aboutQuote.innerHTML = t.about_quote;

        var aboutDesc = $('.philosophy-desc');
        if (aboutDesc && t.about_desc) aboutDesc.textContent = t.about_desc;

        // Features
        var featTitles = $$('.feature-content h4');
        var featDescs = $$('.feature-content p');
        if (featTitles[0] && t.feat1_title) featTitles[0].textContent = t.feat1_title;
        if (featDescs[0] && t.feat1_desc) featDescs[0].textContent = t.feat1_desc;
        if (featTitles[1] && t.feat2_title) featTitles[1].textContent = t.feat2_title;
        if (featDescs[1] && t.feat2_desc) featDescs[1].textContent = t.feat2_desc;
        if (featTitles[2] && t.feat3_title) featTitles[2].textContent = t.feat3_title;
        if (featDescs[2] && t.feat3_desc) featDescs[2].textContent = t.feat3_desc;

        // Destinations
        var destSection = $('.destinations');
        if (destSection) {
            var destBadge = destSection.querySelector('.badge-text');
            if (destBadge && t.dest_badge) destBadge.textContent = t.dest_badge;

            var destTitle = destSection.querySelector('.section-title');
            if (destTitle && t.dest_title) destTitle.innerHTML = t.dest_title;

            var destDesc = destSection.querySelector('.section-desc');
            if (destDesc && t.dest_desc) destDesc.textContent = t.dest_desc;

            var cardTitles = destSection.querySelectorAll('.card-content h3');
            var cardDescs = destSection.querySelectorAll('.card-content > p');
            if (cardTitles[0] && t.dest1_title) cardTitles[0].textContent = t.dest1_title;
            if (cardDescs[0] && t.dest1_desc) cardDescs[0].textContent = t.dest1_desc;
            if (cardTitles[1] && t.dest2_title) cardTitles[1].textContent = t.dest2_title;
            if (cardDescs[1] && t.dest2_desc) cardDescs[1].textContent = t.dest2_desc;
            if (cardTitles[2] && t.dest3_title) cardTitles[2].textContent = t.dest3_title;
            if (cardDescs[2] && t.dest3_desc) cardDescs[2].textContent = t.dest3_desc;
            if (cardTitles[3] && t.dest4_title) cardTitles[3].textContent = t.dest4_title;
            if (cardDescs[3] && t.dest4_desc) cardDescs[3].textContent = t.dest4_desc;
            if (cardTitles[4] && t.dest5_title) cardTitles[4].textContent = t.dest5_title;
            if (cardDescs[4] && t.dest5_desc) cardDescs[4].textContent = t.dest5_desc;
            if (cardTitles[5] && t.dest6_title) cardTitles[5].textContent = t.dest6_title;
            if (cardDescs[5] && t.dest6_desc) cardDescs[5].textContent = t.dest6_desc;

            if (t.explore) {
                destSection.querySelectorAll('.card-link span:first-child').forEach(function(s) {
                    s.textContent = t.explore;
                });
            }
        }

        // Packages
        var pkgSection = $('.packages');
        if (pkgSection) {
            var pkgBadge = pkgSection.querySelector('.badge-text');
            if (pkgBadge && t.pkg_badge) pkgBadge.textContent = t.pkg_badge;

            var pkgTitle = pkgSection.querySelector('.section-title');
            if (pkgTitle && t.pkg_title) pkgTitle.innerHTML = t.pkg_title;

            var pkgDesc = pkgSection.querySelector('.section-desc');
            if (pkgDesc && t.pkg_desc) pkgDesc.textContent = t.pkg_desc;

            var pkgPopular = pkgSection.querySelector('.package-badge');
            if (pkgPopular && t.pkg_popular) pkgPopular.textContent = t.pkg_popular;

            var pkgTitles = pkgSection.querySelectorAll('.package-title');
            if (pkgTitles[0] && t.pkg1_title) pkgTitles[0].textContent = t.pkg1_title;
            if (pkgTitles[1] && t.pkg2_title) pkgTitles[1].textContent = t.pkg2_title;
            if (pkgTitles[2] && t.pkg3_title) pkgTitles[2].textContent = t.pkg3_title;

            var pkgDescs = pkgSection.querySelectorAll('.package-desc');
            if (pkgDescs[0] && t.pkg1_desc) pkgDescs[0].textContent = t.pkg1_desc;
            if (pkgDescs[1] && t.pkg2_desc) pkgDescs[1].textContent = t.pkg2_desc;
            if (pkgDescs[2] && t.pkg3_desc) pkgDescs[2].textContent = t.pkg3_desc;

            if (t.pkg_btn) {
                pkgSection.querySelectorAll('.package-btn span:first-child').forEach(function(s) {
                    s.textContent = t.pkg_btn;
                });
            }

            if (t.price_from) {
                pkgSection.querySelectorAll('.price-from').forEach(function(s) {
                    s.textContent = t.price_from;
                });
            }

            // Price values with currency
            var priceValues = pkgSection.querySelectorAll('.price-value');
            if (priceValues[0] && t.price1_value) priceValues[0].textContent = t.price1_value;
            if (priceValues[1] && t.price2_value) priceValues[1].textContent = t.price2_value;
            if (priceValues[2] && t.price3_value) priceValues[2].textContent = t.price3_value;

            if (t.price_period) {
                pkgSection.querySelectorAll('.price-period').forEach(function(s) {
                    s.textContent = t.price_period;
                });
            }
        }

        // Process
        var procSection = $('.process');
        if (procSection) {
            var procBadge = procSection.querySelector('.badge-text');
            if (procBadge && t.proc_badge) procBadge.textContent = t.proc_badge;

            var procTitle = procSection.querySelector('.section-title');
            if (procTitle && t.proc_title) procTitle.innerHTML = t.proc_title;

            var stepTitles = procSection.querySelectorAll('.step-content h4');
            var stepDescs = procSection.querySelectorAll('.step-content p');
            if (stepTitles[0] && t.proc1_title) stepTitles[0].textContent = t.proc1_title;
            if (stepDescs[0] && t.proc1_desc) stepDescs[0].textContent = t.proc1_desc;
            if (stepTitles[1] && t.proc2_title) stepTitles[1].textContent = t.proc2_title;
            if (stepDescs[1] && t.proc2_desc) stepDescs[1].textContent = t.proc2_desc;
            if (stepTitles[2] && t.proc3_title) stepTitles[2].textContent = t.proc3_title;
            if (stepDescs[2] && t.proc3_desc) stepDescs[2].textContent = t.proc3_desc;
            if (stepTitles[3] && t.proc4_title) stepTitles[3].textContent = t.proc4_title;
            if (stepDescs[3] && t.proc4_desc) stepDescs[3].textContent = t.proc4_desc;
        }

        // Gallery
        var galSection = $('.gallery');
        if (galSection) {
            var galBadge = galSection.querySelector('.badge-text');
            if (galBadge && t.gal_badge) galBadge.textContent = t.gal_badge;

            var galTitle = galSection.querySelector('.section-title');
            if (galTitle && t.gal_title) galTitle.innerHTML = t.gal_title;

            var galDesc = galSection.querySelector('.section-desc');
            if (galDesc && t.gal_desc) galDesc.textContent = t.gal_desc;
        }

        // Testimonials
        var testSection = $('.testimonials');
        if (testSection) {
            var testBadge = testSection.querySelector('.badge-text');
            if (testBadge && t.test_badge) testBadge.textContent = t.test_badge;

            var testTitle = testSection.querySelector('.section-title');
            if (testTitle && t.test_title) testTitle.innerHTML = t.test_title;

            var testTexts = testSection.querySelectorAll('.testimonial-text');
            if (testTexts[0] && t.test1_text) testTexts[0].textContent = t.test1_text;
            if (testTexts[1] && t.test2_text) testTexts[1].textContent = t.test2_text;
            if (testTexts[2] && t.test3_text) testTexts[2].textContent = t.test3_text;
        }

        // CTA
        var ctaSection = $('.cta-section');
        if (ctaSection) {
            var ctaBadgeSpan = ctaSection.querySelector('.cta-badge span:last-child');
            if (ctaBadgeSpan && t.cta_badge) ctaBadgeSpan.textContent = t.cta_badge;

            var ctaTitle2 = ctaSection.querySelector('.cta-title');
            if (ctaTitle2 && t.cta_title) ctaTitle2.innerHTML = t.cta_title;

            var ctaDesc2 = ctaSection.querySelector('.cta-desc');
            if (ctaDesc2 && t.cta_desc) ctaDesc2.textContent = t.cta_desc;

            var ctaBtnText = ctaSection.querySelector('.btn-text');
            if (ctaBtnText && t.cta_btn) ctaBtnText.textContent = t.cta_btn;

            var trustItems = ctaSection.querySelectorAll('.trust-item span:last-child');
            if (trustItems[0] && t.trust_payment) trustItems[0].textContent = t.trust_payment;
            if (trustItems[1] && t.trust_support) trustItems[1].textContent = t.trust_support;
            if (trustItems[2] && t.trust_data) trustItems[2].textContent = t.trust_data;
        }

        // Modal
        var modalTitle = $('.modal-title');
        if (modalTitle && t.modal_title) modalTitle.textContent = t.modal_title;

        var labels = $$('.form-group label');
        if (labels[0] && t.modal_name) labels[0].textContent = t.modal_name;
        if (labels[1] && t.modal_email) labels[1].textContent = t.modal_email;
        if (labels[2] && t.modal_phone) labels[2].textContent = t.modal_phone;
        if (labels[3] && t.modal_package) labels[3].textContent = t.modal_package;
        if (labels[4] && t.modal_passengers) labels[4].textContent = t.modal_passengers;
        if (labels[5] && t.modal_message) labels[5].textContent = t.modal_message;

        var submitBtnText = $('.btn-submit .btn-text');
        if (submitBtnText && t.modal_submit) submitBtnText.textContent = t.modal_submit;

        // Modal select options
        var selectOptions = $$('#bookingForm select[name="package"] option');
        if (selectOptions[0] && t.modal_select) selectOptions[0].textContent = t.modal_select;
        if (selectOptions[1] && t.modal_pkg1) selectOptions[1].textContent = t.modal_pkg1;
        if (selectOptions[2] && t.modal_pkg2) selectOptions[2].textContent = t.modal_pkg2;
        if (selectOptions[3] && t.modal_pkg3) selectOptions[3].textContent = t.modal_pkg3;
        if (selectOptions[4] && t.modal_pkg_custom) selectOptions[4].textContent = t.modal_pkg_custom;

        // Modal placeholders
        var nameInput = document.getElementById('name');
        if (nameInput && t.modal_name_ph) nameInput.placeholder = t.modal_name_ph;
        var emailInput = document.getElementById('email');
        if (emailInput && t.modal_email_ph) emailInput.placeholder = t.modal_email_ph;
        var phoneInput = document.getElementById('phone');
        if (phoneInput && t.modal_phone_ph) phoneInput.placeholder = t.modal_phone_ph;
        var messageInput = document.getElementById('message');
        if (messageInput && t.modal_message_ph) messageInput.placeholder = t.modal_message_ph;

        // Destinations - locations (city/country) and tags
        var destLocations = $$('.destination-card .card-location');
        if (destLocations[0] && t.dest1_location) destLocations[0].textContent = t.dest1_location;
        if (destLocations[1] && t.dest2_location) destLocations[1].textContent = t.dest2_location;
        if (destLocations[2] && t.dest3_location) destLocations[2].textContent = t.dest3_location;
        if (destLocations[3] && t.dest4_location) destLocations[3].textContent = t.dest4_location;
        if (destLocations[4] && t.dest5_location) destLocations[4].textContent = t.dest5_location;
        if (destLocations[5] && t.dest6_location) destLocations[5].textContent = t.dest6_location;

        var destTags = $$('.destination-card .card-tag');
        if (destTags[0] && t.dest1_tag) destTags[0].textContent = t.dest1_tag;
        if (destTags[1] && t.dest2_tag) destTags[1].textContent = t.dest2_tag;
        if (destTags[2] && t.dest3_tag) destTags[2].textContent = t.dest3_tag;
        if (destTags[3] && t.dest4_tag) destTags[3].textContent = t.dest4_tag;
        if (destTags[4] && t.dest5_tag) destTags[4].textContent = t.dest5_tag;
        if (destTags[5] && t.dest6_tag) destTags[5].textContent = t.dest6_tag;

        // Packages - tags
        var pkg1Tags = $$('.package-card:nth-of-type(1) .package-tag');
        if (pkg1Tags[1] && t.pkg_tag_final_phase) pkg1Tags[1].textContent = t.pkg_tag_final_phase;
        var pkg2Tags = $$('.package-card:nth-of-type(2) .package-tag');
        if (pkg2Tags[1] && t.pkg_tag_opening) pkg2Tags[1].textContent = t.pkg_tag_opening;
        var pkg3Tags = $$('.package-card:nth-of-type(3) .package-tag');
        if (pkg3Tags[1] && t.pkg_tag_oitavas2) pkg3Tags[1].textContent = t.pkg_tag_oitavas2;

        // Packages - features
        var pkg1Features = $$('.package-card:nth-of-type(1) .package-feature span:last-child');
        if (pkg1Features[0] && t.pkg1_feat1) pkg1Features[0].textContent = t.pkg1_feat1;
        if (pkg1Features[1] && t.pkg1_feat2) pkg1Features[1].textContent = t.pkg1_feat2;
        if (pkg1Features[2] && t.pkg1_feat3) pkg1Features[2].textContent = t.pkg1_feat3;

        var pkg2Features = $$('.package-card:nth-of-type(2) .package-feature span:last-child');
        if (pkg2Features[0] && t.pkg2_feat1) pkg2Features[0].textContent = t.pkg2_feat1;
        if (pkg2Features[1] && t.pkg2_feat2) pkg2Features[1].textContent = t.pkg2_feat2;
        if (pkg2Features[2] && t.pkg2_feat3) pkg2Features[2].textContent = t.pkg2_feat3;

        var pkg3Features = $$('.package-card:nth-of-type(3) .package-feature span:last-child');
        if (pkg3Features[0] && t.pkg3_feat1) pkg3Features[0].textContent = t.pkg3_feat1;
        if (pkg3Features[1] && t.pkg3_feat2) pkg3Features[1].textContent = t.pkg3_feat2;
        if (pkg3Features[2] && t.pkg3_feat3) pkg3Features[2].textContent = t.pkg3_feat3;

        // Testimonials - roles
        var testRoles = $$('.testimonial-author .author-info p');
        if (testRoles[0] && t.test1_role) testRoles[0].textContent = t.test1_role;
        if (testRoles[1] && t.test2_role) testRoles[1].textContent = t.test2_role;
        if (testRoles[2] && t.test3_role) testRoles[2].textContent = t.test3_role;

        // Awards
        var awardTexts = $$('.award-item .award-text');
        if (awardTexts[0] && t.award1) awardTexts[0].textContent = t.award1;
        if (awardTexts[1] && t.award2) awardTexts[1].textContent = t.award2;
        if (awardTexts[2] && t.award3) awardTexts[2].textContent = t.award3;
        if (awardTexts[3] && t.award4) awardTexts[3].textContent = t.award4;
        if (awardTexts[4] && t.award5) awardTexts[4].textContent = t.award5;

        // Loader status text
        var loaderStatus = $('#loaderStatus');
        var loaderProgress = document.getElementById('loaderProgressBar');
        if (loaderStatus && t.loader_loading) {
            loaderStatus.textContent = t.loader_loading;
            loaderStatus.dataset.defaultText = t.loader_loading;
        }

        // Data-i18n generic processor
        $$('[data-i18n]').forEach(function(el) {
            var key = el.getAttribute('data-i18n');
            if (t[key] !== undefined) el.textContent = t[key];
        });

        // Data-i18n-placeholder generic processor
        $$('[data-i18n-placeholder]').forEach(function(el) {
            var key = el.getAttribute('data-i18n-placeholder');
            if (t[key] !== undefined) el.placeholder = t[key];
        });

        // Data-i18n-attr generic processor (for aria-label, alt, title, etc)
        $$('[data-i18n-attr]').forEach(function(el) {
            var attr = el.getAttribute('data-i18n-attr');
            var key = el.getAttribute('data-i18n-key');
            if (attr && key && t[key] !== undefined) el.setAttribute(attr, t[key]);
        });

        // Update html lang
        document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;

        // Update document title and meta description
        if (t.meta_title) document.title = t.meta_title;
        var metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && t.meta_description) metaDesc.setAttribute('content', t.meta_description);
    }

    function initLanguageSelector() {
        var selector = document.getElementById('langSelector');
        var btn = document.getElementById('langBtn');
        var desktopOptions = document.querySelectorAll('.lang-option');
        var mobileOptions = document.querySelectorAll('.mobile-lang-option');
        var langCurrent = document.querySelector('.lang-current');

        // Toggle dropdown
        if (btn && selector) {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                selector.classList.toggle('open');
            });

            document.addEventListener('click', function(e) {
                if (!selector.contains(e.target)) {
                    selector.classList.remove('open');
                }
            });
        }

        // Select language
        function selectLang(lang) {
            desktopOptions.forEach(function(o) { o.classList.remove('active'); });
            mobileOptions.forEach(function(o) { o.classList.remove('active'); });

            var desktopOpt = document.querySelector('.lang-option[data-lang="' + lang + '"]');
            if (desktopOpt) desktopOpt.classList.add('active');

            var mobileOpt = document.querySelector('.mobile-lang-option[data-lang="' + lang + '"]');
            if (mobileOpt) mobileOpt.classList.add('active');

            if (langCurrent) langCurrent.textContent = lang.toUpperCase();

            applyTranslation(lang);
            localStorage.setItem('wct2026_lang', lang);
            if (selector) selector.classList.remove('open');

            var t = window.TRANSLATIONS && TRANSLATIONS[lang];
            showNotification(t && t.notification_lang ? t.notification_lang : 'Language changed!');
        }

        desktopOptions.forEach(function(option) {
            option.addEventListener('click', function(e) {
                e.preventDefault();
                selectLang(option.getAttribute('data-lang'));
            });
        });

        mobileOptions.forEach(function(option) {
            option.addEventListener('click', function(e) {
                e.preventDefault();
                selectLang(option.getAttribute('data-lang'));
            });
        });

        // Load saved
        var savedLang = localStorage.getItem('wct2026_lang') || 'pt';

        desktopOptions.forEach(function(o) { o.classList.remove('active'); });
        mobileOptions.forEach(function(o) { o.classList.remove('active'); });

        var savedDesktop = document.querySelector('.lang-option[data-lang="' + savedLang + '"]');
        if (savedDesktop) savedDesktop.classList.add('active');

        var savedMobile = document.querySelector('.mobile-lang-option[data-lang="' + savedLang + '"]');
        if (savedMobile) savedMobile.classList.add('active');

        if (langCurrent) langCurrent.textContent = savedLang.toUpperCase();

        if (savedLang !== 'pt') {
            applyTranslation(savedLang);
        }
    }

    /* ============ MODAL ============ */
    function initModal() {
        var modal = $('#bookingModal');
        var form = $('#bookingForm');

        // Preset select helpers
        function preselectPackage(packageKey) {
            if (!form || !packageKey) return;
            var select = form.querySelector('select[name="package"]');
            if (!select) return;
            var option = select.querySelector('option[value="' + packageKey + '"]');
            if (option) select.value = packageKey;
        }

        // Open modal: optionally pre-select package from data-package attribute
        $$('.open-modal').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                if (modal) {
                    clearFormErrors(form);
                    preselectPackage(btn.getAttribute('data-package'));
                    modal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        $$('.modal-close, .modal-overlay-full').forEach(function(el) {
            el.addEventListener('click', function(e) {
                if (e.target === el) closeModal();
            });
        });

        // Live validation: clear error on input
        if (form) {
            $$('input, select, textarea', form).forEach(function(field) {
                field.addEventListener('input', function() {
                    clearFieldError(form, field.name);
                });
                field.addEventListener('change', function() {
                    clearFieldError(form, field.name);
                });
            });
        }

        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                if (!validateBookingForm(form)) return;

                var btn = form.querySelector('.btn-submit');
                var btnText = btn ? btn.querySelector('.btn-text') : null;
                if (btn) {
                    var t = window.TRANSLATIONS && TRANSLATIONS[currentLang()] || {};
                    var orig = btn.innerHTML;
                    btn.innerHTML = '<span class="btn-text">' + (t.modal_submitting || 'Enviando...') + '</span>';
                    btn.disabled = true;

                    setTimeout(function() {
                        btn.innerHTML = '<span class="btn-text">' + (t.modal_sent || 'Enviado!') + '</span>';
                        setTimeout(function() {
                            closeModal();
                            btn.innerHTML = orig;
                            btn.disabled = false;
                            showNotification(t.notification_success || 'Reserva solicitada com sucesso!');
                        }, 800);
                    }, 1200);
                }
            });
        }

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeModal();
                closeLightbox();
            }
        });
    }

    function closeModal() {
        var modal = $('#bookingModal');
        var form = $('#bookingForm');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
        if (form) {
            form.reset();
            clearFormErrors(form);
        }
    }

    /* ============ FORM VALIDATION ============ */
    function validateBookingForm(form) {
        clearFormErrors(form);

        var t = window.TRANSLATIONS && TRANSLATIONS[currentLang()] || {};

        var name = (form.querySelector('[name="name"]') || {}).value || '';
        var email = (form.querySelector('[name="email"]') || {}).value || '';
        var phone = (form.querySelector('[name="phone"]') || {}).value || '';
        var pkg = (form.querySelector('[name="package"]') || {}).value || '';
        var passengers = (form.querySelector('[name="passengers"]') || {}).value || '';

        var hasError = false;

        if (!name.trim()) {
            setFieldError(form, 'name', t.error_name_required || 'Por favor, informe seu nome completo.');
            hasError = true;
        } else if (name.trim().length < 3) {
            setFieldError(form, 'name', t.error_name_short || 'Nome muito curto.');
            hasError = true;
        }

        var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim()) {
            setFieldError(form, 'email', t.error_email_required || 'Por favor, informe seu e-mail.');
            hasError = true;
        } else if (!emailRe.test(email.trim())) {
            setFieldError(form, 'email', t.error_email_invalid || 'E-mail inválido.');
            hasError = true;
        }

        if (phone.trim()) {
            var digits = phone.replace(/\D/g, '');
            if (digits.length < 10 || digits.length > 11) {
                setFieldError(form, 'phone', t.error_phone_invalid || 'Telefone inválido.');
                hasError = true;
            }
        }

        if (!pkg) {
            setFieldError(form, 'package', t.error_package_required || 'Selecione um pacote.');
            hasError = true;
        }

        if (!passengers) {
            setFieldError(form, 'passengers', t.error_passengers_required || 'Informe o número de passageiros.');
            hasError = true;
        } else if (parseInt(passengers, 10) < 1) {
            setFieldError(form, 'passengers', t.error_passengers_min || 'Número de passageiros deve ser ao menos 1.');
            hasError = true;
        }

        if (hasError) {
            var firstError = form.querySelector('.has-error input, .has-error select, .has-error textarea');
            if (firstError) firstError.focus();
        }

        return !hasError;
    }

    function currentLang() {
        try { return localStorage.getItem('wct2026_lang') || 'pt'; }
        catch (e) { return 'pt'; }
    }

    function currentLocale() {
        var lang = currentLang();
        if (lang === 'pt') return 'pt-BR';
        if (lang === 'en') return 'en-US';
        if (lang === 'es') return 'es-ES';
        if (lang === 'fr') return 'fr-FR';
        if (lang === 'de') return 'de-DE';
        if (lang === 'it') return 'it-IT';
        if (lang === 'ja') return 'ja-JP';
        if (lang === 'zh') return 'zh-CN';
        return 'en-US';
    }

    function setFieldError(form, fieldName, message) {
        var field = form.querySelector('[name="' + fieldName + '"]');
        if (!field) return;
        var group = field.closest('.form-group');
        if (!group) return;
        group.classList.add('has-error');

        // Create or update error span
        var error = group.querySelector('.input-error');
        if (!error) {
            error = document.createElement('span');
            error.className = 'input-error';
            group.appendChild(error);
        }
        error.textContent = message;
    }

    function clearFieldError(form, fieldName) {
        if (!form || !fieldName) return;
        var field = form.querySelector('[name="' + fieldName + '"]');
        if (!field) return;
        var group = field.closest('.form-group');
        if (!group) return;
        group.classList.remove('has-error');
        var error = group.querySelector('.input-error');
        if (error) error.textContent = '';
    }

    function clearFormErrors(form) {
        if (!form) return;
        $$('.form-group.has-error', form).forEach(function(g) {
            g.classList.remove('has-error');
        });
        $$('.input-error', form).forEach(function(e) { e.textContent = ''; });
    }

    /* ============ LIGHTBOX ============ */
    function initLightbox() {
        var lb = $('#lightbox');
        if (!lb) return;

        var img = $('#lightboxImg');
        var caption = $('#lightboxCaption');

        $$('.gallery-item').forEach(function(item) {
            item.addEventListener('click', function() {
                var i = item.querySelector('img');
                var c = item.querySelector('.gallery-location');
                if (i && img) {
                    img.src = i.src.replace('w=800', 'w=1600');
                    if (caption && c) caption.textContent = c.textContent;
                    lb.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        $$('.lightbox-close, .lightbox').forEach(function(el) {
            el.addEventListener('click', function(e) {
                if (e.target === el || el.classList.contains('lightbox-close')) {
                    closeLightbox();
                }
            });
        });
    }

    function closeLightbox() {
        var lb = $('#lightbox');
        if (lb) {
            lb.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    /* ============ BACK TO TOP ============ */
    function initBackToTop() {
        var btn = $('#backToTop');
        if (!btn) return;

        if (window.gsap) {
            ScrollTrigger.create({
                trigger: document.body,
                start: 'top -400px',
                onEnter: function() { btn.classList.add('visible'); },
                onLeaveBack: function() { btn.classList.remove('visible'); }
            });
        } else {
            var ticking = false;
            window.addEventListener('scroll', function() {
                if (!ticking) {
                    requestAnimationFrame(function() {
                        if (window.scrollY > 400) {
                            btn.classList.add('visible');
                        } else {
                            btn.classList.remove('visible');
                        }
                        ticking = false;
                    });
                    ticking = true;
                }
            }, { passive: true });
        }

        btn.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        });
    }

    /* ============ NOTIFICATION ============ */
    function showNotification(msg) {
        var existing = $('.notification');
        if (existing) existing.remove();

        var n = document.createElement('div');
        n.className = 'notification';
        n.textContent = msg;
        Object.assign(n.style, {
            position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%) translateY(100px)',
            padding: '14px 24px', background: 'rgba(212, 165, 116, 0.95)', color: '#0A0A0B',
            fontSize: '0.9rem', fontWeight: '500', borderRadius: '12px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)', zIndex: '9999', opacity: '0',
            transition: 'all 0.3s', maxWidth: '90vw'
        });

        document.body.appendChild(n);

        if (window.gsap) {
            gsap.set(n, { xPercent: -50, y: 100, opacity: 0 });
            gsap.to(n, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' });
            gsap.to(n, { y: 100, opacity: 0, duration: 0.3, delay: 3.5, onComplete: function() { n.remove(); } });
        } else {
            requestAnimationFrame(function() {
                n.style.transform = 'translateX(-50%) translateY(0)';
                n.style.opacity = '1';
            });
            setTimeout(function() {
                n.style.transform = 'translateX(-50%) translateY(100px)';
                n.style.opacity = '0';
                setTimeout(function() { n.remove(); }, 300);
            }, 3500);
        }
    }

    /* ============ MARQUEE ============ */
    function initMarquee() {
        var track = $('.marquee-track');
        if (!track) return;
        track.addEventListener('mouseenter', function() { track.style.animationPlayState = 'paused'; });
        track.addEventListener('mouseleave', function() { track.style.animationPlayState = 'running'; });
    }

    /* ============ INIT ============ */
    function init() {
        initLoader();

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', onReady);
        } else {
            onReady();
        }
    }

    function onReady() {
        initCursor();
        initNav();
        initGSAPAnimations();
        initCounters();
        initSmoothScroll();
        initLanguageSelector();
        initModal();
        initLightbox();
        initBackToTop();
        initMarquee();
        document.body.classList.add('loaded');
    }

    init();
})();
