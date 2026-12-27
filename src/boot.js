// Runs before the first paint, on the first page (the CV) only: shows the opening screen once per visit. Everything under it is already there and can be pressed
try {
  if (!sessionStorage.getItem("ua-in") && !location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    sessionStorage.setItem("ua-in", "1");
    const root = document.documentElement; root.classList.add("boot");
    setTimeout(() => root.classList.add("open"), 750); setTimeout(() => root.classList.remove("boot", "open"), 1350);
  }
} catch {}
