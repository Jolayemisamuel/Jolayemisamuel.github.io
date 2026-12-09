// Theme toggle
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");

function toggleTheme() {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
}

themeToggle?.addEventListener("click", toggleTheme);

// Subtle cursor spotlight on security cards
document.querySelectorAll(".spotlight").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

// Interactive AppSec Console
const consoleOutput = document.getElementById("console-output");
const consoleForm = document.getElementById("console-form");
const consoleInput = document.getElementById("console-input");

const consoleCommands = {
  help: () => `
    <div class="log-block">
      <div><span class="k">whoami</span>    Operator profile &amp; role</div>
      <div><span class="k">stack</span>     AppSec, DevSecOps &amp; dev toolbox</div>
      <div><span class="k">scan</span>      Run simulated AppSec posture check</div>
      <div><span class="k">contact</span>   Verified email &amp; social channels</div>
      <div><span class="k">clear</span>     Clear console output</div>
    </div>`,
  whoami: () => `
    <div class="log-block">
      <div><span class="k">OPERATOR</span>  Jolayemi Samuel (@Jolayemisamuel)</div>
      <div><span class="k">ROLE</span>      Application Security Engineer · DevSecOps</div>
      <div><span class="k">BASE</span>      Nigeria (UTC+1)</div>
      <div><span class="k">MISSION</span>   Make the secure path the default path.</div>
    </div>`,
  stack: () => `
    <div class="log-block">
      <div><span class="k">APPSEC</span>    Threat Modeling · OWASP · Burp · Semgrep · Trivy</div>
      <div><span class="k">DEVSECOPS</span> GitHub Actions · Docker · Linux · Secret Scanning</div>
      <div><span class="k">CODE</span>      C#/.NET · TypeScript · Node.js · Python · Go · PHP</div>
    </div>`,
  scan: () => `
    <div class="log-block">
      <div><span class="k">[PASS]</span>    Threat Model &amp; AuthZ boundaries verified</div>
      <div><span class="k">[PASS]</span>    SAST + SCA + Secret scanning active in CI/CD</div>
      <div><span class="k">[PASS]</span>    TLS 1.3 enforced · Zero hardcoded credentials</div>
      <div><span class="k">[INFO]</span>    0 critical blockers — ready for production</div>
    </div>`,
  contact: () => `
    <div class="log-block">
      <div><span class="k">EMAIL</span>     sjolayemi@gmail.com</div>
      <div><span class="k">GITHUB</span>    github.com/Jolayemisamuel</div>
      <div><span class="k">LINKEDIN</span>  linkedin.com/in/jolayemi-samuel-adewunmi-b06bb3125</div>
      <div><span class="k">X</span>         @Samuelson_A</div>
    </div>`
};

function runConsoleCommand(raw) {
  const cmd = raw.trim().toLowerCase();
  if (!cmd || !consoleOutput) return;

  if (cmd === "clear") {
    consoleOutput.innerHTML = `<div class="log-line muted">Console cleared. Type <span class="hl">help</span> for available commands.</div>`;
    return;
  }

  const echo = document.createElement("div");
  echo.className = "log-line";
  echo.innerHTML = `<span class="prompt">sec@jolayemi:~$</span> ${cmd.replace(/</g, "&lt;")}`;
  consoleOutput.appendChild(echo);

  const res = document.createElement("div");
  if (consoleCommands[cmd]) {
    res.innerHTML = consoleCommands[cmd]();
  } else {
    res.innerHTML = `<div class="log-line muted">Unknown command: "${cmd.replace(/</g, "&lt;")}". Try <span class="hl">help</span>.</div>`;
  }
  consoleOutput.appendChild(res);
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

consoleForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  runConsoleCommand(consoleInput.value);
  consoleInput.value = "";
});

document.querySelectorAll(".console-shortcuts button").forEach((btn) => {
  btn.addEventListener("click", () => runConsoleCommand(btn.dataset.cmd));
});

