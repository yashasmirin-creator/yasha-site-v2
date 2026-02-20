console.log("Initializing Premium Engine...");

// 1. SMOOTH SCROLL (Lenis)
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Expo.out
    smoothWheel: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Integrate Lenis with GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger, Draggable);
// Note: Lenis usually handles the scrolling, but we need to tell ScrollTrigger to update
// simpler: just usage standard scroll trigger, Lenis hijack is compatible usually.

// 2. TEXT REVEAL (The "Mask" Effect)
function initTextMasks() {
    // Initial Load Hero
    const heroReveals = document.querySelectorAll('.reveal_content');
    gsap.to(heroReveals, {
        y: "0%",
        opacity: 1,
        duration: 1.5,
        stagger: 0.1,
        ease: "power4.out",
        delay: 0.2
    });

    // Scroll Reveals
    const targets = document.querySelectorAll('.reveal_lines_target');
    targets.forEach(target => {
        // Simple word split for now, robust enough for demo
        // We want to wrap lines. For this demo, we'll split by words and animate words up
        // To do lines perfectly without paid plugin is hard, but we can fake it with words
        const words = target.innerText.split(' ');
        target.innerHTML = '';
        words.forEach(word => {
            const wrapper = document.createElement('span');
            wrapper.className = 'reveal_wrap';
            wrapper.style.display = 'inline-block';
            wrapper.style.marginRight = '0.25em';

            const content = document.createElement('span');
            content.className = 'reveal_content';
            content.innerText = word;
            content.style.display = 'inline-block'; // needed for transform

            wrapper.appendChild(content);
            target.appendChild(wrapper);
        });

        // Now animate
        const wordSpans = target.querySelectorAll('.reveal_content');
        gsap.to(wordSpans, {
            y: "0%",
            opacity: 1,
            duration: 1,
            stagger: 0.02,
            ease: "power3.out",
            scrollTrigger: {
                trigger: target,
                start: "top 80%",
            }
        });
    });
}

// 3. CIRCULAR SLIDER (Physics Wheel)
function initWheel() {
    const wheel = document.querySelector('.slider-wheel');
    const cards = document.querySelectorAll('.slider-card');

    // Position cards in a circle
    const radius = wheel.clientWidth / 2; // Radius is half the container width
    const totalCards = cards.length;
    const slice = 360 / totalCards;

    cards.forEach((card, i) => {
        const angle = i * slice;
        const theta = (angle * Math.PI) / 180;

        // x = r + r * cos(theta) ... centering
        // Correct math for radial distribution relative to center
        // We want 0 deg to be at 3 o'clock, or -90 for top.
        // Let's just rotate the card container? No, we need them upright?
        // Let's rotate the CARD GROUP and counter-rotate the CARD IMAGE?

        // Simpler: Place card at center, rotate wrapper, translate out.
        // But we want them to stay upright? 
        // For this design, let's have them rotate WITH the wheel like a revolver cylinder.

        gsap.set(card, {
            rotation: angle,
            transformOrigin: "center center",
            x: 0,
            y: 0
        });

        // Now translate OUT from center.
        // Since we are absolute centered, we can use x/y translation based on angle
        // But easier is: Rotate card locally to angle -> Translate X by radius -> Rotate back?
        // No, we want them on the perimeter.

        // Convert polar to cartesian
        // angle is degrees.
        // We want start at top? -90.
        const angleRad = (angle - 90) * Math.PI / 180;
        const x = radius * 0.8 * Math.cos(angleRad); // 0.8 to pull inside slightly
        const y = radius * 0.8 * Math.sin(angleRad);

        // This places them relative to center.
        gsap.set(card, { x: x, y: y, rotation: angle }); // They face outward
    });

    // Drag Logic
    Draggable.create(wheel, {
        type: "rotation",
        inertia: true,
        trigger: ".circular-slider-section", // Drag huge area
        dragResistance: 0.4,
        edgeResistance: 0.8,
        onDrag: function () {
            // Optional: Skew effects
        }
    });
}

// 4. CHARACTER APPEAR
function initCharAppear() {
    const targets = document.querySelectorAll('.char-appear-target');
    targets.forEach(target => {
        const chars = target.innerText.split('');
        target.innerHTML = '';
        chars.forEach(char => {
            const wrapper = document.createElement('span');
            wrapper.className = 'char-wrapper';
            const inner = document.createElement('span');
            inner.className = 'char-inner';
            inner.innerText = char === ' ' ? '\u00A0' : char; // Preserve space
            wrapper.appendChild(inner);
            target.appendChild(wrapper);
        });

        const inners = target.querySelectorAll('.char-inner');
        gsap.to(inners, {
            y: "0%",
            duration: 0.6,
            stagger: 0.02,
            ease: "expo.out",
            scrollTrigger: {
                trigger: target,
                start: "top 85%",
            }
        });
    });
}

// 5. TOOLTIP
function initTooltip() {
    const tooltip = document.querySelector('#cursor-tooltip');

    // QuickTo for high perf
    const xTo = gsap.quickTo(tooltip, "x", { duration: 0.1, ease: "power3" });
    const yTo = gsap.quickTo(tooltip, "y", { duration: 0.1, ease: "power3" });

    // Move logic
    window.addEventListener('mousemove', e => {
        const { clientX, clientY } = e;
        xTo(clientX + 20);
        yTo(clientY + 20);
    });

    // Hover logic
    const triggers = document.querySelectorAll('[data-tooltip]');
    triggers.forEach(trigger => {
        trigger.addEventListener('mouseenter', () => {
            const text = trigger.getAttribute('data-tooltip');
            tooltip.innerText = text;
            gsap.to(tooltip, { autoAlpha: 1, scale: 1 });
        });
        trigger.addEventListener('mouseleave', () => {
            gsap.to(tooltip, { autoAlpha: 0, scale: 0.8 });
        });
    });
}

// START
window.onload = () => {
    initTextMasks();
    initWheel();
    initCharAppear();
    initTooltip();
};
