// Theme Toggle
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");

function toggleTheme() {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
}

themeToggle?.addEventListener("click", toggleTheme);

// Live Nigeria (WAT / UTC+1) Clock
const clockEl = document.getElementById("live-clock");
function updateClock() {
  if (!clockEl) return;
  try {
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(new Date());
    clockEl.textContent = `WAT ${time}`;
  } catch {
    clockEl.textContent = "UTC+1";
  }
}
updateClock();
setInterval(updateClock, 1000);

// Scroll Progress Bar
const progressEl = document.getElementById("scroll-progress");
window.addEventListener("scroll", () => {
  if (!progressEl) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  progressEl.style.width = `${pct}%`;
}, { passive: true });

// Interactive 60fps Defense Mesh Canvas
(function initDefenseMesh() {
  const canvas = document.getElementById("mesh-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let nodes = [];
  let pulses = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(62, Math.max(28, Math.floor((width * height) / 21000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 1.2
    }));
  }

  resize();
  window.addEventListener("resize", resize);

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  document.addEventListener("mouseleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  function draw() {
    const isLight = root.dataset.theme === "light";
    const lineRgb = isLight ? "5, 150, 105" : "16, 185, 129";
    const nodeColor = isLight ? "rgba(15, 23, 42, 0.35)" : "rgba(148, 163, 184, 0.45)";

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!prefersReduced) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      // Connect nearby nodes
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 155) {
          const alpha = (1 - dist / 155) * (isLight ? 0.16 : 0.22);
          ctx.strokeStyle = `rgba(${lineRgb}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();

          if (!prefersReduced && pulses.length < 14 && Math.random() < 0.0014) {
            pulses.push({ from: n, to: m, t: 0, speed: 0.014 + Math.random() * 0.01 });
          }
        }
      }

      // Mouse tether
      const md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (md < 180) {
        ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - md / 180) * 0.48})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }

      ctx.fillStyle = md < 180 ? `rgba(${lineRgb}, 0.9)` : nodeColor;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Encrypted packet pulses
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += p.speed;
      if (p.t >= 1) {
        pulses.splice(i, 1);
        continue;
      }
      const px = p.from.x + (p.to.x - p.from.x) * p.t;
      const py = p.from.y + (p.to.y - p.from.y) * p.t;
      ctx.fillStyle = `rgba(${lineRgb}, 0.95)`;
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReduced) {
      requestAnimationFrame(draw);
    }
  }

  draw();
})();

// Interactive AppSec Console
const consoleOutput = document.getElementById("console-output");
const consoleForm = document.getElementById("console-form");
const consoleInput = document.getElementById("console-input");

const consoleCommands = {
  help: () => `
    <div class="c-block">
      <div><span class="c-key">whoami</span>    Operator profile &amp; role</div>
      <div><span class="c-key">audit</span>     Run live posture check</div>
      <div><span class="c-key">stack</span>     AppSec, DevSecOps &amp; dev stack</div>
      <div><span class="c-key">contact</span>   Verified email &amp; socials</div>
      <div><span class="c-key">clear</span>     Reset shell output</div>
    </div>`,
  whoami: () => `
    <div class="c-block">
      <div><span class="c-key">OPERATOR</span>  Jolayemi Samuel (@Jolayemisamuel)</div>
      <div><span class="c-key">ROLE</span>      Application Security Engineer</div>
      <div><span class="c-key">LOCATION</span>  Nigeria (WAT / UTC+1)</div>
      <div><span class="c-key">FOCUS</span>     Threat Modeling · Code Audits · DevSecOps</div>
    </div>`,
  audit: () => `
    <div class="c-block">
      <div><span class="c-pass">[PASS]</span> AuthZ ownership boundaries enforced</div>
      <div><span class="c-pass">[PASS]</span> SAST + SCA + Secret scanning in CI/CD</div>
      <div><span class="c-pass">[PASS]</span> Least-privilege workflow tokens verified</div>
      <div><span class="c-pass">[OK]</span>   0 critical findings · Ready to ship</div>
    </div>`,
  stack: () => `
    <div class="c-block">
      <div><span class="c-key">APPSEC</span>    OWASP · Burp Suite · Semgrep · Trivy</div>
      <div><span class="c-key">DEVSECOPS</span> GitHub Actions · Docker · Linux</div>
      <div><span class="c-key">CODE</span>      C#/.NET · TypeScript · Node.js · Python · Go</div>
    </div>`,
  contact: () => `
    <div class="c-block">
      <div><span class="c-key">EMAIL</span>     sjolayemi@gmail.com</div>
      <div><span class="c-key">GITHUB</span>    github.com/Jolayemisamuel</div>
      <div><span class="c-key">LINKEDIN</span>  linkedin.com/in/jolayemi-samuel-adewunmi-b06bb3125</div>
      <div><span class="c-key">X</span>         @Samuelson_A</div>
    </div>`
};

function runConsole(raw) {
  const cmd = raw.trim().toLowerCase();
  if (!cmd || !consoleOutput) return;

  if (cmd === "clear") {
    consoleOutput.innerHTML = `<div class="c-muted">Shell cleared. Type <span class="c-em">help</span> for commands.</div>`;
    return;
  }

  const safe = cmd.replace(/</g, "&lt;");
  const line = document.createElement("div");
  line.className = "c-cmd";
  line.innerHTML = `<span class="c-prompt">sec@jolayemi:~$</span> ${safe}`;
  consoleOutput.appendChild(line);

  const out = document.createElement("div");
  out.innerHTML = consoleCommands[cmd]
    ? consoleCommands[cmd]()
    : `<div class="c-muted">Unknown command "${safe}". Try <span class="c-em">help</span>.</div>`;
  consoleOutput.appendChild(out);
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

consoleForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  runConsole(consoleInput.value);
  consoleInput.value = "";
});

document.querySelectorAll(".console-chips button").forEach((btn) => {
  btn.addEventListener("click", () => runConsole(btn.dataset.cmd));
});

// Interactive Break -> Fix Code Audit Inspector
const auditScenarios = {
  idor: {
    file: "Controllers/BookingController.cs",
    cwe: "CWE-639",
    owasp: "OWASP A01:2021",
    vulnerable: {
      pill: "HIGH RISK · CWE-639",
      label: "FINDING ANALYSIS",
      title: "Direct Object Reference Without Ownership Check",
      summary: "Any authenticated user can enumerate sequential booking IDs and read or modify another guest's reservation record because authorization is never scoped to the caller.",
      checklist: [
        "Missing tenant / owner check on booking lookup",
        "Predictable integer IDs expose full reservation table",
        "No server-side authorization policy enforced"
      ],
      lines: [
        { t: "[HttpGet(\"/api/bookings/{id}\")]" },
        { t: "[Authorize]" },
        { t: "public async Task<IActionResult> GetBooking(int id)" },
        { t: "{" },
        { t: "    var booking = await _db.Bookings.FindAsync(id);", s: "bad" },
        { t: "    if (booking == null) return NotFound();" },
        { t: "    return Ok(booking); // Leaks any user's PII", s: "bad" },
        { t: "}" }
      ]
    },
    hardened: {
      pill: "HARDENED · VERIFIED",
      label: "REMEDIATED DESIGN",
      title: "Scoped Query + Server-Side Ownership Enforcement",
      summary: "The query binds directly to the authenticated subject claim from the verified token and returns a minimal DTO, eliminating horizontal privilege escalation.",
      checklist: [
        "Filter directly by authenticated UserId claim in DB query",
        "Return 404 on mismatch to prevent object existence leaks",
        "Project to explicit DTO instead of raw entity model"
      ],
      lines: [
        { t: "[HttpGet(\"/api/bookings/{id:guid}\")]" },
        { t: "[Authorize]" },
        { t: "public async Task<IActionResult> GetBooking(Guid id)" },
        { t: "{" },
        { t: "    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);", s: "good" },
        { t: "    var dto = await _db.Bookings", s: "good" },
        { t: "        .Where(b => b.Id == id && b.OwnerId == userId)", s: "good" },
        { t: "        .Select(b => BookingDto.From(b)).SingleOrDefaultAsync();", s: "good" },
        { t: "    return dto is null ? NotFound() : Ok(dto);" },
        { t: "}" }
      ]
    }
  },
  sqli: {
    file: "routes/tasks.js",
    cwe: "CWE-89",
    owasp: "OWASP A03:2021",
    vulnerable: {
      pill: "CRITICAL · CWE-89",
      label: "FINDING ANALYSIS",
      title: "Raw String Interpolation in SQL Query",
      summary: "User-controlled query parameters are concatenated directly into the SQL statement, enabling authentication bypass or full database extraction.",
      checklist: [
        "Untrusted req.query.status interpolated into SQL",
        "No schema validation or allow-list on input values",
        "Database error stack may leak schema internals"
      ],
      lines: [
        { t: "app.get('/api/tasks', async (req, res) => {" },
        { t: "  const { status } = req.query;" },
        { t: "  const sql = `SELECT * FROM tasks WHERE status = '${status}'`;", s: "bad" },
        { t: "  const [rows] = await db.query(sql);", s: "bad" },
        { t: "  res.json(rows);" },
        { t: "});" }
      ]
    },
    hardened: {
      pill: "HARDENED · VERIFIED",
      label: "REMEDIATED DESIGN",
      title: "Strict Allow-List + Parameterized Prepared Statement",
      summary: "Input is validated against an explicit allow-list before binding safely via parameterized placeholders — separating code from data completely.",
      checklist: [
        "Validate status against strict enum allow-list",
        "Use parameterized query placeholders (? / $1)",
        "Scope query to authenticated req.user.id"
      ],
      lines: [
        { t: "const ALLOWED = new Set(['open', 'in_progress', 'done']);", s: "good" },
        { t: "app.get('/api/tasks', requireAuth, async (req, res) => {" },
        { t: "  const status = String(req.query.status || 'open');" },
        { t: "  if (!ALLOWED.has(status)) return res.status(400).end();", s: "good" },
        { t: "  const [rows] = await db.execute(", s: "good" },
        { t: "    'SELECT id, title, status FROM tasks WHERE owner_id = ? AND status = ?',", s: "good" },
        { t: "    [req.user.id, status]", s: "good" },
        { t: "  );" },
        { t: "  res.json(rows);" },
        { t: "});" }
      ]
    }
  },
  cicd: {
    file: ".github/workflows/ci.yml",
    cwe: "CWE-269",
    owasp: "OWASP CI/CD-SEC-2",
    vulnerable: {
      pill: "HIGH RISK · SUPPLY CHAIN",
      label: "FINDING ANALYSIS",
      title: "Over-Privileged Workflow & Unpinned Mutable Tags",
      summary: "Default write-all GITHUB_TOKEN permissions combined with mutable action tags (@main) expose the repository to supply-chain compromise.",
      checklist: [
        "No explicit least-privilege permissions block",
        "Third-party action referenced by mutable branch tag",
        "No SAST or container vulnerability gate before deploy"
      ],
      lines: [
        { t: "on: [pull_request]" },
        { t: "jobs:" },
        { t: "  build:" },
        { t: "    runs-on: ubuntu-latest" },
        { t: "    steps:" },
        { t: "      - uses: actions/checkout@main", s: "bad" },
        { t: "      - uses: third-party/deploy-action@v2", s: "bad" }
      ]
    },
    hardened: {
      pill: "HARDENED · VERIFIED",
      label: "REMEDIATED DESIGN",
      title: "Least-Privilege Permissions + Commit-SHA Pinning",
      summary: "Workflow tokens are locked down to read-only by default, actions are pinned to immutable commit SHAs, and Semgrep + Trivy run as required PR checks.",
      checklist: [
        "Explicit permissions: contents: read at workflow root",
        "Pin third-party actions to full 40-char commit SHAs",
        "Enforce automated SAST & container scanning on PRs"
      ],
      lines: [
        { t: "on: [pull_request]" },
        { t: "permissions:", s: "good" },
        { t: "  contents: read", s: "good" },
        { t: "  security-events: write", s: "good" },
        { t: "jobs:" },
        { t: "  appsec-gate:" },
        { t: "    runs-on: ubuntu-latest" },
        { t: "    steps:" },
        { t: "      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683", s: "good" },
        { t: "      - run: semgrep ci --config p/owasp-top-ten", s: "good" },
        { t: "      - run: trivy fs --severity HIGH,CRITICAL --exit-code 1 .", s: "good" }
      ]
    }
  }
};

let activeCase = "idor";
let activeMode = "vulnerable";

function renderAudit() {
  const scenario = auditScenarios[activeCase];
  const view = scenario[activeMode];

  document.getElementById("audit-file").textContent = scenario.file;
  const pill = document.getElementById("audit-pill");
  pill.textContent = view.pill;
  pill.className = `code-pill ${activeMode === "vulnerable" ? "vuln" : "safe"}`;

  document.getElementById("audit-label").textContent = view.label;
  document.getElementById("audit-title").textContent = view.title;
  document.getElementById("audit-summary").textContent = view.summary;
  document.getElementById("audit-cwe").textContent = scenario.cwe;
  document.getElementById("audit-owasp").textContent = scenario.owasp;

  document.getElementById("audit-checklist").innerHTML = view.checklist
    .map((item) => `<li>${item}</li>`)
    .join("");

  document.getElementById("audit-code").innerHTML = view.lines
    .map((line, idx) => {
      const cls = line.s === "bad" ? "hl-bad" : line.s === "good" ? "hl-good" : "";
      const escaped = line.t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      return `<div class="code-line ${cls}"><span class="ln">${idx + 1}</span><span>${escaped}</span></div>`;
    })
    .join("");
}

document.querySelectorAll(".case-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCase = btn.dataset.case;
    document.querySelectorAll(".case-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderAudit();
  });
});

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeMode = btn.dataset.mode;
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderAudit();
  });
});

renderAudit();

// Secure SDLC Control Gates
const sdlcData = {
  design: {
    type: "PREVENTIVE",
    typeClass: "em",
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
    typeClass: "em",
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
    typeClass: "em",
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

function renderSdlc(key) {
  const data = sdlcData[key];
  if (!data) return;
  const typeEl = document.getElementById("sdlc-type");
  typeEl.textContent = data.type;
  typeEl.className = `tag-pill ${data.typeClass}`;
  document.getElementById("sdlc-phase").textContent = data.phase;
  document.getElementById("sdlc-heading").textContent = data.heading;
  document.getElementById("sdlc-desc").textContent = data.desc;
  document.getElementById("sdlc-list").innerHTML = data.points.map((p) => `<li>${p}</li>`).join("");
  document.getElementById("sdlc-tags").innerHTML = data.tags.map((t) => `<span>${t}</span>`).join("");
}

document.querySelectorAll(".rail-step").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".rail-step").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderSdlc(btn.dataset.stage);
  });
});

renderSdlc("design");

// Project Dossiers + Slide-Over Drawer
const projects = [
  {
    id: "RADAR-01 // AI PENTESTING",
    title: "ARTEX — Autonomous Penetration Testing",
    category: "security",
    featured: true,
    radar: true,
    summary: "Exploring self-hosted, model-agnostic AI autonomous penetration testing workflows that generate evidence-backed vulnerability findings.",
    highlights: [
      "Model-agnostic architecture supporting local and hosted LLMs",
      "Focuses on reproducible, evidence-backed exploit verification",
      "Evaluates how AI agents can augment continuous AppSec coverage"
    ],
    security: "Benchmarks autonomous offensive workflows against realistic web surfaces while validating findings to filter hallucinations.",
    tags: ["Go", "AppSec", "AI Security"],
    url: "https://github.com/Jolayemisamuel/ARTEX"
  },
  {
    id: "CASE-01 // ENTERPRISE ERP",
    title: "Kandha — Hotel ERP System",
    category: "systems",
    featured: true,
    summary: "Full-featured Hotel Enterprise Resource Planning system engineered in C# and ASP.NET MVC for reservations, operations, and internal hospitality workflows.",
    highlights: [
      "End-to-end MVC architecture covering room inventory, bookings, and staff operations",
      "Structured relational data modeling for multi-module hospitality workflows",
      "Designed for operational reliability across front-desk and back-office roles"
    ],
    security: "Role-based access boundaries between guest booking paths and administrative ERP modules, plus parameterized data access.",
    tags: ["C#", "ASP.NET MVC", "ERP"],
    url: "https://github.com/Jolayemisamuel/Kandha"
  },
  {
    id: "CASE-02 // PROPTECH",
    title: "ECHO Tenancy MIS",
    category: "systems",
    summary: "Capstone Tenancy Management Information System built to digitize tenant records, lease lifecycles, and property administration.",
    highlights: [
      "Centralizes landlord, tenant, lease, and maintenance tracking",
      "Built in C#/.NET as a full-lifecycle capstone information system",
      "Replaces paper-heavy tenancy record workflows"
    ],
    security: "Protects sensitive tenant PII and financial lease records through scoped access control and structured validation.",
    tags: ["C#", ".NET", "PropTech"],
    url: "https://github.com/Jolayemisamuel/ECHO--Tenancy-Management-Information-Systems"
  },
  {
    id: "CASE-03 // API SERVICE",
    title: "todoListApi — Node.js REST API",
    category: "web",
    summary: "Modular RESTful API built with Node.js featuring custom middleware, structured routing, and clean request handling.",
    highlights: [
      "Clean separation between route controllers, middleware, and models",
      "Demonstrates extensible Node.js REST API patterns",
      "Structured error handling and middleware pipeline"
    ],
    security: "Middleware layer provides a natural choke point for authentication checks, input validation, and rate limiting.",
    tags: ["JavaScript", "Node.js", "REST API"],
    url: "https://github.com/Jolayemisamuel/todoListApi"
  },
  {
    id: "RADAR-02 // OSINT & MCP",
    title: "Shadowbroker & Repowise",
    category: "security",
    radar: true,
    summary: "Tracking unified open-source intelligence (OSINT) platforms with AI agent hooks alongside MCP-powered codebase intelligence.",
    highlights: [
      "Shadowbroker: unified OSINT interface with AI agent integration",
      "Repowise: automated code health, git analytics, and architectural decisions via MCP",
      "Explores AI-assisted situational awareness and code auditing"
    ],
    security: "Combines external threat/OSINT visibility with internal codebase intelligence for faster security reviews.",
    tags: ["Python", "OSINT", "MCP"],
    url: "https://github.com/Jolayemisamuel/Shadowbroker"
  },
  {
    id: "CASE-04 // CLOUD WORKFLOW",
    title: "CA Paperless Office",
    category: "web",
    summary: "Cloud-oriented paperless office application built to modernize document workflows and eliminate manual paperwork.",
    highlights: [
      "Digitizes internal approvals and office document routing",
      "Built for cloud-hosted accessibility across teams",
      "Streamlines record retrieval and organizational workflows"
    ],
    security: "Emphasizes secure document handling, auditability of workflow transitions, and controlled file access.",
    tags: ["JavaScript", "Cloud Apps"],
    url: "https://github.com/Jolayemisamuel/CA-Paperless-Office-LHS"
  },
  {
    id: "CASE-05 // ENTERPRISE",
    title: "ApartmentSys & Ragelis CMS",
    category: "systems",
    summary: "Apartment property management and call management platforms engineered in C# for structured operational tracking.",
    highlights: [
      "ApartmentSys: residential unit, occupant, and property administration",
      "Ragelis CMS: operational call logging and customer tracking",
      "Built on .NET with structured desktop/web data models"
    ],
    security: "Enforces structured input validation and separated operator workflows to protect operational logs.",
    tags: ["C#", ".NET", "CMS"],
    url: "https://github.com/Jolayemisamuel/ApartmentSys"
  },
  {
    id: "CASE-06 // OPEN SOURCE",
    title: "Homemate",
    category: "web",
    summary: "Open-source tenancy management platform written in Ruby focused on simplifying landlord-tenant coordination.",
    highlights: [
      "Open-source collaborative tenancy management workflow",
      "Clean Ruby web application structure",
      "Focused on transparent landlord-tenant documentation"
    ],
    security: "Separates landlord management views from tenant-scoped records to prevent cross-tenant data exposure.",
    tags: ["Ruby", "Open Source"],
    url: "https://github.com/Jolayemisamuel/homemate"
  }
];

const dossierGrid = document.getElementById("dossier-grid");
const drawer = document.getElementById("dossier-drawer");

function openDrawer(project) {
  if (!drawer) return;
  document.getElementById("drawer-id").textContent = project.id;
  document.getElementById("drawer-title").textContent = project.title;
  document.getElementById("drawer-summary").textContent = project.summary;
  document.getElementById("drawer-highlights").innerHTML = project.highlights.map((h) => `<li>${h}</li>`).join("");
  document.getElementById("drawer-security").textContent = project.security;
  document.getElementById("drawer-tags").innerHTML = project.tags.map((t) => `<span>${t}</span>`).join("");
  document.getElementById("drawer-link").href = project.url;

  drawer.hidden = false;
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeDrawer() {
  if (!drawer) return;
  drawer.hidden = true;
  drawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

drawer?.querySelectorAll("[data-drawer-close]").forEach((el) => el.addEventListener("click", closeDrawer));

if (dossierGrid) {
  projects.forEach((p) => {
    const card = document.createElement("article");
    card.className = `dossier-card spotlight${p.featured ? " featured" : ""}`;
    card.dataset.category = p.category;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Inspect ${p.title}`);
    card.innerHTML = `
      <div class="dossier-top">
        <span class="dossier-code${p.radar ? " radar" : ""}">${p.id}</span>
        <span class="dossier-open">Inspect ↗</span>
      </div>
      <h3>${p.title}</h3>
      <p>${p.summary}</p>
      <div class="dossier-tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
    `;
    card.addEventListener("click", () => openDrawer(p));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDrawer(p);
      }
    });
    dossierGrid.appendChild(card);
  });
}

