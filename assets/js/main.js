const toggle = document.getElementById("mobileToggle");
const menu = document.getElementById("mobileDropdown");

const servicesBtn = document.getElementById("mobileServicesBtn");
const servicesMenu = document.getElementById("mobileServicesMenu");

/* Existing toggles */
toggle.addEventListener("click", () => {
    menu.classList.toggle("open");
});

servicesBtn.addEventListener("click", () => {

    servicesMenu.classList.toggle("open");

    const icon = servicesBtn.querySelector("span");

    if (servicesMenu.classList.contains("open")) {
        icon.innerHTML = "−";
    } else {
        icon.innerHTML = "+";
    }

});


/* NEW: Auto close mobile menu on desktop */
function closeMobileMenu() {

    menu.classList.remove("open");

    servicesMenu.classList.remove("open");

    const icon = servicesBtn.querySelector("span");
    if(icon){
      icon.innerHTML = "+";
    }

}

/* When viewport switches to desktop */
window.addEventListener("resize", function(){

    if(window.innerWidth >= 1200){
        closeMobileMenu();
    }

});


/* Optional extra safeguard on page load */
if(window.innerWidth >= 1200){
   closeMobileMenu();
}

// ── 1. LENIS SMOOTH SCROLL — Initialize FIRST ──────────────────────────────
function initLenis() {
		const lenis = new Lenis({
				duration: 1.4,
				easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
				orientation: 'vertical',
				gestureOrientation: 'vertical',
				smoothWheel: true,
				smoothTouch: false,
				touchMultiplier: 2,
				infinite: false,
		});

		function raf(time) {
				lenis.raf(time);
				requestAnimationFrame(raf);
		}
		requestAnimationFrame(raf);

		document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
				anchor.addEventListener('click', (e) => {
						const targetId = anchor.getAttribute('href');
						if (targetId === '#' || targetId === '#navbarNav') return; // Ignore BS5 toggle clicks
						e.preventDefault();
						const target = document.querySelector(targetId);
						if (target) {
								// Close mobile menu if open
								const navbarCollapse = document.getElementById('navbarNav');
								if (navbarCollapse.classList.contains('show')) {
										const bsCollapse = new bootstrap.Collapse(navbarCollapse, {toggle: false});
										bsCollapse.hide();
								}
								
								lenis.scrollTo(target, {
										offset: -80,
										duration: 1.4,
										easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
								});
						}
				});
		});

		window.lenisInstance = lenis;
		return lenis;
}

// ── 2. NAVBAR SCROLL EFFECT ────────────────────────────────────────────────
function initNavbar(){

    const navbar = document.querySelector('#navbar');

    if(!navbar || !window.lenisInstance) return;
		
    // Navbar shrink on scroll
    window.lenisInstance.on('scroll', ({scroll}) => {

        if(scroll > 80){
            navbar.classList.add('scrolled');
        } else{
            navbar.classList.remove('scrolled');
        }
    });

    const isHomePage =
        window.location.pathname.includes('index.html') ||
        window.location.pathname === '/' ||
        window.location.pathname.endsWith('/');
    if(!isHomePage) return;
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    const observer = new IntersectionObserver(
        (entries)=>{
            entries.forEach(entry=>{
                if(entry.isIntersecting){
                    navLinks.forEach(link=>{
                        link.classList.toggle(
                            'active',
                            link.getAttribute('href') ===
                            `#${entry.target.id}`
                        );
                    });
                }
            });
        },
        {
            rootMargin:'-40% 0px -55% 0px'
        }
    );
    sections.forEach(section=>{
        observer.observe(section);
    });
}

// ── 3. SCROLL REVEAL ANIMATIONS ───────────────────────────────────────────
function initScrollAnimations() {
		const observer = new IntersectionObserver(
				(entries) => {
						entries.forEach((entry) => {
								if (entry.isIntersecting) {
										entry.target.classList.add('revealed');
										observer.unobserve(entry.target);
								}
						});
				},
				{ threshold: 0.12 }
		);

		document.querySelectorAll('.row > .reveal, .numbered-list > .reveal, .grid-3 > div > .reveal').forEach((el, i) => {
				el.style.transitionDelay = `${(i % 3) * 120}ms`;
		});

		document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

// ── 4. COUNTER ANIMATIONS ─────────────────────────────────────────────────
function initCounters() {
		const counters = document.querySelectorAll('[data-count]');
		if (!counters.length) return;

		const observer = new IntersectionObserver(
				(entries) => {
						entries.forEach((entry) => {
								if (!entry.isIntersecting) return;
								const el       = entry.target;
								const target   = parseFloat(el.dataset.count);
								const suffix   = el.dataset.suffix || '';
								const decimals = String(target).includes('.') ? String(target).split('.')[1].length : 0;
								const duration = 1800;
								const start    = performance.now();

								const tick = (now) => {
										const elapsed  = now - start;
										const progress = Math.min(elapsed / duration, 1);
										const ease     = 1 - Math.pow(1 - progress, 4);
										const value    = (target * ease).toFixed(decimals);
										el.innerHTML = value + `<span class="stat-suffix">${suffix}</span>`;
										if (progress < 1) requestAnimationFrame(tick);
								};
								requestAnimationFrame(tick);
								observer.unobserve(el);
						});
				},
				{ threshold: 0.5 }
		);
		counters.forEach((el) => observer.observe(el));
}

// ── 5. PROGRESS BAR ───────────────────────────────────────────────────────
function initProgressBar() {
		const bar = document.querySelector('#progress-bar');
		if (!bar || !window.lenisInstance) return;

		window.lenisInstance.on('scroll', ({ scroll, limit }) => {
				const pct = limit > 0 ? (scroll / limit) * 100 : 0;
				bar.style.width = `${pct}%`;
		});
}

// ── INIT ALL ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
		initLenis();
		initNavbar();
		initScrollAnimations();
		initCounters();
		initProgressBar();
});
