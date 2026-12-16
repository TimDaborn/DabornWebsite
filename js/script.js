// =====================================
// CONTENT LOADER
// =====================================

async function loadContent() {

    const sections = document.querySelectorAll("[data-load]");

    for (const section of sections) {

        const file = section.dataset.load;

        try {

            const response = await fetch(file);

            if (!response.ok) {
                throw new Error(file);
            }

            const html = await response.text();

            section.innerHTML = html;

        } catch (error) {

            console.error("Unable to load:", file);

            section.innerHTML = `
                <div class="load-error">
                    Failed to load ${file}
                </div>
            `;
        }
    }
}

// =====================================
// PHOTO DATA
// =====================================

const timPhotos = [
    "photo1.jpg",
    "photo2.jpg",
    "photo3.jpg",
    "photo4.jpg",
    "photo5.jpg",
    "photo6.jpg",
    "photo7.jpg",
    "photo8.jpg",
    "photo9.jpg",
    "photo10.jpg",
    "photo11.jpg"
];

const emilyPhotos = [
    "photo1.jpg",
    "photo2.jpg",
    "photo3.jpg",
    "photo4.jpg",
    "photo5.jpg",
    "photo6.jpg",
    "photo7.jpg",
    "photo8.jpg"
];

const michaelPhotos = [
    "photo1.jpg",
    "photo2.jpg",
    "photo3.jpg",
    "photo4.jpg",
    "photo5.jpg",
    "photo6.jpg"
];

// =====================================
// SCRAPBOOK GALLERY
// =====================================

function getStackRotation(index) {

    if (index === 0) return 0;

    const angle =
        Math.ceil(index / 2) * 1.2;

    return index % 2 === 1
        ? -angle
        : angle;
}

function updatePhotoStack(gallery) {

    const photos =
        Array.from(gallery.querySelectorAll("img"));

    photos.forEach((photo, index) => {

        const depth =
            index * 6;

        photo.style.setProperty(
            "--stack-x",
            `${depth}px`
        );

        photo.style.setProperty(
            "--stack-y",
            `${depth}px`
        );

        photo.style.setProperty(
            "--stack-rotation",
            `${getStackRotation(index)}deg`
        );

        photo.style.zIndex =
            `${photos.length - index}`;

        photo.classList.toggle(
            "is-top",
            index === 0
        );

        photo.tabIndex =
            index === 0 ? 0 : -1;
    });
}

function moveTopPhotoToBack(
    gallery,
    photo,
    keepFocus = false
) {

    if (
        window.innerWidth < 1000
        || gallery.dataset.animating
        || gallery.firstElementChild !== photo
    ) {
        return;
    }

    const photos =
        Array.from(gallery.querySelectorAll("img"));

    const lastIndex =
        photos.length - 1;

    if (lastIndex < 1) return;

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {

        gallery.appendChild(photo);

        updatePhotoStack(gallery);

        if (keepFocus) {
            gallery.firstElementChild.focus({
                preventScroll: true
            });
        }

        return;
    }

    gallery.dataset.animating = "true";

    const depth =
        lastIndex * 6;

    photo.style.setProperty(
        "--stack-x",
        `${depth}px`
    );

    photo.style.setProperty(
        "--stack-y",
        `${depth}px`
    );

    photo.style.setProperty(
        "--stack-rotation",
        `${getStackRotation(lastIndex)}deg`
    );

    let completed = false;

    function finishMove(event) {

        if (
            event
            && (
                event.target !== photo
                || event.propertyName !== "transform"
            )
        ) {
            return;
        }

        if (completed) return;

        completed = true;

        photo.removeEventListener(
            "transitionend",
            finishMove
        );

        gallery.appendChild(photo);

        updatePhotoStack(gallery);

        delete gallery.dataset.animating;

        if (keepFocus) {
            gallery.firstElementChild.focus({
                preventScroll: true
            });
        }
    }

    photo.addEventListener(
        "transitionend",
        finishMove
    );

    window.setTimeout(
        () => finishMove(),
        750
    );
}

function createGallery(containerId, folder, photos) {

    const gallery =
        document.getElementById(containerId);

    if (!gallery) return;

    const mobile =
        window.innerWidth < 1000;

    photos.forEach((photo, index) => {

        const img =
            document.createElement("img");

        img.src =
            `images/${folder}/${photo}`;

        img.alt =
            `${folder} photo ${index + 1}`;

        img.loading = "lazy";

        img.classList.add(
            mobile ? "fade-in" : "stack-photo"
        );

        if (!mobile) {

            img.setAttribute("role", "button");

            img.setAttribute(
                "aria-label",
                `${img.alt}. Activate to show the next photo.`
            );

            img.addEventListener(
                "click",
                () => moveTopPhotoToBack(gallery, img)
            );

            img.addEventListener(
                "keydown",
                event => {

                    if (
                        event.key === "Enter"
                        || event.key === " "
                    ) {
                        event.preventDefault();

                        moveTopPhotoToBack(
                            gallery,
                            img,
                            true
                        );
                    }
                }
            );
        }

        gallery.appendChild(img);
    });

    if (!mobile) {

        gallery.classList.add(
            "photo-stack--interactive"
        );

        gallery.setAttribute("role", "group");

        gallery.setAttribute(
            "aria-label",
            `${folder} photos. Select the top photo to see the next.`
        );

        updatePhotoStack(gallery);
    }
}

// =====================================
// FADE ANIMATION
// =====================================

function setupAnimations() {

    const observer =
        new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "visible"
                        );
                    }
                });

            },

            {
                threshold: 0.15
            }
        );

    document
        .querySelectorAll(
            ".fade-in, .content-card, .paper-card"
        )
        .forEach(element => {

            element.classList.add("fade-in");

            observer.observe(element);
        });
}

// =====================================
// NAVIGATION HIGHLIGHT
// =====================================

function setupNavigation() {

    const links =
        document.querySelectorAll(
            ".floating-nav a"
        );

    const sections =
        document.querySelectorAll(
            "section[id]"
        );

    window.addEventListener("scroll", () => {

        let current = "";

        sections.forEach(section => {

            const offset =
                section.offsetTop - 150;

            if (window.scrollY >= offset) {

                current =
                    section.id;
            }

        });

        links.forEach(link => {

            link.classList.remove("active");

            if (
                link.getAttribute("href")
                === `#${current}`
            ) {

                link.classList.add("active");
            }

        });
    });
}

// =====================================
// SIMPLE PARALLAX
// =====================================

function setupParallax() {

    const heroes =
        document.querySelectorAll(
            ".cover-image, .section-hero"
        );

    function updateParallax() {

        heroes.forEach(hero => {

            const container =
                hero.closest(".cover, .hero-container");

            if (!container) return;

            const bounds =
                container.getBoundingClientRect();

            const progress = Math.min(
                Math.max(
                    (window.innerHeight - bounds.top)
                        / (window.innerHeight + bounds.height),
                    0
                ),
                1
            );

            hero.style.setProperty(
                "--parallax-offset",
                `${progress * Math.min(
                    container.clientWidth,
                    container.clientHeight
                ) * 0.2}px`
            );
        });
    }

    updateParallax();

    window.addEventListener(
        "scroll",
        updateParallax,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        updateParallax
    );
}

// =====================================
// STARTUP
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        await loadContent();

        createGallery(
            "tim-gallery",
            "tim",
            timPhotos
        );

        createGallery(
            "emily-gallery",
            "emily",
            emilyPhotos
        );

        createGallery(
            "michael-gallery",
            "michael",
            michaelPhotos
        );

        setupAnimations();

        setupNavigation();

        setupParallax();
    }
);