// Project Filter Buttons
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".dossier-card").forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !match);
    });
  });
});

// Cursor Spotlight on Cards
document.querySelectorAll(".spotlight").forEach((el) => {
  el.addEventListener("mousemove", (e) => {
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

// Copy Email Buttons
document.querySelectorAll("[data-email]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const email = btn.dataset.email || "sjolayemi@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      const orig = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = orig; }, 1600);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
});

// Command Palette (Cmd+K / Ctrl+K)
const cmdModal = document.getElementById("cmd-modal");
const cmdOpen = document.getElementById("cmd-open");
const cmdInput = document.getElementById("cmd-input");
const cmdList = document.getElementById("cmd-list");

const actions = [
  { label: "Run Live Posture Audit in Shell", meta: "CONSOLE", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); runConsole("audit"); } },
  { label: "Jump to 01 // Attack Chain → Defense Simulator", meta: "STORY", run: () => location.assign("#killchain") },
  { label: "Jump to 02 // Live Code Audit (Break → Fix)", meta: "SECTION", run: () => location.assign("#inspector") },
  { label: "Jump to 02 // Client-Side AppSec Lab", meta: "LAB", run: () => location.assign("#lab") },
  { label: "Jump to 03 // Secure SDLC Control Gates", meta: "SECTION", run: () => location.assign("#sdlc") },
  { label: "Jump to 04 // Project Dossiers", meta: "SECTION", run: () => location.assign("#projects") },
  { label: "Jump to 05 // AppSec Playbooks", meta: "NOTES", run: () => location.assign("#playbooks") },
  { label: "Jump to 06 // Career Journey", meta: "SECTION", run: () => location.assign("#journey") },
  { label: "Jump to 07 // Technical Arsenal", meta: "SECTION", run: () => location.assign("#arsenal") },
  { label: "Copy Email (sjolayemi@gmail.com)", meta: "ACTION", run: () => navigator.clipboard?.writeText("sjolayemi@gmail.com") },
  { label: "Toggle Light / Dark Theme", meta: "THEME", run: () => toggleTheme() },
  { label: "Open GitHub Profile", meta: "EXTERNAL", run: () => window.open("https://github.com/Jolayemisamuel", "_blank", "noopener") },
  { label: "Open LinkedIn Profile", meta: "EXTERNAL", run: () => window.open("https://www.linkedin.com/in/jolayemi-samuel-adewunmi-b06bb3125/", "_blank", "noopener") }
];

