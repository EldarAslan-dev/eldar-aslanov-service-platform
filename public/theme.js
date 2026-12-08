try {
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.dataset.theme = "dark";
    document.querySelector('meta[name="theme-color"]').content = "#18181B";
  }
} catch {
  // The document's light mode works when storage is blocked.
}
