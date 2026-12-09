// Theme Toggle
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
let syncThreeTheme = null;

function toggleTheme() {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
  if (syncThreeTheme) syncThreeTheme(next);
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

// Scroll Progress Bar + Active Nav Section Tracking
const progressEl = document.getElementById("scroll-progress");
const navLinks = document.querySelectorAll(".nav-links a[data-section]");
const trackedSections = Array.from(navLinks)
  .map((a) => document.getElementById(a.dataset.section))
  .filter(Boolean);

window.addEventListener("scroll", () => {
  if (progressEl) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressEl.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  }
  const scrollMid = window.scrollY + window.innerHeight * 0.35;
  let currentId = "";
  for (const sec of trackedSections) {
    if (sec.offsetTop <= scrollMid) currentId = sec.id;
  }
  navLinks.forEach((a) => a.classList.toggle("active", a.dataset.section === currentId));
}, { passive: true });

// Three.js 3D Interactive Security Globe & Defense Topology
(function initThreeGlobe() {
  const container = document.getElementById("three-stage");
  if (!container || typeof THREE === "undefined") return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 7.6);

  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  function positionGlobe() {
    const wide = window.innerWidth > 980;
    globeGroup.position.set(wide ? 2.15 : 0, wide ? -0.05 : 0.35, 0);
    globeGroup.scale.setScalar(wide ? 1.0 : 0.78);
  }
  positionGlobe();

  // 1. Inner Core Geodesic Wireframe
  const wireGeo = new THREE.IcosahedronGeometry(2.05, 3);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    wireframe: true,
    transparent: true,
    opacity: 0.16
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  globeGroup.add(wireMesh);

  // 2. Surface Node Lattice (Fibonacci Sphere Points)
  const nodeCount = 420;
  const positions = new Float32Array(nodeCount * 3);
  const nodeVectors = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nodeCount; i++) {
    const y = 1 - (i / (nodeCount - 1)) * 2;
    const radiusAtY = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    const r = 2.08;
    const x = Math.cos(theta) * radiusAtY * r;
    const z = Math.sin(theta) * radiusAtY * r;
    const py = y * r;
    positions[i * 3] = x;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = z;
    nodeVectors.push(new THREE.Vector3(x, py, z));
  }
  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const pointsMat = new THREE.PointsMaterial({
    color: 0x34d399,
    size: 0.042,
    transparent: true,
    opacity: 0.85
  });
  const pointsCloud = new THREE.Points(pointsGeo, pointsMat);
  globeGroup.add(pointsCloud);

  // 3. Outer Shield Shell
  const shieldGeo = new THREE.IcosahedronGeometry(2.42, 1);
  const shieldMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    wireframe: true,
    transparent: true,
    opacity: 0.08
  });
  const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
  globeGroup.add(shieldMesh);

  // 4. Orbital Defense Rings + Travelling Satellites
  const rings = [];
  const ringConfigs = [
    { r: 2.75, rx: 1.15, ry: 0.35, color: 0x10b981, opacity: 0.32, speed: 0.012 },
    { r: 3.05, rx: -0.95, ry: 0.65, color: 0xf59e0b, opacity: 0.24, speed: -0.009 }
  ];

  ringConfigs.forEach((cfg) => {
    const ringGeo = new THREE.TorusGeometry(cfg.r, 0.008, 12, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.opacity
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(cfg.rx, cfg.ry, 0);

    const satGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const satMat = new THREE.MeshBasicMaterial({ color: cfg.color });
    const sat = new THREE.Mesh(satGeo, satMat);
    ring.add(sat);

    globeGroup.add(ring);
    rings.push({ ring, sat, r: cfg.r, speed: cfg.speed, angle: Math.random() * Math.PI * 2, mat: ringMat });
  });

  // 5. Animated 3D Threat-to-Shield Arcs
  const arcPackets = [];
  const arcMat = new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.34 });

  for (let i = 0; i < 9; i++) {
    const a = nodeVectors[Math.floor(Math.random() * nodeVectors.length)];
    const b = nodeVectors[Math.floor(Math.random() * nodeVectors.length)];
    if (a.distanceTo(b) < 1.8) continue;

    const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(2.75 + Math.random() * 0.45);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const curveGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
    const line = new THREE.Line(curveGeo, arcMat);
    globeGroup.add(line);

    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 10, 10),
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xf59e0b : 0x34d399 })
    );
    globeGroup.add(pkt);
    arcPackets.push({ curve, pkt, t: Math.random(), speed: 0.0045 + Math.random() * 0.004 });
  }

  // Theme sync for WebGL
  syncThreeTheme = (theme) => {
    const light = theme === "light";
    wireMat.color.setHex(light ? 0x059669 : 0x10b981);
    wireMat.opacity = light ? 0.2 : 0.16;
    pointsMat.color.setHex(light ? 0x047857 : 0x34d399);
    shieldMat.color.setHex(light ? 0x334155 : 0x94a3b8);
    shieldMat.opacity = light ? 0.12 : 0.08;
    arcMat.color.setHex(light ? 0x059669 : 0x34d399);
  };
  syncThreeTheme(root.dataset.theme);

  // Mouse Parallax + Drag-to-Orbit
  let targetRotX = 0.15;
  let targetRotY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;

  window.addEventListener("mousemove", (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (isDragging) {
      targetRotY += (e.clientX - lastX) * 0.006;
      targetRotX += (e.clientY - lastY) * 0.006;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  container.addEventListener("mousedown", (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener("mouseup", () => { isDragging = false; });

  window.addEventListener("resize", () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
    positionGlobe();
  });

  function animate() {
    if (!prefersReduced) {
      requestAnimationFrame(animate);
    }

    const scrollFactor = Math.min(window.scrollY / 900, 1);

    if (!isDragging && !prefersReduced) {
      targetRotY += 0.0022;
    }

    globeGroup.rotation.y += (targetRotY + pointerX * 0.28 - globeGroup.rotation.y) * 0.06;
    globeGroup.rotation.x += (targetRotX + pointerY * 0.18 + scrollFactor * 0.35 - globeGroup.rotation.x) * 0.06;
    shieldMesh.rotation.y -= 0.0012;
    shieldMesh.rotation.x += 0.0008;

    camera.position.z = 7.6 - scrollFactor * 0.9;

    rings.forEach((item) => {
      item.angle += item.speed;
      item.sat.position.set(Math.cos(item.angle) * item.r, Math.sin(item.angle) * item.r, 0);
    });

    arcPackets.forEach((p) => {
      p.t = (p.t + p.speed) % 1;
      p.pkt.position.copy(p.curve.getPoint(p.t));
    });

    renderer.render(scene, camera);
  }

  animate();
})();

// Magnetic Buttons
document.querySelectorAll(".magnetic").forEach((btn) => {
  btn.addEventListener("mousemove", (e) => {
    const rect = btn.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
    btn.style.transform = `translate(${x}px, ${y}px)`;
  });
  btn.addEventListener("mouseleave", () => {
    btn.style.transform = "";
  });
});

// Interactive AppSec Shell Modal
const shellModal = document.getElementById("shell-modal");
const consoleOutput = document.getElementById("console-output");
const consoleForm = document.getElementById("console-form");
const consoleInput = document.getElementById("console-input");

function openShell() {
  if (!shellModal) return;
  shellModal.hidden = false;
  shellModal.setAttribute("aria-hidden", "false");
  setTimeout(() => consoleInput?.focus(), 20);
}

function closeShell() {
  if (!shellModal) return;
  shellModal.hidden = true;
  shellModal.setAttribute("aria-hidden", "true");
}

document.getElementById("shell-open")?.addEventListener("click", openShell);
document.getElementById("shell-open-hud")?.addEventListener("click", openShell);
shellModal?.querySelectorAll("[data-shell-close]").forEach((el) => el.addEventListener("click", closeShell));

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

  document.getElementById("audit-checklist").innerHTML = view.checklist.map((item) => `<li>${item}</li>`).join("");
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

// Project Dossiers + 3D Perspective Tilt + Slide-Over Drawer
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
    card.className = `dossier-card spotlight tilt-card${p.featured ? " featured" : ""}`;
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

// Cursor Spotlight + Subtle 3D Tilt on Cards
document.querySelectorAll(".spotlight").forEach((el) => {
  el.addEventListener("mousemove", (e) => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);

    if (el.classList.contains("tilt-card")) {
      const rx = ((y / rect.height) - 0.5) * -5.5;
      const ry = ((x / rect.width) - 0.5) * 5.5;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
    }
  });
  el.addEventListener("mouseleave", () => {
    if (el.classList.contains("tilt-card")) {
      el.style.transform = "";
    }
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
  { label: "Open Interactive AppSec Shell", meta: "SHELL", run: () => openShell() },
  { label: "Run Live Posture Audit in Shell", meta: "AUDIT", run: () => { openShell(); runConsole("audit"); } },
  { label: "Jump to 01 // Live Code Audit (Break → Fix)", meta: "SECTION", run: () => location.assign("#inspector") },
  { label: "Jump to 02 // Secure SDLC Control Gates", meta: "SECTION", run: () => location.assign("#sdlc") },
  { label: "Jump to 03 // Project Dossiers", meta: "SECTION", run: () => location.assign("#projects") },
  { label: "Jump to 04 // Technical Arsenal", meta: "SECTION", run: () => location.assign("#arsenal") },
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
  } else if (e.key === "`" && document.activeElement?.tagName !== "INPUT") {
    e.preventDefault();
    shellModal.hidden ? openShell() : closeShell();
  } else if (e.key === "Escape") {
    if (!cmdModal.hidden) closePalette();
    if (!drawer.hidden) closeDrawer();
    if (!shellModal.hidden) closeShell();
  }
});

// Scroll Reveal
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
