/* =========================================================
   ALFA DEV STUDIO
   Developer Portfolio — Version 1.0.0

   Main JavaScript
   Architecture: Vanilla JavaScript
   ========================================================= */

"use strict";


/* =========================================================
   01. DOM ELEMENTS
   ========================================================= */

const DOM = {
    header: document.getElementById("header"),
    menuToggle: document.getElementById("menu-toggle"),
    navLinks: document.getElementById("nav-links"),
    navItems: document.querySelectorAll(".nav-link"),
    sections: document.querySelectorAll("main section[id]"),
    currentYear: document.getElementById("current-year")
};


/* =========================================================
   02. APPLICATION CONFIGURATION
   ========================================================= */

const CONFIG = {
    scrollThreshold: 30,
    scrollOffset: 110,
    mobileBreakpoint: 780
};


/* =========================================================
   03. UTILITIES
   ========================================================= */

const Utils = {

    /**
     * Check whether an element exists.
     */
    exists(element) {
        return element !== null && element !== undefined;
    },

    /**
     * Check whether the current viewport is mobile-sized.
     */
    isMobile() {
        return window.matchMedia(
            `(max-width: ${CONFIG.mobileBreakpoint}px)`
        ).matches;
    },

    /**
     * Close the mobile navigation.
     */
    closeMenu() {
        if (
            !DOM.menuToggle ||
            !DOM.navLinks
        ) {
            return;
        }

        DOM.menuToggle.classList.remove("active");
        DOM.navLinks.classList.remove("open");

        DOM.menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        DOM.menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    }

};


/* =========================================================
   04. MOBILE NAVIGATION
   ========================================================= */

const Navigation = {

    /**
     * Initialize navigation interactions.
     */
    init() {

        if (
            !DOM.menuToggle ||
            !DOM.navLinks
        ) {
            return;
        }

        this.bindEvents();

    },


    /**
     * Open or close the mobile menu.
     */
    toggleMenu() {

        const isOpen = DOM.navLinks.classList.toggle("open");

        DOM.menuToggle.classList.toggle(
            "active",
            isOpen
        );

        DOM.menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        DOM.menuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation menu"
                : "Open navigation menu"
        );

    },


    /**
     * Register navigation event listeners.
     */
    bindEvents() {

        DOM.menuToggle.addEventListener(
            "click",
            () => this.toggleMenu()
        );


        DOM.navItems.forEach(link => {

            link.addEventListener(
                "click",
                () => Utils.closeMenu()
            );

        });


        /**
         * Close the menu when clicking outside it.
         */
        document.addEventListener(
            "click",
            event => {

                if (!DOM.navLinks.classList.contains("open")) {
                    return;
                }

                const clickedInsideMenu =
                    DOM.navLinks.contains(event.target);

                const clickedToggle =
                    DOM.menuToggle.contains(event.target);

                if (
                    !clickedInsideMenu &&
                    !clickedToggle
                ) {
                    Utils.closeMenu();
                }

            }
        );


        /**
         * Close menu with Escape.
         */
        document.addEventListener(
            "keydown",
            event => {

                if (event.key === "Escape") {
                    Utils.closeMenu();
                    DOM.menuToggle.focus();
                }

            }
        );


        /**
         * Reset mobile navigation when switching to desktop.
         */
        window.addEventListener(
            "resize",
            () => {

                if (!Utils.isMobile()) {
                    Utils.closeMenu();
                }

            }
        );

    }

};


/* =========================================================
   05. HEADER SCROLL EFFECT
   ========================================================= */

const Header = {

    /**
     * Initialize header behavior.
     */
    init() {

        if (!DOM.header) {
            return;
        }

        this.update();

        window.addEventListener(
            "scroll",
            () => this.update(),
            { passive: true }
        );

    },


    /**
     * Update header appearance according to scroll position.
     */
    update() {

        const shouldActivate =
            window.scrollY > CONFIG.scrollThreshold;

        DOM.header.classList.toggle(
            "scrolled",
            shouldActivate
        );

    }

};


