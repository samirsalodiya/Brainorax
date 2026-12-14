(() => {
  try {
    const theme = localStorage.getItem("aptora_theme");
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  } catch {
    // Theme preference is optional; the CSS default still applies.
  }
})();
