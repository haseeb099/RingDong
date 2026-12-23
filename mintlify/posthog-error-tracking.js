// Mintlify injects every .js file in the content directory on each page.
// Mintlify loads posthog-js itself (docs.json -> integrations.posthog); this turns on
// its built-in exception autocapture (window.onerror + unhandledrejection) once it is ready.
(function () {
  var attempts = 0;
  var timer = setInterval(function () {
    attempts += 1;
    var ph = window.posthog;
    if (ph && typeof ph.startExceptionAutocapture === 'function') {
      clearInterval(timer);
      try {
        ph.startExceptionAutocapture();
      } catch (e) {
        // never let analytics break the page
      }
    } else if (attempts >= 50) {
      clearInterval(timer);
    }
  }, 200);
})();