// Interactive Secure SDLC Control Gates
const sdlcData = {
  design: {
    type: "PREVENTIVE",
    typeClass: "ok",
    phase: "PHASE: ARCHITECTURE",
    heading: "Threat Modeling & Architecture Review",
    desc: "Mapping trust boundaries, authentication surfaces, and data-flow risks before implementation begins — eliminating systemic flaws while changes are still cheap.",
    points: [
      "STRIDE threat modeling across APIs, auth flows, and multi-tenant boundaries",
      "Access-control matrix validation and third-party integration risk reviews",
      "Pragmatic security acceptance criteria written in developer language"
    ],
    tags: ["STRIDE", "OWASP ASVS", "AuthZ Matrix", "Data Flow Audit"]
  },
  code: {
    type: "PREVENTIVE",
    typeClass: "ok",
    phase: "PHASE: IMPLEMENTATION",
    heading: "Hands-On Secure Code & PR Audits",
    desc: "Leveraging a full-stack background in C#/.NET, Node.js, and Python to audit high-risk pull requests for injection, broken access control, and subtle business-logic flaws.",
    points: [
      "Deep reviews of authentication, session handling, payments, and file-upload paths",
      "Authoring targeted Semgrep rules to eliminate recurring vulnerability classes",
      "Pairing directly with engineers on clean, idiomatic remediation"
    ],
    tags: ["Code Audit", "Semgrep", "OWASP Top 10", "Secure Patterns"]
  },
  cicd: {
    type: "AUTOMATED GATE",
    typeClass: "ok",
    phase: "PHASE: BUILD & DEPLOY",
    heading: "DevSecOps CI/CD & Container Guardrails",
    desc: "Embedding high-signal automated security gates into GitHub Actions and container pipelines so critical CVEs and leaked secrets are stopped before merge.",
    points: [
      "Integrating SAST, SCA, secret detection, and container scanning on every PR",
      "Hardening Dockerfiles, base images, and least-privilege GitHub workflow tokens",
      "Tuning rule noise down so engineering teams trust every alert"
    ],
    tags: ["GitHub Actions", "Trivy", "Docker", "Secret Scanning"]
  },
  triage: {
    type: "OFFENSIVE & TRIAGE",
    typeClass: "warn",
    phase: "PHASE: VERIFICATION",
    heading: "Security Testing, Triage & Remediation",
    desc: "Validating real exploitability over raw scanner counts — testing live web/API surfaces, prioritizing by business impact, and driving fixes to closure.",
    points: [
      "Manual web and API security testing with Burp Suite alongside DAST",
      "Triaging reports to separate real exploit paths from false positives",
      "Experimenting with AI-assisted autonomous pentesting and codebase intelligence"
    ],
    tags: ["Burp Suite", "DAST", "Risk Triage", "AI Pentesting"]
  }
};

const sdlcTabs = document.querySelectorAll(".sdlc-tab");
const sdlcType = document.getElementById("sdlc-type");
const sdlcPhase = document.getElementById("sdlc-phase");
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

    sdlcType.textContent = data.type;
    sdlcType.className = `sev-badge ${data.typeClass}`;
    sdlcPhase.textContent = data.phase;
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
  { label: "Run AppSec Posture Scan in Console", meta: "CONSOLE", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); runConsoleCommand("scan"); } },
  { label: "Jump to 01 // Secure SDLC Gates", meta: "SECTION", run: () => location.assign("#sdlc") },
  { label: "Jump to 02 // Case Files & Radar", meta: "SECTION", run: () => location.assign("#projects") },
  { label: "Jump to 03 // Technical Arsenal", meta: "SECTION", run: () => location.assign("#stack") },
  { label: "Jump to 04 // Open Channel", meta: "SECTION", run: () => location.assign("#contact") },
  { label: "Copy Email (sjolayemi@gmail.com)", meta: "ACTION", run: () => navigator.clipboard?.writeText("sjolayemi@gmail.com") },
  { label: "Toggle Light / Dark Theme", meta: "THEME", run: () => toggleTheme() },
  { label: "Open GitHub Profile", meta: "EXTERNAL", run: () => window.open("https://github.com/Jolayemisamuel", "_blank", "noopener") },
  { label: "Open LinkedIn Profile", meta: "EXTERNAL", run: () => window.open("https://www.linkedin.com/in/jolayemi-samuel-adewunmi-b06bb3125/", "_blank", "noopener") }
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