function renderCommands(q = "") {
  if (!cmdList) return;
  const query = q.trim().toLowerCase();
  cmdList.innerHTML = "";
  actions
    .filter((a) => a.label.toLowerCase().includes(query) || a.meta.toLowerCase().includes(query))
    .forEach((item) => {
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
  } else if (e.key === "Escape") {
    if (!cmdModal.hidden) closePalette();
    if (!drawer.hidden) closeDrawer();
  }
});

// Scroll Reveal & Active Nav Highlight
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// Footer Year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// ============================================================
// Live GitHub Telemetry (graceful fallback if rate-limited)
// ============================================================
(async function loadGitHubTelemetry() {
  const reposEl = document.getElementById("gh-repos");
  const langsEl = document.getElementById("gh-langs");
  const latestEl = document.getElementById("gh-latest");
  if (!reposEl || !langsEl || !latestEl) return;

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch("https://api.github.com/users/Jolayemisamuel"),
      fetch("https://api.github.com/users/Jolayemisamuel/repos?sort=pushed&per_page=12")
    ]);

    if (userRes.ok) {
      const user = await userRes.json();
      if (typeof user.public_repos === "number") {
        reposEl.textContent = `${user.public_repos} Public`;
      }
    }

    if (reposRes.ok) {
      const list = await reposRes.json();
      if (Array.isArray(list) && list.length > 0) {
        latestEl.textContent = list[0].name;
        const counts = {};
        list.forEach((r) => {
          if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
        });
        const top = Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([lang]) => lang);
        if (top.length) langsEl.textContent = top.join(" · ");
      }
    }
  } catch {
    // Keep clean static defaults on network/rate-limit error
  }
})();

