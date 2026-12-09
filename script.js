// Theme toggle
const root = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");
const themeLabel = themeBtn?.querySelector(".theme-label");

function syncThemeLabel() {
  if (!themeLabel) return;
  themeLabel.textContent = root.dataset.theme === "dark" ? "Light" : "Dark";
}

syncThemeLabel();

themeBtn?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
  syncThemeLabel();
});

// Project filtering
const filterButtons = document.querySelectorAll(".filter");
const projectRows = document.querySelectorAll(".project-row");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    projectRows.forEach((row) => {
      const match = filter === "all" || row.dataset.category === filter;
      row.classList.toggle("hidden", !match);
    });
  });
});

// Copy email
const copyBtn = document.getElementById("copy-email");
copyBtn?.addEventListener("click", async () => {
  const email = copyBtn.dataset.email || "sjolayemi@gmail.com";
  try {
    await navigator.clipboard.writeText(email);
    copyBtn.textContent = "Copied";
    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1600);
  } catch {
    window.location.href = `mailto:${email}`;
  }
});

// Footer year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
