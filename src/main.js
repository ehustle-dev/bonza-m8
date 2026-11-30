import "./styles.css";

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");

if (toggle && nav) {
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close" : "Open navigation");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

if (header) {
  const heroPhoto = document.querySelector(".hero-photo");
  const onScroll = () => {
    const mark = heroPhoto
      ? heroPhoto.getBoundingClientRect().bottom <= header.offsetHeight
      : window.scrollY > 8;
    header.classList.toggle("is-scrolled", mark);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

const reel = document.querySelector(".reel");
const reelItems = reel ? [...reel.querySelectorAll("li")] : [];
if (reel && reelItems.length && !reduce && window.matchMedia("(min-width: 800px)").matches) {
  const setReel = () => {
    const bounds = reel.getBoundingClientRect();
    const total = reel.offsetHeight - window.innerHeight;
    const passed = Math.min(Math.max(-bounds.top, 0), Math.max(total, 1));
    const index = Math.min(reelItems.length - 1, Math.floor((passed / total) * reelItems.length));
    reelItems.forEach((item, i) => item.classList.toggle("is-on", i === index));
  };
  setReel();
  window.addEventListener("scroll", setReel, { passive: true });
} else {
  reelItems.forEach((item) => item.classList.add("is-on"));
}

const rail = document.querySelector(".rail");
if (rail && "IntersectionObserver" in window) {
  const links = [...rail.querySelectorAll("a")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const mark = (id) => {
    links.forEach((link) => {
      const on = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const railWatch = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) mark(visible.target.id);
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] }
  );
  sections.forEach((section) => railWatch.observe(section));
}

document.querySelectorAll(".faq").forEach((group) => {
  const buttons = [...group.querySelectorAll(".acc-btn")];
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      buttons.forEach((other) => {
        const panel = document.getElementById(other.getAttribute("aria-controls"));
        const next = other === btn ? !open : false;
        other.setAttribute("aria-expanded", String(next));
        if (panel) panel.hidden = !next;
      });
    });
  });
});

const zoom = document.querySelector("#zoom");
if (zoom) {
  document.querySelectorAll("[data-zoom]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const img = zoom.querySelector("img");
      img.src = btn.getAttribute("data-zoom");
      img.alt = btn.getAttribute("data-alt") || img.alt;
      if (typeof zoom.showModal === "function") zoom.showModal();
      else window.open(btn.getAttribute("data-zoom"), "_blank", "noopener");
    });
  });
  zoom.querySelector("[data-close]")?.addEventListener("click", () => zoom.close());
  zoom.addEventListener("click", (event) => {
    if (event.target === zoom) zoom.close();
  });
}

const interestChips = document.querySelector(".chips");
if (interestChips) {
  const params = new URLSearchParams(window.location.search);
  const wanted = (params.get("interest") || "").toLowerCase().replace(/\s+/g, " ").trim();
  const map = {
    general: "General",
    takeaway: "Takeaway / menu",
    "takeaway / menu": "Takeaway / menu",
    menu: "Takeaway / menu",
    catering: "Catering",
    private: "Private event",
    "private event": "Private event",
    event: "Private event",
    franchise: "Franchise",
  };
  const match = map[wanted];
  if (match) {
    const input = interestChips.querySelector(`input[value="${match}"]`);
    if (input) input.checked = true;
  }

  const notes = document.querySelectorAll(".chip-note");
  const syncNotes = () => {
    const selected = interestChips.querySelector("input:checked")?.value || "";
    notes.forEach((note) => {
      const targets = (note.getAttribute("data-for") || "").split("|");
      note.hidden = !targets.includes(selected);
    });
  };
  interestChips.addEventListener("change", syncNotes);
  syncNotes();
}

const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const dateOk = (value) => /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.test(value);

const FORM_ENDPOINT = "https://formsubmit.co/ajax/ipayload@icloud.com";

document.querySelectorAll("form[data-form]").forEach((form) => {
  const status = form.querySelector(".form-status");
  const success = form.querySelector(".form-success");
  const fields = form.querySelector(".fields");
  const button = form.querySelector("[type='submit']");
  const label = button ? button.textContent : "Send";

  const clearErrors = () => {
    form.querySelectorAll(".field-error").forEach((node) => node.remove());
    form.querySelectorAll("[aria-invalid]").forEach((node) => node.removeAttribute("aria-invalid"));
  };

  const flag = (input, message) => {
    input.setAttribute("aria-invalid", "true");
    const note = document.createElement("p");
    note.className = "field-error";
    note.textContent = message;
    const slot = input.closest(".field, .check") || input.parentElement;
    slot.append(note);
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();
    let bad = false;

    form.querySelectorAll("input, select, textarea").forEach((input) => {
      if (input.type === "hidden" || input.name === "bot-field") return;
      const value = input.value.trim();
      if (input.type === "checkbox") {
        if (input.required && !input.checked) {
          flag(input, input.dataset.error || "Please tick this.");
          bad = true;
        }
        return;
      }
      if (input.required && !value) {
        flag(input, input.dataset.error || "Please fill this in.");
        bad = true;
        return;
      }
      if (value && input.dataset.errorFormat) {
        const email = input.type === "email" || input.name === "email";
        const date = input.dataset.kind === "date";
        const count = input.dataset.kind === "count";
        if ((email && !emailOk(value)) || (date && !dateOk(value)) || (count && !/^\d+$/.test(value))) {
          flag(input, input.dataset.errorFormat);
          bad = true;
        }
      }
    });

    if (bad) {
      const first = form.querySelector("[aria-invalid='true']");
      first?.focus();
      if (status) {
        status.textContent = "";
        status.className = "form-status";
      }
      return;
    }

    const honey = form.querySelector("[name='bot-field']");
    if (honey && honey.value.trim()) {
      if (fields) fields.hidden = true;
      if (success) success.hidden = false;
      return;
    }

    if (button) {
      button.disabled = true;
      button.textContent = "Sending...";
    }
    if (status) {
      status.textContent = "Sending...";
      status.className = "form-status";
    }

    const payload = {
      _subject: form.dataset.subject || "Bonza M8 enquiry",
      _template: "table",
      _captcha: "false",
      form_name: form.dataset.form,
    };

    new FormData(form).forEach((value, key) => {
      if (key === "bot-field") return;
      payload[key] = String(value).trim();
    });

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Request failed");
      const data = await response.json().catch(() => ({}));
      if (data.success === false || data.success === "false") throw new Error("Rejected");
      if (fields) fields.hidden = true;
      if (success) success.hidden = false;
      if (status) status.textContent = "";
      form.reset();
    } catch {
      if (status) {
        status.textContent =
          form.dataset.errorSend ||
          "Sorry, that didn't go through. Try again, or call us on 0484 555 423.";
        status.className = "form-status err";
      }
      if (button) {
        button.disabled = false;
        button.textContent = label;
      }
    }
  });
});
