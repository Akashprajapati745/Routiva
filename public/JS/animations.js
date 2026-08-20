// Wanderlust — small, dependency-free interaction layer.
// Handles: navbar blur-on-scroll, scroll-reveal, and animated stat counters.
(() => {
    "use strict";

    // 1) Navbar gets a blurred/translucent background once the page scrolls.
    const navbar = document.getElementById("wlNavbar");
    if (navbar) {
        const onScroll = () => {
            navbar.classList.toggle("wl-scrolled", window.scrollY > 12);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
    }

    // 2) Reveal-on-scroll for anything marked .wl-reveal.
    const revealTargets = document.querySelectorAll(".wl-reveal");
    if (revealTargets.length) {
        if ("IntersectionObserver" in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("wl-visible");
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

            revealTargets.forEach((el) => io.observe(el));
        } else {
            // No IntersectionObserver support — just show everything.
            revealTargets.forEach((el) => el.classList.add("wl-visible"));
        }
    }

    // 3) Animated number counters for the stats section (data-count="123").
    const counters = document.querySelectorAll("[data-count]");
    if (counters.length && "IntersectionObserver" in window) {
        const animateCounter = (el) => {
            const target = parseInt(el.getAttribute("data-count"), 10) || 0;
            const suffix = el.getAttribute("data-suffix") || "";
            const duration = 1200;
            const start = performance.now();

            const step = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.round(eased * target).toLocaleString("en-IN") + suffix;
                if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        };

        const counterIO = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterIO.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });

        counters.forEach((el) => counterIO.observe(el));
    }
})();
