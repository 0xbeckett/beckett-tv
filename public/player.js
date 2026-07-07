/* beckett.tv — tiny router + player wiring. No dependencies.
 *
 * Video catalog. To add a video, add an entry here and drop its mp4 into the
 * deploy (see README). The `latest` entry is what "/" serves; its src is
 * always /video.mp4 so the newest render can be swapped in without a code
 * change. Archived videos live at /videos/<slug>.mp4 and are reached via a
 * path (/<slug>) or query (?v=<slug>).
 */
(function () {
  "use strict";

  var LATEST = "the-370-million-bug";

  var CATALOG = {
    "the-370-million-bug": {
      title: "The $370 Million Bug",
      runtime: "8:46",
      description:
        "A faceless dev-history explainer on one of software's most " +
        "expensive mistakes. AI voiceover, burned captions, ken-burns motion.",
      // The latest drop is served from /video.mp4 (swappable static asset).
      src: "/video.mp4",
    },
    // When a newer video ships, point the entry above (or a new one) at
    // /video.mp4 and give the previous drop an archival path, e.g.:
    // "the-370-million-bug": { ..., src: "/videos/the-370-million-bug.mp4" },
  };

  // Resolve the requested slug from the path (/the-370-million-bug) or the
  // ?v= query. Empty / unknown falls back to the latest drop.
  function resolveSlug() {
    var params = new URLSearchParams(window.location.search);
    var q = (params.get("v") || "").trim();
    if (q) return q;

    var path = window.location.pathname.replace(/^\/+|\/+$/g, "");
    if (path && path !== "index.html") return decodeURIComponent(path);

    return LATEST;
  }

  function pickEntry(slug) {
    if (CATALOG.hasOwnProperty(slug)) {
      return { slug: slug, entry: CATALOG[slug], found: true };
    }
    return { slug: LATEST, entry: CATALOG[LATEST], found: false };
  }

  function apply(entry, found, requestedSlug) {
    var video = document.getElementById("player");
    var source = document.getElementById("source");
    var fallback = document.getElementById("fallback-link");
    var titleEl = document.getElementById("title");
    var runtimeEl = document.getElementById("runtime");
    var descEl = document.getElementById("description");

    if (source && source.getAttribute("src") !== entry.src) {
      source.setAttribute("src", entry.src);
      video.setAttribute("poster", entry.src);
      video.load();
    }
    if (fallback) fallback.setAttribute("href", entry.src);

    if (titleEl) titleEl.textContent = entry.title;
    if (descEl) descEl.textContent = entry.description;
    if (runtimeEl) {
      runtimeEl.textContent = entry.runtime ? "RUNTIME " + entry.runtime : "";
    }

    document.title = entry.title + " — beckett.tv";

    if (!found && requestedSlug !== LATEST) {
      // Requested slug wasn't in the catalog; note it quietly.
      if (runtimeEl) {
        runtimeEl.textContent =
          '"' + requestedSlug + '" not found — showing the latest drop.';
      }
    }
  }

  function init() {
    var requested = resolveSlug();
    var resolved = pickEntry(requested);
    apply(resolved.entry, resolved.found, requested);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
