document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, Draggable);

    initTextReveal();
    initCharacterAppear();
    initCircularSlider();
    initTooltip();
});

// --- 1. Text Reveal Component ---
function initTextReveal() {
    // Since we don't have paid SplitText, we implement a simple opacity/y-slide reveal
    const elements = document.querySelectorAll('[data-anm-scroll-text-reveal]');

    elements.forEach(el => {
        // Manually split lines/words if needed, or just animate the whole block for now
        // For a true "reveal", let's just use opacity + y transiton on 'strong' vs normal text

        gsap.fromTo(el,
            { autoAlpha: 0, y: 50 },
            {
                autoAlpha: 1,
                y: 0,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 80%",
                }
            }
        );

        // Animate the bold text separately if possible
        const strongs = el.querySelectorAll('strong');
        if (strongs.length) {
            gsap.fromTo(strongs,
                { color: "transparent", backgroundImage: "linear-gradient(45deg, #fff, #666)", backgroundClip: "text" },
                {
                    color: "#fff",
                    duration: 1.5,
                    delay: 0.2,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: el,
                        start: "top 80%",
                    }
                }
            );
        }
    });
}

// --- 2. Character Appear (Reverse Engineered) ---
function initCharacterAppear() {
    // Use our utility to split text
    splitTextIntoChars('.char-appear-target');

    const elements = document.querySelectorAll('.char-appear-target');

    elements.forEach(el => {
        const chars = el.querySelectorAll('.char-inner');

        gsap.fromTo(chars,
            { y: "105%" },
            {
                y: "0%",
                duration: 0.8,
                stagger: 0.02,
                ease: "power4.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                }
            }
        );
    });
}

// --- 3. Circular Slider ---
function initCircularSlider() {
    const sliderWrap = document.querySelector('.circular_slider_wrap');
    if (!sliderWrap) return;

    const container = sliderWrap.querySelector('.circular_slider_container');
    const pathCircle = sliderWrap.querySelector('.circular_slider_path');
    const items = gsap.utils.toArray('.circular_slider_item');

    // Resize the circle to be huge
    const radius = 600;
    gsap.set(container, { width: radius * 2, height: radius * 2, xPercent: -50, yPercent: -50 });
    pathCircle.setAttribute("r", radius);
    pathCircle.setAttribute("cx", radius);
    pathCircle.setAttribute("cy", radius);
    sliderWrap.querySelector('svg').setAttribute("viewBox", `0 0 ${radius * 2} ${radius * 2}`);


    // Position items along the path
    const numItems = items.length;
    const step = 1 / numItems;

    items.forEach((item, i) => {
        // Place at specific progress on circle
        const progress = i * step;

        // We can use MotionPathPlugin to position them
        const pos = MotionPathPlugin.getPositionOnPath(pathCircle, progress, true);

        gsap.set(item, {
            x: pos.x,
            y: pos.y,
            xPercent: -50,
            yPercent: -50
        });

        // Store the progress for rotation
        item.dataset.progress = progress;
    });

    // Make it draggable
    // We rotate the container
    Draggable.create(container, {
        type: "rotation",
        inertia: true,
        trigger: sliderWrap, // drag anywhere in wrapper
        onDrag: updateItems,
        onThrowUpdate: updateItems
    });

    function updateItems() {
        // Keep items upright while container rotates? 
        // Or let them rotate with it.
        // For this design, we usually want them to rotate WITH the container
        // But maybe we want to counter-rotate the content if it was text?
        // Let's leave them rotating for now as they are cards.

        // Optional: Scale items based on Y position (pseudo 3D)
        const rotation = this.rotation % 360;

    }
}

// --- 4. Smart Tooltip ---
function initTooltip() {
    const tooltip = document.querySelector('.custom-tooltip');
    const tooltipText = tooltip.querySelector('.tooltip-text');
    const triggers = document.querySelectorAll('[data-tooltip]');

    if (!tooltip) return;

    // Use quickTo for performance
    const xTo = gsap.quickTo(tooltip, "x", { duration: 0.2, ease: "power3", anchorX: 0.5 });
    const yTo = gsap.quickTo(tooltip, "y", { duration: 0.2, ease: "power3", anchorY: 1 }); // Anchor at bottom to sit on top of cursor

    window.addEventListener('mousemove', (e) => {
        xTo(e.clientX);
        yTo(e.clientY - 10); // Offset slightly
    });

    triggers.forEach(trigger => {
        trigger.addEventListener('mouseenter', () => {
            const text = trigger.getAttribute('data-tooltip');
            tooltipText.innerText = text;

            gsap.to(tooltip, { autoAlpha: 1, scale: 1, duration: 0.2 });
        });

        trigger.addEventListener('mouseleave', () => {
            gsap.to(tooltip, { autoAlpha: 0, scale: 0.8, duration: 0.2 });
        });
    });
}
