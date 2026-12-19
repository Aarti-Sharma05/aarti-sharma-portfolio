// Add Intersection Observer for scroll animations
document.addEventListener('DOMContentLoaded', () => {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Stop observing once visible
            }
        });
    }, observerOptions);

    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        observer.observe(section);
    });

    // Active nav link tracking on scroll
    const navSectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navSectionLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }, { rootMargin: '-35% 0px -55% 0px' });

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    // VoiceQuik stat tiles count-up animation on scroll
    const countEls = document.querySelectorAll('.vq-count');
    if (countEls.length > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const countObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-target'), 10);
                const duration = 900;
                const start = performance.now();
                const step = (now) => {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = Math.round(eased * target);
                    if (progress < 1) {
                        requestAnimationFrame(step);
                    } else {
                        el.textContent = target;
                    }
                };
                requestAnimationFrame(step);
                obs.unobserve(el);
            });
        }, { threshold: 0.35 });
        countEls.forEach(el => countObserver.observe(el));
    }

    // Custom lime cursor ring + center dot
    if (window.matchMedia('(pointer: fine)').matches) {
        const ring = document.createElement('div');
        const dot = document.createElement('div');
        ring.className = 'custom-cursor-ring';
        dot.className = 'custom-cursor-dot';
        ring.setAttribute('aria-hidden', 'true');
        dot.setAttribute('aria-hidden', 'true');
        document.body.appendChild(ring);
        document.body.appendChild(dot);

        document.addEventListener('mousemove', (e) => {
            ring.style.left = `${e.clientX}px`;
            ring.style.top = `${e.clientY}px`;
            dot.style.left = `${e.clientX}px`;
            dot.style.top = `${e.clientY}px`;
            ring.classList.add('is-visible');
            dot.classList.add('is-visible');
        });

        document.addEventListener('mouseleave', () => {
            ring.classList.remove('is-visible');
            dot.classList.remove('is-visible');
        });

        const interactiveSelector = 'a, button, summary, input, textarea, [role="button"]';
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest(interactiveSelector)) {
                ring.classList.add('is-hover');
            }
        });
        document.addEventListener('mouseout', (e) => {
            if (e.target.closest(interactiveSelector)) {
                ring.classList.remove('is-hover');
            }
        });
    }

    // Typing animation for the name
    const nameElement = document.querySelector('.typing-text');
    if (nameElement) {
        const text = nameElement.getAttribute('data-text');
        nameElement.textContent = '';
        let i = 0;
        setTimeout(() => {
            const typeWriter = setInterval(() => {
                if (i < text.length) {
                    nameElement.textContent += text.charAt(i);
                    i++;
                } else {
                    clearInterval(typeWriter);
                }
            }, 100);
        }, 600); // Wait for section fade in
    }

    // Hamburger menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when a link is clicked
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // AJAX Form Submission for Web3Forms
    const contactForm = document.getElementById('portfolio-contact-form');
    const successMessage = document.getElementById('contact-success');

    if (contactForm && successMessage) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const button = document.getElementById('submit-btn');
            const originalText = button.textContent;

            button.disabled = true;
            button.textContent = 'Sending...';

            const formData = new FormData(form);
            const object = Object.fromEntries(formData);
            const json = JSON.stringify(object);

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: json
                });

                const result = await response.json();

                if (response.status === 200) {
                    // Hide form and show success message
                    form.style.display = 'none';
                    successMessage.style.display = 'block';
                    successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    throw new Error(result.message || 'Form submission failed');
                }
            } catch (error) {
                button.disabled = false;
                button.textContent = originalText;
                console.error('Form Error:', error);
                alert('Oops! There was a problem sending your message. Please try again.');
            }
        });
    }
});

// Skills Board Curved Connectors + Traveling Glow Dots
document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('skills-board');
    const svg = document.getElementById('skills-connectors');
    const centerCard = document.getElementById('python-center-card');
    if (!board || !svg || !centerCard) return;

    const drawConnectors = () => {
        svg.querySelectorAll('.sk-conn-path, .sk-conn-dot').forEach(el => el.remove());
        if (window.innerWidth <= 900) return;

        const boardRect = board.getBoundingClientRect();
        const cRect = centerCard.getBoundingClientRect();
        const cx = cRect.left - boardRect.left + cRect.width / 2;
        const cy = cRect.top - boardRect.top + cRect.height / 2;

        const groups = board.querySelectorAll('.skill-group');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        groups.forEach((group, idx) => {
            const gRect = group.getBoundingClientRect();
            const isLeft = gRect.left + gRect.width / 2 < cx;
            const startX = isLeft ? gRect.right - boardRect.left + 6 : gRect.left - boardRect.left - 6;
            const startY = gRect.top - boardRect.top + gRect.height / 2;
            const endX = isLeft ? cRect.left - boardRect.left - 6 : cRect.right - boardRect.left + 6;
            const endY = cy;

            const midX = (startX + endX) / 2;
            const d = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;

            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', 'rgba(183, 243, 107, 0.28)');
            path.setAttribute('stroke-width', '1.25');
            path.setAttribute('marker-end', 'url(#sk-arrow)');
            path.classList.add('sk-conn-path');
            svg.appendChild(path);

            if (!reduced) {
                const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                dot.setAttribute('r', '2.5');
                dot.setAttribute('fill', '#b7f36b');
                dot.classList.add('sk-conn-dot');

                const anim = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
                anim.setAttribute('dur', `${3.2 + (idx % 3) * 0.6}s`);
                anim.setAttribute('repeatCount', 'indefinite');
                anim.setAttribute('path', d);
                dot.appendChild(anim);
                svg.appendChild(dot);
            }
        });
    };

    drawConnectors();
    window.addEventListener('resize', drawConnectors);
});

// Copy email to clipboard in Contact section
document.addEventListener('DOMContentLoaded', () => {
    const copyBtn = document.getElementById('copy-email-btn');
    if (!copyBtn) return;

    copyBtn.addEventListener('click', async () => {
        const email = copyBtn.getAttribute('data-email');
        try {
            await navigator.clipboard.writeText(email);
            copyBtn.textContent = 'Copied';
            setTimeout(() => {
                copyBtn.textContent = 'Copy';
            }, 2000);
        } catch {
            copyBtn.textContent = 'Copied';
        }
    });
});

// Skills logo error fallback to monogram badge
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#skills .skill-logo').forEach((img) => {
        img.addEventListener('error', () => {
            const chip = img.closest('.skill-chip');
            const label = chip ? chip.textContent.trim() : '';
            const badge = document.createElement('span');
            badge.className = 'skill-monogram';
            badge.textContent = label ? label.charAt(0).toUpperCase() : '?';
            img.replaceWith(badge);
        }, { once: true });
    });
});
