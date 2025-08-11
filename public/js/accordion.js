
export function setupAccordion() {
  const headers = document.querySelectorAll(".accordion-header");
  headers.forEach(header => {
    header.addEventListener("click", () => {
      const content = header.nextElementSibling;
      document.querySelectorAll(".accordion-content").forEach(panel => {
        if (panel !== content) panel.style.display = "none";
      });
      content.style.display = content.style.display === "block" ? "none" : "block";
    });
  });
}
