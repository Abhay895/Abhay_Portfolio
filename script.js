// Initialize Lucide icons
if (typeof lucide !== "undefined") {
  lucide.createIcons();
}

// Custom cursor (pointer: fine devices only, respects reduced motion)
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  let rafId = null;
  window.addEventListener("mousemove", (e) => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      document.documentElement.style.setProperty("--cursor-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${e.clientY}px`);
      rafId = null;
    });
  });

  document
    .querySelectorAll("a, button, input, textarea, .bento-card, .certification-card")
    .forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });
}

// Mobile menu
const menuBtn = document.getElementById("menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
if (menuBtn && mobileMenu) {
  menuBtn.addEventListener("click", () => {
    const isOpen = !mobileMenu.classList.contains("hidden");
    mobileMenu.classList.toggle("hidden", isOpen);
    menuBtn.setAttribute("aria-expanded", String(!isOpen));
  });

  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

// Typewriter
const roles = [
  "AI & Full-Stack Developer",
  "Generative AI Builder",
  "IEEE Published Researcher",
  "Problem Solver"
];
let ri = 0, ci = 0, deleting = false;
const typeEl = document.getElementById("typewriter");

function typeLoop() {
  if (!typeEl) return;
  const word = roles[ri];
  typeEl.textContent = word.slice(0, deleting ? --ci : ++ci);
  if (!deleting && ci === word.length) {
    deleting = true;
    setTimeout(typeLoop, 1700);
    return;
  }
  if (deleting && ci === 0) {
    deleting = false;
    ri = (ri + 1) % roles.length;
  }
  setTimeout(typeLoop, deleting ? 45 : 85);
}

if (typeEl) {
  if (reducedMotion) {
    typeEl.textContent = roles[0];
  } else {
    typeLoop();
  }
}

// Reveal + Skill bar fill
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        entry.target.querySelectorAll(".skill-row").forEach((row) => {
          const fill = row.querySelector(".skill-fill");
          if (fill && row.dataset.width) fill.style.width = row.dataset.width;
        });
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

// Active nav highlight
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");
let scrollTicking = false;

window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    let current = "home";
    sections.forEach((s) => {
      if (window.scrollY >= s.offsetTop - 160) current = s.id;
    });
    navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${current}`));
    scrollTicking = false;
  });
});

// FormSubmit AJAX contact form (with file:// guard + native POST fallback)
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (window.location.protocol === "file:") {
      if (formStatus) {
        formStatus.textContent =
          "Open this page through a local server (e.g. python -m http.server) or publish to HTTPS for FormSubmit to work.";
        formStatus.classList.remove("hidden", "text-emerald-300");
        formStatus.classList.add("text-amber-300");
      }
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalHtml = submitBtn ? submitBtn.innerHTML : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    if (formStatus) {
      formStatus.classList.add("hidden");
      formStatus.classList.remove("text-emerald-300", "text-amber-300", "text-rose-300");
    }

    try {
      const formData = new FormData(contactForm);
      const res = await fetch("https://formsubmit.co/ajax/abhaygenuche@gmail.com", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData
      });
      const data = await res.json();

      if (res.ok && (data.success === "true" || data.success === true)) {
        if (formStatus) {
          formStatus.textContent =
            "Message sent! If this is your first submission, check abhaygenuche@gmail.com to activate FormSubmit.";
          formStatus.classList.remove("hidden");
          formStatus.classList.add("text-emerald-300");
        }
        contactForm.reset();
      } else {
        throw new Error(data.message || "Submission failed");
      }
    } catch (_) {
      contactForm.submit();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHtml;
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
    }
  });
}

// Footer year
const yearEl = document.getElementById("current-year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
