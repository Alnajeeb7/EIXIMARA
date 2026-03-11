document.addEventListener('DOMContentLoaded', () => {
    // --- UTILS ---
    const select = (el) => document.querySelector(el);
    const selectAll = (el) => document.querySelectorAll(el);

    // --- LENIS SMOOTH SCROLL ---
    const lenis = new Lenis({
        duration: 1.8,
        easing: (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.9,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', ScrollTrigger.update);

    // --- LOADER ---
    const loader = select('.loader');
    const heroVideo = select('#hero-video');

    setTimeout(() => {
        gsap.to(loader, {
            opacity: 0,
            duration: 0.8,
            ease: 'power2.inOut',
            onComplete: () => {
                loader.style.display = 'none';
                if (heroVideo) {
                    heroVideo.play().then(() => {
                        heroVideo.classList.add('visible');
                        setTimeout(() => {
                            heroVideo.classList.add('bg-mode');
                            startHeroTypewriter();
                            initHeroParallaxLayers();
                        }, 2000);
                    }).catch(() => {
                        startHeroTypewriter();
                        initHeroParallaxLayers();
                    });
                } else {
                    startHeroTypewriter();
                    initHeroParallaxLayers();
                }
            }
        });
    }, 1500);

    // --- HERO TYPEWRITER ---
    const startHeroTypewriter = () => {
        const lines = selectAll('.hero-title .line');
        lines.forEach(line => {
            const text = line.innerText;
            line.setAttribute('data-text', text);
            line.innerText = '';
        });

        let lineIndex = 0;
        const typeLine = () => {
            if (lineIndex >= lines.length) {
                gsap.to('.hero-content .reveal', {
                    opacity: 1, y: 0, stagger: 0.2, duration: 1, ease: 'expo.out',
                    onStart: () => { selectAll('.hero-content .reveal').forEach(el => el.classList.add('active')); }
                });
                return;
            }
            const line = lines[lineIndex];
            const fullText = line.getAttribute('data-text');
            let charIndex = 0;
            line.classList.add('typing');
            const interval = setInterval(() => {
                line.innerText += fullText[charIndex];
                charIndex++;
                if (charIndex >= fullText.length) {
                    clearInterval(interval);
                    line.classList.remove('typing');
                    lineIndex++;
                    setTimeout(typeLine, 300);
                }
            }, 55);
        };
        typeLine();
    };

    // --- CINEMATIC HERO PARALLAX LAYERS ---
    const initHeroParallaxLayers = () => {
        // Floating orbs parallax on mouse move
        const hero = select('.hero');
        if (!hero) return;

        document.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 2;
            const y = (e.clientY / window.innerHeight - 0.5) * 2;

            gsap.to('.hero-orb-1', { x: x * 40, y: y * 30, duration: 2, ease: 'power2.out' });
            gsap.to('.hero-orb-2', { x: x * -25, y: y * -20, duration: 2.5, ease: 'power2.out' });
            gsap.to('.hero-orb-3', { x: x * 60, y: y * -40, duration: 3, ease: 'power2.out' });
            gsap.to('.parallax-grid', { x: x * 15, y: y * 10, duration: 3, ease: 'power1.out' });
        });

        // Hero content depth on scroll
        gsap.to('.hero-content', {
            y: -120,
            scale: 0.96,
            opacity: 0.4,
            ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        });

        gsap.to('.hero-orb-1', {
            y: -200, scale: 1.3, opacity: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.5 }
        });
        gsap.to('.hero-orb-2', {
            y: -100, x: 80, opacity: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 2 }
        });
        gsap.to('.parallax-grid', {
            y: -80,
            ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        });
        gsap.to('.floating-badge', {
            y: -60,
            ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        });
    };

    // --- LIQUID CURSOR & MAGNETIC ---
    const cursorDot = select('.cursor-dot');
    const cursorRing = select('.cursor-ring');

    if (!cursorDot || !cursorRing) { console.warn('Cursor elements not found'); return; }

    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let dotX = mouseX, dotY = mouseY, ringX = mouseX, ringY = mouseY;

    document.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; });

    let ringRotation = 0;
    const animateCursor = () => {
        const dotEasing = 0.22, ringEasing = 0.1;
        const oldRingX = ringX, oldRingY = ringY;
        dotX += (mouseX - dotX) * dotEasing;
        dotY += (mouseY - dotY) * dotEasing;
        ringX += (mouseX - ringX) * ringEasing;
        ringY += (mouseY - ringY) * ringEasing;
        const vx = ringX - oldRingX, vy = ringY - oldRingY;
        ringRotation += Math.sqrt(vx * vx + vy * vy) * 0.5;
        cursorDot.style.transform = `translate(-50%,-50%) translate(${dotX}px,${dotY}px) rotate(${ringRotation * -0.5}deg)`;
        cursorRing.style.transform = `translate(-50%,-50%) translate(${ringX}px,${ringY}px) rotate(${ringRotation}deg)`;
        requestAnimationFrame(animateCursor);
    };
    animateCursor();
    cursorDot.style.left = '0'; cursorDot.style.top = '0';
    cursorRing.style.left = '0'; cursorRing.style.top = '0';

    const magneticElements = selectAll('a, button, .flip-card, .work-card, .nav-link, .logo, .btn, .philosophy-card, .standard-card, .blog-card');
    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(el, { x: x * 0.25, y: y * 0.25, duration: 0.4, ease: 'power2.out' });
            cursorRing.classList.add('active');
            cursorDot.style.backgroundColor = 'var(--primary-accent)';
        });
        el.addEventListener('mouseleave', () => {
            gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.3)' });
            cursorRing.classList.remove('active');
            cursorDot.style.backgroundColor = '#fff';
        });
    });

    // --- SPLIT TEXT SECTION TITLES ---
    const splitAndAnimateTitles = () => {
        selectAll('.section-title').forEach(title => {
            // Don't re-split if already done
            if (title.dataset.split) return;
            title.dataset.split = 'true';

            const html = title.innerHTML;
            // Wrap each non-tag char in a span
            const wrapped = html.replace(/(?![^<]*>)([a-zA-Z0-9 :./\\!@#$%^&*()_+,\-=])/g, '<span class="char">$1</span>');
            title.innerHTML = wrapped;

            const chars = title.querySelectorAll('.char');
            gsap.fromTo(chars,
                { opacity: 0, y: 60, rotateX: -60 },
                {
                    opacity: 1, y: 0, rotateX: 0,
                    stagger: 0.025,
                    duration: 0.9,
                    ease: 'expo.out',
                    scrollTrigger: {
                        trigger: title,
                        start: 'top 85%',
                        toggleActions: 'play none none none'
                    }
                }
            );
        });
    };
    splitAndAnimateTitles();

    // --- DEEP MULTI-LAYER PARALLAX ---
    // Section backgrounds
    selectAll('.philosophy, .standards, .services-teaser, .culture, .blog, .contact, .work, .stats, .global-operation').forEach(section => {
        gsap.fromTo(section,
            { backgroundPositionY: '0%' },
            {
                backgroundPositionY: '100%',
                ease: 'none',
                scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 }
            }
        );
    });

    // Section titles deep float
    selectAll('.section-title').forEach(title => {
        gsap.to(title, {
            y: -60,
            ease: 'none',
            scrollTrigger: { trigger: title, start: 'top bottom', end: 'bottom top', scrub: 1.2 }
        });
    });

    // Philosophy cards staggered parallax
    const philCards = selectAll('.philosophy-card');
    philCards.forEach((card, i) => {
        const depth = (i % 3 === 0) ? -50 : (i % 3 === 1) ? -30 : -40;
        gsap.to(card, {
            y: depth,
            ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 1 + i * 0.1 }
        });
    });

    // Standard cards
    selectAll('.standard-card').forEach((card, i) => {
        gsap.to(card, {
            y: -35 - i * 10,
            ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 1.2 }
        });
    });

    // Work cards 3D perspective scroll
    selectAll('.work-card').forEach((card, i) => {
        gsap.fromTo(card,
            { rotateY: i % 2 === 0 ? -8 : 8, scale: 0.95, opacity: 0 },
            {
                rotateY: 0, scale: 1, opacity: 1,
                ease: 'power3.out',
                scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none none' }
            }
        );
        gsap.to(card, {
            y: -40,
            ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 1.2 }
        });
    });

    // Blog cards wave reveal
    selectAll('.blog-card').forEach((card, i) => {
        gsap.fromTo(card,
            { opacity: 0, y: 80, scale: 0.95 },
            {
                opacity: 1, y: 0, scale: 1,
                duration: 1,
                ease: 'expo.out',
                delay: i * 0.12,
                scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' }
            }
        );
    });

    // Asymmetrical blocks horizontal parallax
    selectAll('.asymmetrical-block').forEach((block, i) => {
        gsap.fromTo(block,
            { x: -60, opacity: 0 },
            {
                x: 0, opacity: 1, duration: 1.2, ease: 'expo.out',
                scrollTrigger: { trigger: block, start: 'top 85%', toggleActions: 'play none none none' }
            }
        );
        gsap.to(block, {
            y: -45,
            ease: 'none',
            scrollTrigger: { trigger: block, start: 'top bottom', end: 'bottom top', scrub: 1.3 }
        });
    });

    // Stat items parallax
    selectAll('.stat-item').forEach((item, i) => {
        gsap.to(item, {
            y: -20 - i * 8,
            ease: 'none',
            scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: 1 }
        });
    });

    // --- CARD 3D TILT EFFECT ---
    const tiltCards = selectAll('.philosophy-card, .standard-card, .blog-card, .work-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            gsap.to(card, {
                rotateY: x * 14,
                rotateX: -y * 14,
                transformPerspective: 800,
                duration: 0.3,
                ease: 'power2.out',
                overwrite: 'auto'
            });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateY: 0, rotateX: 0,
                duration: 0.8, ease: 'elastic.out(1, 0.3)',
                overwrite: 'auto'
            });
        });
    });

    // --- FLOATING DECORATIVE ELEMENTS PARALLAX ---
    selectAll('.deco-orb').forEach((orb, i) => {
        const speed = 0.5 + i * 0.3;
        gsap.to(orb, {
            y: -(100 + i * 60),
            ease: 'none',
            scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: speed }
        });
    });

    // --- REVEAL ON SCROLL ---
    const reveals = selectAll('.reveal');
    reveals.forEach(el => {
        gsap.fromTo(el,
            { opacity: 0, y: 80 },
            {
                opacity: 1, y: 0, duration: 1.4, ease: 'power4.out',
                scrollTrigger: {
                    trigger: el, start: 'top 88%',
                    onEnter: () => {
                        el.classList.add('active');
                        if (el.classList.contains('stats-grid')) startCounters();
                    }
                }
            }
        );
    });

    // --- SECTION BORDER LINE REVEAL ---
    selectAll('.section-line').forEach(line => {
        gsap.fromTo(line, { scaleX: 0 }, {
            scaleX: 1, duration: 1.5, ease: 'expo.out',
            scrollTrigger: { trigger: line, start: 'top 85%', toggleActions: 'play none none none' }
        });
    });

    // --- NAVBAR ---
    const navbar = select('#navbar');
    lenis.on('scroll', (e) => {
        navbar.classList.toggle('shrunk', e.scroll > 50);
    });

    // --- MOBILE MENU ---
    const hamburger = select('#hamburger');
    const navMenu = select('#nav-menu');
    const navLinks = selectAll('.nav-link');
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // --- HERO PARTICLES (CANVAS) ---
    const canvas = select('#hero-particles');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        const resizeCanvas = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        class Particle {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 1.8 + 0.2;
                this.speedX = (Math.random() - 0.5) * 0.25;
                this.speedY = (Math.random() - 0.5) * 0.25;
                this.opacity = Math.random() * 0.25 + 0.05;
                this.pulse = Math.random() * Math.PI * 2;
            }
            update() {
                this.x += this.speedX; this.y += this.speedY;
                this.pulse += 0.02;
                if (this.x < 0) this.x = canvas.width;
                if (this.x > canvas.width) this.x = 0;
                if (this.y < 0) this.y = canvas.height;
                if (this.y > canvas.height) this.y = 0;
            }
            draw() {
                const alpha = this.opacity * (0.7 + 0.3 * Math.sin(this.pulse));
                ctx.fillStyle = `rgba(0, 255, 204, ${alpha})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const initParticles = () => {
            particles = [];
            const count = Math.min(Math.floor(window.innerWidth / 8), 180);
            for (let i = 0; i < count; i++) particles.push(new Particle());
        };
        initParticles();
        window.addEventListener('resize', initParticles);

        const animateParticles = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            // Draw connection lines
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 100) {
                        ctx.strokeStyle = `rgba(0, 255, 204, ${0.05 * (1 - dist / 100)})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            particles.forEach(p => { p.update(); p.draw(); });
            requestAnimationFrame(animateParticles);
        };
        animateParticles();
    }

    // --- STATS COUNTERS ---
    const startCounters = () => {
        selectAll('.stat-number').forEach(num => {
            const target = +num.getAttribute('data-target');
            gsap.to(num, { innerText: target, duration: 2.5, snap: { innerText: 1 }, ease: 'expo.out' });
        });
    };

    // Trigger counters when stats section enters view
    ScrollTrigger.create({
        trigger: '.stats',
        start: 'top 80%',
        onEnter: startCounters
    });

    // --- LOGO GLITCH ---
    const logo = select('.logo');
    if (logo) {
        logo.addEventListener('mouseenter', () => {
            logo.classList.add('glitch');
            setTimeout(() => logo.classList.remove('glitch'), 400);
        });
    }

    // --- PAGE TRANSITIONS ---
    const transitionOverlay = select('.page-transition');
    const performPageTransition = (url) => {
        transitionOverlay.classList.add('active');
        setTimeout(() => { window.location.href = url; }, 800);
    };

    selectAll('a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href) return;
            if (href.startsWith('#')) {
                e.preventDefault();
                if (href === '#') return;
                const target = select(href);
                if (target) lenis.scrollTo(target, { offset: -navbar.offsetHeight });
            } else if (!href.startsWith('http') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
                e.preventDefault();
                performPageTransition(href);
            }
        });
    });

    // --- GRADIENT MESH SCROLL SHIFT ---
    const meshBg = select('.mesh-background');
    if (meshBg) {
        lenis.on('scroll', (e) => {
            const progress = e.progress;
            const hue1 = 160 + progress * 40;
            const hue2 = 200 + progress * -30;
            meshBg.style.background = `
                radial-gradient(ellipse at 20% ${20 + progress * 30}%, hsla(${hue1}, 100%, 50%, 0.07) 0%, transparent 60%),
                radial-gradient(ellipse at 80% ${70 - progress * 30}%, hsla(${hue2}, 100%, 60%, 0.05) 0%, transparent 60%),
                radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 0%, rgba(8,10,12,1) 100%)
            `;
        });
    }

    // --- MARQUEE SPEED ON SCROLL ---
    const marquee = select('.marquee');
    if (marquee) {
        let lastScroll = 0;
        lenis.on('scroll', (e) => {
            const velocity = Math.abs(e.velocity);
            const duration = Math.max(8, 40 - velocity * 4);
            marquee.style.animationDuration = `${duration}s`;
            lastScroll = e.scroll;
        });
    }

    // --- OVERLINE STAGGER ENTRY ---
    selectAll('.overline').forEach(el => {
        gsap.fromTo(el,
            { opacity: 0, x: -30, letterSpacing: '0.5em' },
            {
                opacity: 1, x: 0, letterSpacing: '0.2em',
                duration: 1, ease: 'expo.out',
                scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' }
            }
        );
    });

    // --- TECH PILL STAGGER ---
    selectAll('.tech-stack-container').forEach(container => {
        const pills = container.querySelectorAll('.tech-pill');
        gsap.fromTo(pills,
            { opacity: 0, y: 20, scale: 0.85 },
            {
                opacity: 1, y: 0, scale: 1,
                stagger: 0.08,
                duration: 0.6,
                ease: 'back.out(1.7)',
                scrollTrigger: { trigger: container, start: 'top 85%', toggleActions: 'play none none none' }
            }
        );
    });

    // --- FOOTER PARALLAX ---
    gsap.to('.footer', {
        y: -40,
        ease: 'none',
        scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 1 }
    });
});