// ============================================================
// Interactive Client-Side AppSec Lab
// ============================================================
document.querySelectorAll(".lab-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.lab;
    document.querySelectorAll(".lab-tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".lab-panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`lab-${target}`)?.classList.add("active");
  });
});

// --- Lab 1: JWT Security Inspector ---
const jwtInput = document.getElementById("jwt-input");
const jwtHeaderEl = document.getElementById("jwt-header");
const jwtPayloadEl = document.getElementById("jwt-payload");
const jwtFindingsEl = document.getElementById("jwt-findings");
const jwtGradeEl = document.getElementById("jwt-grade");

function b64UrlEncode(obj) {
  return btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlDecode(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  return JSON.parse(atob(padded));
}

const sampleVulnJwt = `${b64UrlEncode({ alg: "none", typ: "JWT" })}.${b64UrlEncode({
  sub: "1042",
  email: "admin@hotel-erp.local",
  role: "superadmin",
  password_hash: "$2b$10$leakedHashExample"
})}.`;

const nowSec = Math.floor(Date.now() / 1000);
const sampleSafeJwt = `${b64UrlEncode({ alg: "RS256", typ: "JWT", kid: "prod-2026-01" })}.${b64UrlEncode({
  sub: "usr_9f8a21c0",
  iss: "https://auth.example.com",
  aud: "api://bookings",
  iat: nowSec - 60,
  exp: nowSec + 900
})}.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c`;

function inspectJwt(raw) {
  if (!jwtHeaderEl || !jwtPayloadEl || !jwtFindingsEl || !jwtGradeEl) return;
  const token = (raw || "").trim();
  const parts = token.split(".");
  if (parts.length !== 3) {
    jwtHeaderEl.textContent = "{}";
    jwtPayloadEl.textContent = "{}";
    jwtGradeEl.textContent = "INVALID FORMAT";
    jwtGradeEl.className = "lab-badge warn";
    jwtFindingsEl.innerHTML = `<div class="finding-item warn"><strong>Not a 3-segment JWT</strong><span>Expected header.payload.signature format.</span></div>`;
    return;
  }

  let header;
  let payload;
  try {
    header = b64UrlDecode(parts[0]);
    payload = b64UrlDecode(parts[1]);
  } catch {
    jwtGradeEl.textContent = "DECODE ERROR";
    jwtGradeEl.className = "lab-badge bad";
    jwtFindingsEl.innerHTML = `<div class="finding-item bad"><strong>Malformed Base64URL JSON</strong><span>Header or payload could not be decoded safely.</span></div>`;
    return;
  }

  jwtHeaderEl.textContent = JSON.stringify(header, null, 2);
  jwtPayloadEl.textContent = JSON.stringify(payload, null, 2);

  const findings = [];
  let severity = "ok";

  const alg = String(header.alg || "").toLowerCase();
  if (!alg || alg === "none") {
    severity = "bad";
    findings.push({ lvl: "bad", title: "Critical: Unsigned token (alg: none)", desc: "Attackers can forge arbitrary claims without a valid signature. Reject alg=none on the server." });
  } else if (alg.startsWith("hs")) {
    if (severity === "ok") severity = "warn";
    findings.push({ lvl: "warn", title: `Symmetric signing (${header.alg})`, desc: "Ensure a high-entropy secret (>=256-bit) or prefer asymmetric RS256/ES256 for distributed services." });
  } else {
    findings.push({ lvl: "ok", title: `Asymmetric algorithm (${header.alg})`, desc: "Good choice for verifying tokens across microservices without sharing signing keys." });
  }

  if (!parts[2]) {
    severity = "bad";
    findings.push({ lvl: "bad", title: "Missing signature segment", desc: "Token has no cryptographic signature attached." });
  }

  if (!payload.exp) {
    severity = "bad";
    findings.push({ lvl: "bad", title: "Missing expiration claim (exp)", desc: "Non-expiring tokens remain valid forever if leaked. Enforce short-lived access tokens (e.g., 15m)." });
  } else {
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      if (severity === "ok") severity = "warn";
      findings.push({ lvl: "warn", title: "Token is expired", desc: "Server should reject this token immediately on signature & claim validation." });
    } else if (payload.iat && payload.exp - payload.iat > 86400) {
      if (severity === "ok") severity = "warn";
      findings.push({ lvl: "warn", title: "Long token lifetime (>24h)", desc: "Shorten access token TTL and use rotating refresh tokens." });
    } else {
      findings.push({ lvl: "ok", title: "Short-lived expiration (exp) present", desc: "Token lifetime is bounded, limiting replay window." });
    }
  }

  const sensitiveKeys = Object.keys(payload).filter((k) => /pass|secret|ssn|card|token|key/i.test(k));
  if (sensitiveKeys.length) {
    severity = "bad";
    findings.push({ lvl: "bad", title: `Sensitive claim exposed: ${sensitiveKeys.join(", ")}`, desc: "JWT payloads are Base64URL-encoded, not encrypted. Never place secrets or hashes inside claims." });
  }

  if (!payload.iss || !payload.aud) {
    if (severity === "ok") severity = "warn";
    findings.push({ lvl: "warn", title: "Missing iss or aud claim", desc: "Validate issuer (iss) and audience (aud) to prevent cross-service token confusion." });
  }

  jwtGradeEl.textContent = severity === "bad" ? "HIGH RISK" : severity === "warn" ? "NEEDS HARDENING" : "HARDENED";
  jwtGradeEl.className = `lab-badge ${severity}`;
  jwtFindingsEl.innerHTML = findings
    .map((f) => `<div class="finding-item ${f.lvl}"><strong>${f.title}</strong><span>${f.desc}</span></div>`)
    .join("");
}

