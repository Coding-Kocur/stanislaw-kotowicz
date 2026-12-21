/* Business CV: Polish is written in the page, English waits in data-en.
   The same file opens the print dialog for the PDF. */

(function () {
  "use strict";

  var root = document.documentElement;
  var button = document.querySelector("[data-lang-switch]");
  var nodes = document.querySelectorAll("[data-en]");

  button.addEventListener("click", function () {
    var next = root.lang === "pl" ? "en" : "pl";
    nodes.forEach(function (node) {
      if (node.dataset.pl === undefined) node.dataset.pl = node.innerHTML;
      node.innerHTML = node.dataset[next];
    });
    root.lang = next;
    button.textContent = next === "pl" ? "EN" : "PL";
    button.setAttribute("aria-label", next === "pl" ? "Switch to English" : "Przełącz na polski");
  });

  document.querySelector("[data-print]").addEventListener("click", function () {
    window.print();
  });
})();
