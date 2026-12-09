// ============================================================
// НАСТРОЙКА ФОРМЫ ОБРАТНОЙ СВЯЗИ (Forminit)
//
// Form ID взят из ссылки Forminit, которую предоставила пользователь.
// Для отправки из браузера в настройках формы должен быть включён режим Public.
// Уведомления на почту настраиваются отдельно в Workflow в кабинете Forminit.
// ============================================================
const FORMINIT_ENDPOINT = "https://forminit.com/f/vz2iapakxiw"; // Portfolio Feedback

// ------------------------- Мобильное меню --------------------
const hamburger = document.getElementById("hamb");
const menu = document.getElementById("menu");

if (hamburger && menu) {
    hamburger.addEventListener("click", () => {
        menu.classList.toggle("open");
        hamburger.textContent = menu.classList.contains("open") ? "✕" : "☰";
    });

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            menu.classList.remove("open");
            hamburger.textContent = "☰";
        });
    });
}

// ------------------------- Появление секций ------------------
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => {
    revealObserver.observe(element);
});

// ------------------------- Кастомный курсор -----------------
const cursor = document.getElementById("cursor");

if (cursor) {
    document.addEventListener("mousemove", (event) => {
        cursor.style.left = `${event.clientX}px`;
        cursor.style.top = `${event.clientY}px`;
    });
}

// ------------------------- Вращающийся аватар 360° -----------
(() => {
    const stage = document.getElementById("avatarStage");
    const spin = document.getElementById("avatarSpin");

    if (!stage || !spin) return;

    let angle = 0;
    let velocity = 0;
    let isDragging = false;
    let lastX = 0;
    let lastActivity = 0;

    const applyRotation = () => {
        spin.style.transform = `rotateY(${angle}deg)`;
    };

    const fitAvatar = () => {
        const artwork = document.querySelector(".hero-art");
        if (!artwork) return;

        const bounds = artwork.getBoundingClientRect();
        const isMobile = window.innerWidth <= 760;

        if (isMobile) {
            stage.style.width = `${Math.min(bounds.width * 0.78, 240)}px`;
            stage.style.height = `${Math.min(window.innerHeight * 0.48, 340)}px`;
        } else {
            stage.style.width = `${Math.min(bounds.width * 0.82, 300)}px`;
            stage.style.height = `${Math.max(280, Math.min(bounds.height * 0.92, 480))}px`;
        }
    };

    const animate = () => {
        if (!isDragging) {
            if (Math.abs(velocity) > 0.08) {
                angle += velocity;
                velocity *= 0.94;
                lastActivity = performance.now();
            } else if (performance.now() - lastActivity > 2400) {
                angle += Math.sin(performance.now() / 900) * 0.12;
            }
        }

        applyRotation();
        requestAnimationFrame(animate);
    };

    stage.addEventListener("pointerdown", (event) => {
        isDragging = true;
        lastX = event.clientX;
        velocity = 0;
        stage.setPointerCapture(event.pointerId);
        lastActivity = performance.now();
    });

    stage.addEventListener("pointermove", (event) => {
        if (!isDragging) return;

        const difference = event.clientX - lastX;
        lastX = event.clientX;
        angle += difference * 0.85;
        velocity = difference * 0.85;
        lastActivity = performance.now();
    });

    const stopDragging = () => {
        isDragging = false;
        lastActivity = performance.now();
    };

    stage.addEventListener("pointerup", stopDragging);
    stage.addEventListener("pointercancel", stopDragging);
    window.addEventListener("resize", fitAvatar, { passive: true });
    window.addEventListener("load", fitAvatar);

    setTimeout(fitAvatar, 100);
    setTimeout(fitAvatar, 400);
    requestAnimationFrame(animate);
})();

// ------------------------- Отправка формы через Forminit SDK -----------
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("status");
const FORMINIT_FORM_ID = "vz2iapakxiw";

if (contactForm && formStatus) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton ? submitButton.textContent : "Отправить отзыв ↗";
        const formData = new FormData(contactForm);

        // Не отправляем форму, если скрытое антиспам-поле заполнено.
        if (formData.get("_gotcha")) return;

        formData.set("fi-url-page", window.location.href);

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Отправляем...";
        }
        formStatus.textContent = "Отправляем твой отзыв ✨";
        formStatus.setAttribute("role", "status");
        formStatus.setAttribute("aria-live", "polite");

        try {
            if (typeof Forminit === "undefined") {
                throw new Error("Не загрузился Forminit SDK. Проверь интернет и обнови страницу.");
            }

            const forminit = new Forminit();
            const { data, error } = await forminit.submit(FORMINIT_FORM_ID, formData);

            if (error) {
                throw new Error(error.message || "Forminit не принял отзыв.");
            }
            if (!data) {
                throw new Error("Сервис не подтвердил сохранение отзыва. Проверь настройки формы.");
            }

            formStatus.textContent = "Спасибо! Отзыв принят 💌";
            contactForm.reset();
            console.info("Forminit submission accepted:", data);
        } catch (error) {
            console.error("Ошибка отправки формы Forminit:", error);
            formStatus.textContent = "Не удалось отправить отзыв: " + (error.message || "неизвестная ошибка");
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        }
    });
}

// ------------------------- Объёмные буквы -------------------
function bubbleify(element) {
    if (!element || element.dataset.bubbleReady) return;

    element.dataset.bubbleReady = "1";
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];

    while (walker.nextNode()) {
        textNodes.push(walker.currentNode);
    }

    textNodes.forEach((node) => {
        const text = node.nodeValue;
        if (!text.trim()) return;

        const fragment = document.createDocumentFragment();

        Array.from(text).forEach((character) => {
            if (character === " ") {
                fragment.appendChild(document.createTextNode(" "));
                return;
            }

            const letter = document.createElement("span");
            letter.className = "bubble-letter";
            letter.textContent = character;
            letter.setAttribute("aria-hidden", "true");
            fragment.appendChild(letter);
        });

        node.parentNode.replaceChild(fragment, node);
    });
}

document.querySelectorAll("h1, h2, .project h3").forEach(bubbleify);

// ------------------------- Наклон карточек ------------------
const tiltTargets = document.querySelectorAll(
    ".hero-art, .sticker, .project, .skill, .about-card"
);

tiltTargets.forEach((element) => {
    element.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;

        const bounds = element.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        const maxAngle = element.classList.contains("hero-art") ? 8 : 10;

        element.style.transform =
            `perspective(850px) rotateX(${-y * maxAngle}deg) ` +
            `rotateY(${x * maxAngle}deg) translateZ(5px)`;
    });

    element.addEventListener("pointerleave", () => {
        element.style.transform = "";
    });
});

// ------------------------- Лёгкий параллакс -----------------
window.addEventListener(
    "scroll",
    () => {
        const artwork = document.querySelector(".hero-art");
        if (!artwork) return;

        const shift = Math.min(window.scrollY * 0.06, 28);
        artwork.style.setProperty("--scroll-float", `${shift}px`);
    },
    { passive: true }
);
