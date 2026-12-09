// Theme toggle
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");

function toggleTheme() {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
}

themeToggle?.addEventListener("click", toggleTheme);

// Subtle cursor spotlight on Bento cards
document.querySelectorAll(".spotlight").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

// Interactive Secure SDLC stages
const sdlcData = {
  design: {
    badge: "SHIFT LEFT",
    heading: "Threat Modeling & Secure Design Reviews",
    desc: "Before code ships, I map trust boundaries, authentication flows, and data exposure risks with engineers so architectural flaws are eliminated early when they are cheapest to fix.",
    points: [
      "STRIDE-based threat modeling for APIs, auth flows, and multi-tenant systems",
      "Reviewing access control boundaries, data classification, and third-party integrations",
      "Documenting pragmatic security requirements developers can actually implement"
    ],
    tags: ["Threat Models", "AuthZ Matrix", "OWASP ASVS", "API Specs"]
  },
  code: {
    badge: "SECURE ENGINEERING",
    heading: "Hands-On Code & Pull Request Reviews",
    desc: "With a full-stack background in C#/.NET, Node.js, and Python, I review high-risk code changes directly alongside developers to catch injection, broken access control, and business-logic flaws.",
    points: [
      "Targeted reviews for auth, payments, file handling, and sensitive data paths",
      "Writing custom Semgrep rules to eliminate recurring vulnerability classes",
      "Pairing with engineers on idiomatic, maintainable security fixes"
    ],
    tags: ["Code Review", "Semgrep Rules", "OWASP Top 10", "Secure Patterns"]
  },
  cicd: {
    badge: "DEVSECOPS",
    heading: "Automated CI/CD & Container Guardrails",
    desc: "I embed automated security checks into GitHub Actions and container builds — carefully tuned for high signal and low noise so engineering teams trust the pipeline.",
    points: [
      "Integrating SAST, SCA, secret scanning, and container image scanning into PR checks",
      "Hardening Dockerfiles, base images, and least-privilege workflow permissions",
      "Preventing leaked credentials and critical CVEs before merge"
    ],
    tags: ["GitHub Actions", "Trivy", "Docker", "Secret Scanning"]
  },
  triage: {
    badge: "VALIDATION & FIX",
    heading: "Security Testing, Triage & Remediation",
    desc: "Findings only matter when they lead to real risk reduction. I validate exploitability, prioritize by business impact, and drive remediation to completion.",
    points: [
      "Manual web & API testing with Burp Suite alongside automated DAST coverage",
      "Filtering false positives so engineering sprints stay focused on real risk",
      "Exploring AI-assisted pentesting and codebase intelligence to scale coverage"
    ],
    tags: ["Burp Suite", "DAST", "Risk Triage", "AI Pentesting"]
  }
};

const sdlcTabs = document.querySelectorAll(".sdlc-tab");
const sdlcBadge = document.getElementById("sdlc-badge");
const sdlcHeading = document.getElementById("sdlc-heading");
const sdlcDesc = document.getElementById("sdlc-desc");
const sdlcList = document.getElementById("sdlc-list");
const sdlcTags = document.getElementById("sdlc-tags");

sdlcTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const data = sdlcData[tab.dataset.stage];
    if (!data) return;

    sdlcTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    sdlcBadge.textContent = data.badge;
    sdlcHeading.textContent = data.heading;
    sdlcDesc.textContent = data.desc;
    sdlcList.innerHTML = data.points.map((p) => `<li>${p}</li>`).join("");
    sdlcTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join("");
  });
});

// Project filter pills
const filterPills = document.querySelectorAll(".filter-pill");
const projectCards = document.querySelectorAll(".project-card");

filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    const filter = pill.dataset.filter;
    filterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");

    projectCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !match);
    });
  });
});

// Copy email buttons
async function copyEmail(btn) {
  const email = btn.dataset.email || "sjolayemi@gmail.com";
  try {
    await navigator.clipboard.writeText(email);
    const original = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => {
      btn.textContent = original;
    }, 1600);
  } catch {
    window.location.href = `mailto:${email}`;
  }
}

document.querySelectorAll("[data-email]").forEach((btn) => {
  btn.addEventListener("click", () => copyEmail(btn));
});

// Command Palette (Cmd+K / Ctrl+K)
const cmdModal = document.getElementById("cmd-modal");
const cmdOpen = document.getElementById("cmd-open");
const cmdInput = document.getElementById("cmd-input");
const cmdList = document.getElementById("cmd-list");

const actions = [
  { label: "Jump to AppSec Workflow", meta: "Section", run: () => location.assign("#sdlc") },
  { label: "Jump to Selected Projects", meta: "Section", run: () => location.assign("#projects") },
  { label: "Jump to Toolbox", meta: "Section", run: () => location.assign("#stack") },
  { label: "Jump to Contact", meta: "Section", run: () => location.assign("#contact") },
  { label: "Copy Email (sjolayemi@gmail.com)", meta: "Action", run: () => navigator.clipboard?.writeText("sjolayemi@gmail.com") },
  { label: "Toggle Light / Dark Theme", meta: "Theme", run: () => toggleTheme() },
  { label: "Open GitHub Profile", meta: "External", run: () => window.open("https://github.com/Jolayemisamuel", "_blank", "noopener") },
  { label: "Open LinkedIn Profile", meta: "External", run: () => window.open("https://www.linkedin.com/in/jolayemi-samuel-adewunmi-b06bb3125/", "_blank", "noopener") },
  { label: "Open X (@Samuelson_A)", meta: "External", run: () => window.open("https://twitter.com/Samuelson_A", "_blank", "noopener") }
];

function renderCommands(query = "") {
  if (!cmdList) return;
  const q = query.trim().toLowerCase();
  const filtered = actions.filter((a) => a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q));
  cmdList.innerHTML = "";
  filtered.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "cmd-item";
    btn.type = "button";
    btn.innerHTML = `<span>${item.label}</span><span>${item.meta}</span>`;
    btn.addEventListener("click", () => {
      closePalette();
      item.run();
    });
    cmdList.appendChild(btn);
  });
}

function openPalette() {
  if (!cmdModal) return;
  cmdModal.hidden = false;
  cmdModal.setAttribute("aria-hidden", "false");
  cmdInput.value = "";
  renderCommands("");
  setTimeout(() => cmdInput.focus(), 10);
}

function closePalette() {
  if (!cmdModal) return;
  cmdModal.hidden = true;
  cmdModal.setAttribute("aria-hidden", "true");
}

cmdOpen?.addEventListener("click", openPalette);
cmdInput?.addEventListener("input", (e) => renderCommands(e.target.value));
cmdModal?.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closePalette));

window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdModal.hidden ? openPalette() : closePalette();
  } else if (e.key === "Escape" && !cmdModal.hidden) {
    closePalette();
  }
});

// Year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