jwtInput?.addEventListener("input", () => inspectJwt(jwtInput.value));
document.getElementById("jwt-sample-vuln")?.addEventListener("click", () => {
  jwtInput.value = sampleVulnJwt;
  inspectJwt(sampleVulnJwt);
});
document.getElementById("jwt-sample-safe")?.addEventListener("click", () => {
  jwtInput.value = sampleSafeJwt;
  inspectJwt(sampleSafeJwt);
});

if (jwtInput) {
  jwtInput.value = sampleVulnJwt;
  inspectJwt(sampleVulnJwt);
}

// --- Lab 2: HTTP Security Header Hardening Generator ---
const headerDefs = {
  csp: ["Content-Security-Policy", "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'"],
  hsts: ["Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload"],
  nosniff: ["X-Content-Type-Options", "nosniff"],
  frame: ["X-Frame-Options", "DENY"],
  referrer: ["Referrer-Policy", "strict-origin-when-cross-origin"],
  permissions: ["Permissions-Policy", "camera=(), microphone=(), geolocation=()"]
};

let hdrTarget = "aspnet";
const hdrOut = document.getElementById("hdr-output");
const hdrGrade = document.getElementById("hdr-grade");

function renderHeaders() {
  if (!hdrOut || !hdrGrade) return;
  const active = Array.from(document.querySelectorAll("#hdr-toggles input:checked")).map((i) => i.dataset.hdr);
  const count = active.length;
  const grade = count === 6 ? "A+" : count === 5 ? "A" : count >= 3 ? "B" : count >= 1 ? "C" : "F";
  hdrGrade.textContent = `GRADE: ${grade}`;
  hdrGrade.className = `lab-badge ${count >= 5 ? "ok" : count >= 3 ? "warn" : "bad"}`;

  if (count === 0) {
    hdrOut.textContent = "// Select at least one security header to generate config.";
    return;
  }

  if (hdrTarget === "aspnet") {
    const lines = active.map((k) => `    ctx.Response.Headers["${headerDefs[k][0]}"] = "${headerDefs[k][1]}";`).join("\n");
    hdrOut.textContent = `// Program.cs — ASP.NET Core Security Headers Middleware\napp.Use(async (ctx, next) =>\n{\n${lines}\n    await next();\n});`;
  } else if (hdrTarget === "express") {
    const lines = active.map((k) => `  res.setHeader("${headerDefs[k][0]}", "${headerDefs[k][1]}");`).join("\n");
    hdrOut.textContent = `// middleware/securityHeaders.js — Node.js / Express\nexport function securityHeaders(req, res, next) {\n${lines}\n  next();\n}`;
  } else {
    const lines = active.map((k) => `add_header ${headerDefs[k][0]} "${headerDefs[k][1]}" always;`).join("\n");
    hdrOut.textContent = `# nginx.conf — Server Block Security Headers\n${lines}`;
  }
}

document.querySelectorAll("#hdr-toggles input").forEach((el) => el.addEventListener("change", renderHeaders));
document.querySelectorAll("#hdr-targets button").forEach((btn) => {
  btn.addEventListener("click", () => {
    hdrTarget = btn.dataset.target;
    document.querySelectorAll("#hdr-targets button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderHeaders();
  });
});

document.getElementById("hdr-copy")?.addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText(hdrOut.textContent);
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = "Copy Config"; }, 1500);
  } catch { /* noop */ }
});

renderHeaders();

// --- Lab 3: Secret Leak & Shannon Entropy Scanner ---
const secInput = document.getElementById("sec-input");
const secFindingsEl = document.getElementById("sec-findings");
const secStatusEl = document.getElementById("sec-status");
const secEntropyVal = document.getElementById("sec-entropy-val");
const secEntropyFill = document.getElementById("sec-entropy-fill");