/* =========================================================
   06. ACTIVE SECTION DETECTION
   ========================================================= */

const ActiveSection = {

    observer: null,


    /**
     * Initialize section observation.
     */
    init() {

        if (
            !("IntersectionObserver" in window) ||
            DOM.sections.length === 0
        ) {
            return;
        }

        this.observer = new IntersectionObserver(
            entries => this.handleEntries(entries),
            {
                root: null,

                rootMargin: "-25% 0px -60% 0px",

                threshold: 0
            }
        );

        DOM.sections.forEach(section => {
            this.observer.observe(section);
        });

    },


    /**
     * Update active navigation item.
     */
    handleEntries(entries) {

        const visibleSections = entries
            .filter(entry => entry.isIntersecting)
            .sort(
                (a, b) =>
                    b.intersectionRatio - a.intersectionRatio
            );

        if (visibleSections.length === 0) {
            return;
        }

        const activeId = visibleSections[0].target.id;

        this.setActiveLink(activeId);

    },


    /**
     * Apply active styling to the corresponding navigation link.
     */
    setActiveLink(sectionId) {

        DOM.navItems.forEach(link => {

            const isActive =
                link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle(
                "active",
                isActive
            );

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }

        });

    }

};


/* =========================================================
   07. COPYRIGHT YEAR
   ========================================================= */

const Copyright = {

    init() {

        if (!DOM.currentYear) {
            return;
        }

        DOM.currentYear.textContent =
            new Date().getFullYear();

    }

};


/* =========================================================
   08. SMOOTH NAVIGATION
   ========================================================= */

const SmoothNavigation = {

    /**
     * Initialize smooth anchor navigation.
     *
     * CSS already provides smooth scrolling.
     * This method handles reduced-motion preferences
     * and prevents unnecessary jumps.
     */
    init() {

        const links = document.querySelectorAll(
            'a[href^="#"]'
        );

        links.forEach(link => {

            link.addEventListener(
                "click",
                event => {

                    const targetId =
                        link.getAttribute("href");

                    if (
                        !targetId ||
                        targetId === "#"
                    ) {
                        return;
                    }

                    const target = document.querySelector(
                        targetId
                    );

                    if (!target) {
                        return;
                    }

                    event.preventDefault();

                    const prefersReducedMotion =
                        window.matchMedia(
                            "(prefers-reduced-motion: reduce)"
                        ).matches;

                    const targetPosition =
                        target.getBoundingClientRect().top +
                        window.scrollY -
                        CONFIG.scrollOffset;

                    window.scrollTo({
                        top: Math.max(0, targetPosition),

                        behavior: prefersReducedMotion
                            ? "instant"
                            : "smooth"
                    });

                    /**
                     * Update URL without triggering another jump.
                     */
                    if (
                        history.replaceState &&
                        window.location.hash !== targetId
                    ) {
                        history.replaceState(
                            null,
                            "",
                            targetId
                        );
                    }

                }
            );

        });

    }

};


/* =========================================================
   09. APPLICATION INITIALIZATION
   ========================================================= */

const App = {

    /**
     * Start the portfolio application.
     */
    init() {

        Navigation.init();

        Header.init();

        ActiveSection.init();

        Copyright.init();

        SmoothNavigation.init();

        console.info(
            "%c ALFA DEV STUDIO ",
            "background: #2463d8; color: white; padding: 8px 12px; border-radius: 5px; font-weight: bold;"
        );

        console.info(
            "Portfolio initialized successfully."
        );

    }

};


/* =========================================================
   10. START APPLICATION
   ========================================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        () => App.init(),
        { once: true }
    );

} else {

    App.init();

}


/* =========================================================
   END OF ALFA DEV STUDIO JAVASCRIPT
   ========================================================= */

