(function () {
  "use strict";

  var sections = Array.prototype.slice.call(
    document.querySelectorAll(".lang-section")
  );
  if (!sections.length) {
    return;
  }

  var buttons = Array.prototype.slice.call(
    document.querySelectorAll("[data-set-lang]")
  );
  var links = Array.prototype.slice.call(
    document.querySelectorAll("a[data-keep-language]")
  );
  var supported = sections
    .map(function (section) {
      return section.getAttribute("data-lang");
    })
    .filter(Boolean);

  document.documentElement.classList.add("js");

  function normalizeLanguage(value) {
    if (!value) {
      return null;
    }
    var lower = String(value).toLowerCase();
    if (supported.indexOf(value) !== -1) {
      return value;
    }
    if (
      lower.indexOf("hant") !== -1 ||
      lower.indexOf("zh-tw") === 0 ||
      lower.indexOf("zh-hk") === 0 ||
      lower.indexOf("zh-mo") === 0 ||
      lower.indexOf("-tw") !== -1 ||
      lower.indexOf("-hk") !== -1 ||
      lower.indexOf("-mo") !== -1
    ) {
      return "zh-Hant";
    }
    if (lower === "zh" || lower === "zh-hans" || lower.indexOf("zh-cn") === 0 || lower.indexOf("zh-sg") === 0 || lower.indexOf("zh-") === 0) {
      return "zh-Hans";
    }
    if (lower.indexOf("en") === 0) {
      return "en";
    }
    return null;
  }

  function initialLanguage() {
    var query = new URLSearchParams(window.location.search);
    var fromQuery = normalizeLanguage(query.get("lang"));
    if (fromQuery && supported.indexOf(fromQuery) !== -1) {
      return fromQuery;
    }
    var fromBrowser = normalizeLanguage(navigator.language || navigator.userLanguage);
    if (fromBrowser && supported.indexOf(fromBrowser) !== -1) {
      return fromBrowser;
    }
    return supported.indexOf("en") !== -1 ? "en" : supported[0];
  }

  function applyLanguage(language) {
    var selected = null;
    sections.forEach(function (section) {
      var active = section.getAttribute("data-lang") === language;
      section.classList.toggle("active", active);
      if (active) {
        selected = section;
      }
    });
    if (!selected) {
      return;
    }

    document.documentElement.lang = language;
    var title = selected.getAttribute("data-title");
    if (title) {
      document.title = title;
    }

    buttons.forEach(function (button) {
      button.setAttribute(
        "aria-pressed",
        button.getAttribute("data-set-lang") === language ? "true" : "false"
      );
    });

    links.forEach(function (link) {
      var base = link.getAttribute("data-base-href");
      if (!base) {
        base = link.getAttribute("href").split("?")[0];
        link.setAttribute("data-base-href", base);
      }
      link.setAttribute("href", base + "?lang=" + encodeURIComponent(language));
    });

    try {
      var url = new URL(window.location.href);
      url.searchParams.set("lang", language);
      window.history.replaceState(null, "", url.toString());
    } catch (error) {
      /* Older browsers: keep the language visible even if the URL cannot be updated. */
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyLanguage(button.getAttribute("data-set-lang"));
    });
  });

  applyLanguage(initialLanguage());
})();