const secretRules = [
  { name: "AWS Access Key ID", regex: /\bAKIA[0-9A-Z]{16}\b/g, lvl: "bad" },
  { name: "GitHub Personal Access Token", regex: /\b(?:ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,})\b/g, lvl: "bad" },
  { name: "API Secret Key (sk-...)", regex: /\bsk-[A-Za-z0-9_-]{20,}\b/g, lvl: "bad" },
  { name: "Private Key Block (PEM)", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g, lvl: "bad" },
  { name: "Hardcoded Bearer / JWT", regex: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*/g, lvl: "warn" },
  { name: "Hardcoded Password Assignment", regex: /(?:password|passwd|db_pass)\s*[:=]\s*["']?[^\s"']{6,}/gi, lvl: "warn" }
];

function shannonEntropy(str) {
  if (!str) return 0;
  const freq = {};
  for (const ch of str) freq[ch] = (freq[ch] || 0) + 1;
  let e = 0;
  for (const count of Object.values(freq)) {
    const p = count / str.length;
    e -= p * Math.log2(p);
  }
  return e;
}

const sampleLeakSnippet = `# Example .env with accidental secrets (dummy values)
APP_ENV=production
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
GITHUB_TOKEN=ghp_1234567890abcdef1234567890abcdef1234
DB_PASSWORD="SuperSecretProdPassword2026!"`;

const sampleCleanSnippet = `# Hardened .env.example — values injected via Vault / GitHub Secrets
APP_ENV=production
AWS_REGION=eu-west-1
DATABASE_HOST=db.internal.local
LOG_LEVEL=info`;

function scanSecrets(text) {
  if (!secFindingsEl || !secStatusEl || !secEntropyVal || !secEntropyFill) return;
  const tokens = (text || "").split(/[\s"'=:,;]+/).filter((t) => t.length >= 12);
  let peak = 0;
  tokens.forEach((t) => { peak = Math.max(peak, shannonEntropy(t)); });

  secEntropyVal.textContent = `${peak.toFixed(2)} bits/char`;
  const pct = Math.min(100, (peak / 5.5) * 100);
  secEntropyFill.style.width = `${pct}%`;
  secEntropyFill.style.backgroundColor = peak > 4.2 ? "var(--danger)" : peak > 3.5 ? "var(--warn)" : "var(--accent)";

  const hits = [];
  secretRules.forEach((rule) => {
    const matches = text.match(rule.regex);
    if (matches && matches.length) {
      hits.push({
        lvl: rule.lvl,
        title: `${rule.name} (${matches.length} match${matches.length > 1 ? "es" : ""})`,
        desc: "Remove from source control, rotate immediately, and inject via a secrets manager or CI/CD encrypted secrets."
      });
    }
  });

  if (hits.length === 0 && peak > 4.3) {
    hits.push({
      lvl: "warn",
      title: "High-entropy string detected",
      desc: "A token exceeds 4.3 bits/char entropy — verify it is not an unmasked API key or signing secret."
    });
  }

  if (hits.length === 0) {
    secStatusEl.textContent = "CLEAN";
    secStatusEl.className = "lab-badge ok";
    secFindingsEl.innerHTML = `<div class="finding-item"><strong>No hardcoded secrets detected</strong><span>Zero known credential signatures or suspicious high-entropy tokens found.</span></div>`;
  } else {
    const hasBad = hits.some((h) => h.lvl === "bad");
    secStatusEl.textContent = hasBad ? `${hits.length} LEAK(S) FOUND` : "REVIEW NEEDED";
    secStatusEl.className = `lab-badge ${hasBad ? "bad" : "warn"}`;
    secFindingsEl.innerHTML = hits
      .map((h) => `<div class="finding-item ${h.lvl}"><strong>${h.title}</strong><span>${h.desc}</span></div>`)
      .join("");
  }
}

secInput?.addEventListener("input", () => scanSecrets(secInput.value));
document.getElementById("sec-sample-leak")?.addEventListener("click", () => {
  secInput.value = sampleLeakSnippet;
  scanSecrets(sampleLeakSnippet);
});
document.getElementById("sec-sample-clean")?.addEventListener("click", () => {
  secInput.value = sampleCleanSnippet;
  scanSecrets(sampleCleanSnippet);
});

if (secInput) {
  secInput.value = sampleLeakSnippet;
  scanSecrets(sampleLeakSnippet);
}

// ============================================================
// AppSec Playbooks & Field Notes (opens in slide-over drawer)
// ============================================================
const playbooks = [
  {
    id: "PLAYBOOK-01 // AUTHZ",
    time: "4 MIN READ",
    title: "Eliminating IDOR in ASP.NET & Node.js APIs",
    summary: "Why authentication is never authorization — and how binding database queries to verified subject claims eliminates broken object-level access control.",
    highlights: [
      "Never trust client-supplied userId or tenantId in request bodies or query strings",
      "Push ownership predicates directly into ORM/SQL queries (.Where(r => r.Id == id && r.OwnerId == sub))",
      "Prefer non-enumerable UUIDs/GUIDs and return 404 on unauthorized lookups to avoid existence oracle leaks",
      "Add automated negative-case integration tests verifying User A cannot read or mutate User B's records"
    ],
    security: "Broken Access Control remains #1 on OWASP Top 10 because scanners rarely catch business-logic ownership bugs — enforce it structurally in code and PR reviews.",
    tags: ["OWASP A01", "C# / .NET", "Node.js", "AuthZ"],
    url: "https://github.com/Jolayemisamuel"
  },
  {
    id: "PLAYBOOK-02 // DEVSECOPS",
    time: "5 MIN READ",
    title: "High-Signal Semgrep & Trivy Gates in GitHub Actions",
    summary: "How to introduce automated SAST, SCA, and container scanning without drowning developers in false positives or broken builds.",
    highlights: [
      "Lock down workflow permissions to contents: read by default and pin third-party actions to full commit SHAs",
      "Start Semgrep in diff-aware PR mode on high-confidence security rules before expanding coverage",
      "Fail builds only on actionable HIGH/CRITICAL reachable CVEs with known fixes in Trivy",
      "Pair every blocking check with a one-line remediation hint so engineers can fix it in minutes"
    ],
    security: "Developer trust is the scarcest resource in AppSec. Noisy pipelines get bypassed; high-signal pipelines become habits.",
    tags: ["GitHub Actions", "Semgrep", "Trivy", "CI/CD"],
    url: "https://github.com/Jolayemisamuel"
  },
  {
    id: "PLAYBOOK-03 // AI APPSEC",
    time: "4 MIN READ",
    title: "Evaluating AI Autonomous Pentesting in Real SDLCs",
    summary: "Practical lessons from testing agentic security tooling like ARTEX and MCP codebase intelligence alongside traditional manual testing.",
    highlights: [
      "Require evidence-backed proof (HTTP trace, reproducible payload) before escalating any AI-generated finding",
      "Use AI agents for broad surface mapping and repetitive parameter fuzzing, freeing humans for complex auth & business-logic chains",
      "Run self-hosted or isolated model endpoints when auditing proprietary codebases to avoid data leakage",
      "Pair codebase intelligence (MCP) with threat models to focus offensive testing on high-impact endpoints"
    ],
    security: "AI doesn't replace AppSec judgment — it multiplies coverage when paired with strict validation and developer context.",
    tags: ["AI Security", "ARTEX", "MCP", "Pentesting"],
    url: "https://github.com/Jolayemisamuel/ARTEX"
  }
];

const playbooksGrid = document.getElementById("playbooks-grid");
if (playbooksGrid) {
  playbooks.forEach((pb) => {
    const card = document.createElement("article");
    card.className = "playbook-card spotlight";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Read ${pb.title}`);
    card.innerHTML = `
      <div class="pb-meta">
        <span>${pb.id}</span>
        <span class="pb-time">${pb.time}</span>
      </div>
      <h3>${pb.title}</h3>
      <p>${pb.summary}</p>
      <span class="pb-read">Read Playbook →</span>
    `;
    card.addEventListener("click", () => openDrawer(pb));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDrawer(pb);
      }
    });
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
    playbooksGrid.appendChild(card);
  });
}

// ============================================================
// Multi-Surface Attack Chain -> Defense-in-Depth Simulator
// ============================================================
const attackSurfaces = {
  api: {
    target: "SURFACE: MULTI-TENANT WEB / ERP API",
    stages: [
      {
        step: "STAGE 01 // RECON & ENUMERATION",
        title: "Endpoint Discovery & Verbose Error Leakage",
        finding: "Stack Trace & Sequential API Route Exposure (CWE-209)",
        severity: "medium",
        sevLabel: "MEDIUM · CVSS 5.3",
        attack: "An attacker fuzzes REST routes and triggers malformed requests. Verbose ASP.NET / Node.js stack traces leak controller names, ORM structure, and sequential integer IDs.",
        defense: "I enforce generic error handlers, disable debug middleware in production, validate schemas at the edge, and map exposed routes early during threat modeling.",
        skills: ["Threat Modeling", "API Hardening", "OWASP ASVS"]
      },
      {
        step: "STAGE 02 // LATERAL DATA ACCESS",
        title: "Broken Object-Level Authorization (IDOR)",
        finding: "Unscoped Object Lookup on /api/bookings/{id} (CWE-639)",
        severity: "high",
        sevLabel: "HIGH · CVSS 8.1",
        attack: "Using a low-privilege account, the attacker increments booking IDs and extracts other tenants' PII, invoices, and private records because ownership is never verified server-side.",
        defense: "I scope every database query directly to the authenticated subject claim, enforce UUIDs, write custom Semgrep rules to flag unscoped lookups, and add negative authZ tests.",
        skills: ["Code Audit", "Semgrep", "AuthZ Design"]
      },
      {
        step: "STAGE 03 // DATABASE COMPROMISE",
        title: "SQL Injection in Query Filter",
        finding: "Unsanitized String Interpolation in SQL Query (CWE-89)",
        severity: "critical",
        sevLabel: "CRITICAL · CVSS 9.8",
        attack: "The attacker injects a UNION payload into a status filter parameter, bypassing application logic to dump user credential tables and administrative records.",
        defense: "I enforce parameterized prepared statements, strict allow-list validation on query inputs, and SAST PR gates that block raw SQL string concatenation before merge.",
        skills: ["SAST Gates", "Secure Coding", "Input Allow-Lists"]
      },
      {
        step: "STAGE 04 // FULL EXFILTRATION",
        title: "Unbounded Data Exposure & Missing Browser Defenses",
        finding: "Raw Entity Serialization & Missing CSP / HSTS Headers",
        severity: "critical",
        sevLabel: "CRITICAL · CVSS 9.1",
        attack: "Chaining over-exposed API responses with missing CSP/HSTS headers lets the attacker exfiltrate sensitive payloads and hijack active admin sessions.",
        defense: "I enforce explicit DTO projections, least-privilege DB roles, hardened security headers (CSP, HSTS, X-Frame-Options), and verify the live surface with Burp Suite.",
        skills: ["Burp Suite", "Security Headers", "Least Privilege"]
      }
    ]
  },
  auth: {
    target: "SURFACE: AUTHENTICATION & JWT SESSION LAYER",
    stages: [
      {
        step: "STAGE 01 // TOKEN RECON",
        title: "Sensitive Claims Exposed in JWT Payload",
        finding: "Unencrypted PII & Internal Roles in Base64URL Claims (CWE-200)",
        severity: "medium",
        sevLabel: "MEDIUM · CVSS 5.9",
        attack: "The attacker decodes their own JWT locally and discovers internal role names, tenant IDs, and sensitive user fields stored directly inside the token payload.",
        defense: "I keep JWT payloads minimal (opaque sub, iss, aud, exp only), strip PII/secrets from claims, and keep sensitive authorization state server-side.",
        skills: ["JWT Auditing", "Privacy by Design", "Threat Modeling"]
      },
      {
        step: "STAGE 02 // SIGNATURE BYPASS",
        title: "Algorithm Confusion & Weak Signing Secret",
        finding: "Accepting alg:none or Brute-Forceable HS256 Secret (CWE-347)",
        severity: "critical",
        sevLabel: "CRITICAL · CVSS 9.8",
        attack: "The attacker strips the signature with alg:none or cracks a weak HS256 secret offline, allowing them to forge valid tokens for any user in the system.",
        defense: "I mandate asymmetric RS256/ES256 signing with strict server-side algorithm allow-lists, key rotation via JWKS, and automated token validation checks.",
        skills: ["Crypto Hygiene", "Code Review", "OWASP A07"]
      },
      {
        step: "STAGE 03 // SESSION PERSISTENCE",
        title: "Non-Expiring Token Replay",
        finding: "Missing exp Claim & No Token Revocation Strategy (CWE-613)",
        severity: "high",
        sevLabel: "HIGH · CVSS 7.5",
        attack: "A stolen token from browser storage or logs remains valid indefinitely — even after password reset or logout — giving the attacker persistent access.",
        defense: "I enforce short-lived 15-minute access tokens, rotating HttpOnly refresh tokens with reuse detection, and strict iss/aud/exp validation on every request.",
        skills: ["Session Hardening", "Secure SDLC", "DAST / Burp"]
      },
      {
        step: "STAGE 04 // ADMIN TAKEOVER",
        title: "Vertical Privilege Escalation to Superadmin",
        finding: "Client-Trusted Role Claim Without Server RBAC Check (CWE-269)",
        severity: "critical",
        sevLabel: "CRITICAL · CVSS 9.6",
        attack: "With a forged or stale elevated claim, the attacker accesses admin endpoints, creates backdoor accounts, and takes full control of the tenant environment.",
        defense: "I enforce centralized server-side RBAC policies, step-up verification for sensitive admin actions, and automated negative-case authorization tests in CI.",
        skills: ["RBAC Enforcement", "AuthZ Testing", "Burp Suite"]
      }
    ]
  },
  cicd: {
    target: "SURFACE: CI/CD PIPELINES & SOFTWARE SUPPLY CHAIN",
    stages: [
      {
        step: "STAGE 01 // CREDENTIAL FOOTHOLD",
        title: "Hardcoded Secrets in Git History",
        finding: "Leaked Cloud Keys & PATs Committed in .env (CWE-798)",
        severity: "critical",
        sevLabel: "CRITICAL · CVSS 9.1",
        attack: "An attacker scans public or leaked commits and harvests an active AWS key or GitHub PAT, gaining immediate access to repositories and build infrastructure.",
        defense: "I deploy pre-commit and CI secret scanning, rotate exposed credentials immediately, and replace static keys with OIDC short-lived federation and encrypted secret stores.",
        skills: ["Secret Scanning", "OIDC / Vault", "DevSecOps"]
      },
      {
        step: "STAGE 02 // PIPELINE INJECTION",
        title: "Compromised Mutable Third-Party Action",
        finding: "Unpinned GitHub Action Referenced via @main Tag (CWE-829)",
        severity: "high",
        sevLabel: "HIGH · CVSS 8.4",
        attack: "A third-party workflow action referenced by a mutable branch tag is hijacked upstream, silently executing malicious code inside the CI runner during every PR.",
        defense: "I pin all third-party GitHub Actions to immutable 40-character commit SHAs, audit workflow dependencies, and restrict untrusted pull_request_target triggers.",
        skills: ["Supply-Chain Security", "GitHub Actions", "SHA Pinning"]
      },
      {
        step: "STAGE 03 // TOKEN ESCALATION",
        title: "Over-Privileged CI/CD Workflow Token",
        finding: "Default write-all GITHUB_TOKEN Permissions (CWE-269)",
        severity: "high",
        sevLabel: "HIGH · CVSS 8.2",
        attack: "From a compromised build step, the attacker leverages an over-scoped GITHUB_TOKEN to push unauthorized commits directly to main or tamper with releases.",
        defense: "I lock down every workflow with explicit permissions: contents: read at the root, grant granular job-level scopes only where needed, and enforce branch protection.",
        skills: ["Least Privilege", "CI/CD Hardening", "OWASP CI/CD"]
      },
      {
        step: "STAGE 04 // POISONED RELEASE",
        title: "Backdoored Build Shipped to Production",
        finding: "No Automated SAST / SCA Gate or Artifact Verification",
        severity: "critical",
        sevLabel: "CRITICAL · CVSS 9.8",
        attack: "Without security gates or provenance checks, malicious dependencies or tampered build outputs deploy straight to production users undetected.",
        defense: "I embed high-signal Semgrep SAST, Trivy SCA/container gates, dependency lockfiles, and signed release verification so poisoned builds fail before merge.",
        skills: ["Semgrep", "Trivy", "Build Integrity"]
      }
    ]
  },
  cloud: {
    target: "SURFACE: CONTAINERS, CLOUD & RUNTIME",
    stages: [
      {
        step: "STAGE 01 // ENTRY VIA IMAGE",
        title: "Vulnerable OS & Runtime Packages in Container",
        finding: "Critical Unpatched RCE CVEs in Bloated Base Image (CWE-1104)",
        severity: "high",
        sevLabel: "HIGH · CVSS 8.6",
        attack: "An attacker exploits a known RCE vulnerability in an outdated library shipped inside a bloated base image to gain shell execution inside the running container.",
        defense: "I strip images down to minimal Alpine/distroless bases, remove unnecessary shells/packages, and enforce Trivy HIGH/CRITICAL image gates on every CI build.",
        skills: ["Trivy", "Docker Hardening", "SCA"]
      },
      {
        step: "STAGE 02 // CONTAINER ESCALATION",
        title: "Root Execution & Writable Container Filesystem",
        finding: "Container Running as UID 0 with Excess Linux Capabilities (CWE-250)",
        severity: "high",
        sevLabel: "HIGH · CVSS 7.8",
        attack: "Because the app runs as root with full Linux capabilities and a writable filesystem, the attacker drops persistence tools and probes for host escape paths.",
        defense: "I enforce non-root USER directives, read-only root filesystems, dropped Linux capabilities (cap_drop: ALL), and hardened runtime profiles.",
        skills: ["Linux Hardening", "Container Security", "Least Privilege"]
      },
      {
        step: "STAGE 03 // CLOUD LATERAL PIVOT",
        title: "Over-Permissive Cloud IAM & Metadata Abuse",
        finding: "SSRF / Exposed Metadata Credential Theft & Wildcard IAM",
        severity: "critical",
        sevLabel: "CRITICAL · CVSS 9.0",
        attack: "From inside the workload, the attacker queries cloud metadata endpoints or abuses wildcard IAM policies to pivot into storage buckets and production databases.",
        defense: "I enforce IMDSv2, tightly scoped workload IAM roles, egress network segmentation, and SSRF protections on all outbound HTTP fetchers.",
        skills: ["Cloud Security", "Network Segmentation", "SSRF Defense"]
      },
      {
        step: "STAGE 04 // UNDETECTED PERSISTENCE",
        title: "Blind Spots Across Assets & Live Surfaces",
        finding: "Missing Asset Inventory & Continuous Verification (CWE-778)",
        severity: "high",
        sevLabel: "HIGH · CVSS 8.0",
        attack: "Shadow services and untracked endpoints leave the attacker with long-term persistence across the environment without triggering triage alerts.",
        defense: "I combine asset visibility, prioritized vulnerability triage, and continuous offensive validation (Burp Suite & AI-assisted pentesting like ARTEX) to close blind spots.",
        skills: ["Risk Triage", "Asset Visibility", "AI Pentesting"]
      }
    ]
  }
};

let activeSurface = "api";
const defendedMap = {
  api: [false, false, false, false],
  auth: [false, false, false, false],
  cicd: [false, false, false, false],
  cloud: [false, false, false, false]
};

const kcStagesEl = document.getElementById("kc-stages");
const kcStatusBar = document.getElementById("kc-status-bar");
const kcStatusDot = document.getElementById("kc-status-dot");
const kcStatusText = document.getElementById("kc-status-text");
const kcSurfaceTarget = document.getElementById("kc-surface-target");
const kcAllAttackBtn = document.getElementById("kc-all-attack");
const kcAllDefendBtn = document.getElementById("kc-all-defend");

function renderKillChain() {
  if (!kcStagesEl) return;
  const surface = attackSurfaces[activeSurface];
  const flags = defendedMap[activeSurface];
  const blockedCount = flags.filter(Boolean).length;
  const total = surface.stages.length;

  kcSurfaceTarget.textContent = surface.target;

  if (blockedCount === 0) {
    kcStatusBar.className = "kc-status-bar";
    kcStatusDot.className = "kc-status-dot";
    kcStatusText.textContent = `${total} / ${total} STAGES EXPLOITABLE — FULL SYSTEM TAKEOVER PATH OPEN`;
  } else if (blockedCount < total) {
    kcStatusBar.className = "kc-status-bar partial";
    kcStatusDot.className = "kc-status-dot warn";
    kcStatusText.textContent = `${blockedCount} / ${total} STAGES BLOCKED — CHAIN DISRUPTED (${total - blockedCount} EXPOSURE${total - blockedCount > 1 ? "S" : ""} REMAINING)`;
  } else {
    kcStatusBar.className = "kc-status-bar secured";
    kcStatusDot.className = "kc-status-dot ok";
    kcStatusText.textContent = `${total} / ${total} STAGES BLOCKED — DEFENSE-IN-DEPTH ACTIVE ACROSS ENTIRE SURFACE`;
  }

  kcAllAttackBtn?.classList.toggle("active", blockedCount === 0);
  kcAllDefendBtn?.classList.toggle("active", blockedCount === total);

  kcStagesEl.innerHTML = "";
  surface.stages.forEach((st, idx) => {
    const isDefended = flags[idx];
    const card = document.createElement("article");
    card.className = `kc-card${isDefended ? " defended" : ""}`;
    card.innerHTML = `
      <div class="kc-card-top">
        <span class="kc-step-label">${st.step}</span>
        <div class="kc-sev-wrap">
          <span class="sev-pill ${st.severity}">${st.sevLabel}</span>
          <span class="kc-state-pill">${isDefended ? "BLOCKED" : "EXPLOITABLE"}</span>
        </div>
      </div>
      <h3>${st.title}</h3>
      <div class="kc-finding"><span>FINDING:</span>${st.finding}</div>
      <p class="kc-story">${st.attack}</p>
      ${isDefended ? `
        <div class="kc-defense-box">
          <strong>MY APPSEC COUNTERMEASURE</strong>
          <p>${st.defense}</p>
        </div>` : ""}
      <div class="kc-card-foot">
        <div class="kc-skills">${st.skills.map((s) => `<span>${s}</span>`).join("")}</div>
        <button type="button" class="kc-toggle-stage">${isDefended ? "Simulate Exploit" : "Apply Defense →"}</button>
      </div>
    `;
    card.querySelector(".kc-toggle-stage")?.addEventListener("click", () => {
      defendedMap[activeSurface][idx] = !defendedMap[activeSurface][idx];
      renderKillChain();
    });
    kcStagesEl.appendChild(card);
  });
}

document.querySelectorAll(".kc-surface").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeSurface = btn.dataset.surface;
    document.querySelectorAll(".kc-surface").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderKillChain();
  });
});

kcAllAttackBtn?.addEventListener("click", () => {
  defendedMap[activeSurface] = [false, false, false, false];
  renderKillChain();
});

kcAllDefendBtn?.addEventListener("click", () => {
  defendedMap[activeSurface] = [true, true, true, true];
  renderKillChain();
});

renderKillChain();
