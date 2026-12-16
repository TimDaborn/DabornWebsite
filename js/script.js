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

        img.classList.add("fade-in");

        if (!mobile) {

            const angles = [
                -9,
                -6,
                -3,
                 4,
                 8,
                -7,
                 7,
                -5,
                10
            ];

            img.style.left =
                `${40 + ((index % 4) * 210)}px`;

            img.style.top =
                `${40 + (Math.floor(index / 4) * 220)}px`;

            img.style.transform =
                `rotate(${angles[index % angles.length]}deg)`;
        }

        gallery.appendChild(img);
    });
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