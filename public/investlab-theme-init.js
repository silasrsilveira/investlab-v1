(function () {
  try {
    var savedTheme = window.localStorage.getItem("investlab-theme");
    var isLight = savedTheme === "light";
    var root = document.documentElement;

    root.classList.toggle("theme-light", isLight);
    root.style.colorScheme = isLight ? "light" : "dark";
  } catch {
    document.documentElement.classList.remove("theme-light");
    document.documentElement.style.colorScheme = "dark";
  }
})();
