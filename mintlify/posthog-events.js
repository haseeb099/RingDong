// Mintlify injects every .js file in the content directory on each page.
// Mintlify loads posthog-js itself (docs.json -> integrations.posthog); this adds custom
// events for docs actions that pageviews and autocapture do not name.
// Visitors are anonymous (no accounts on this site), so events are attributed by posthog-js
// to its anonymous id. No PII is sent: search text is never captured, only its length.
(function () {
  function track(event, properties) {
    try {
      var ph = window.posthog;
      if (ph && typeof ph.capture === 'function') {
        ph.capture(event, properties || {});
      }
    } catch (e) {
      // never let analytics break the page
    }
  }

  function closest(target, selector) {
    return target && target.closest ? target.closest(selector) : null;
  }

  document.addEventListener(
    'click',
    function (e) {
      var target = e.target;

      // Copy button on a code block
      var copyBtn = closest(
        target,
        '[data-testid="copy-code-button"], button[aria-label*="Copy" i]'
      );
      if (copyBtn) {
        var block = closest(copyBtn, '[data-component-part="code-block-root"], pre, .code-block');
        var codeEl = block ? block.querySelector('code') : null;
        var language = block && block.getAttribute('language');
        if (!language && codeEl) {
          var m = /language-([\w-]+)/.exec(codeEl.className || '');
          language = m ? m[1] : null;
        }
        track('code_sample_copied', {
          page_path: window.location.pathname,
          language: language || null,
        });
        return;
      }

      // Feedback ("Was this page helpful?") thumbs
      var fb = closest(
        target,
        '#feedback-thumbs-up, #feedback-thumbs-down, [data-testid="feedback-thumbs-up"], [data-testid="feedback-thumbs-down"]'
      );
      if (fb) {
        var id = (fb.id || fb.getAttribute('data-testid') || '').toLowerCase();
        track('docs_feedback_submitted', {
          page_path: window.location.pathname,
          helpful: id.indexOf('up') !== -1,
        });
        return;
      }

      // Links leaving the docs site
      var link = closest(target, 'a[href]');
      if (link) {
        var url;
        try {
          url = new URL(link.href, window.location.href);
        } catch (err) {
          return;
        }
        if (/^https?:$/.test(url.protocol) && url.host !== window.location.host) {
          var linkType = 'other';
          if (/\/signup/.test(url.pathname)) linkType = 'signup';
          else if (/\/login/.test(url.pathname)) linkType = 'login';
          track('outbound_link_clicked', {
            target_host: url.host,
            target_path: url.pathname,
            link_type: linkType,
            page_path: window.location.pathname,
          });
        }
      }
    },
    true
  );

  // Search: debounce typing in the search dialog and record only the query length
  var searchTimer = null;
  document.addEventListener('input', function (e) {
    var input = e.target;
    if (!input || input.tagName !== 'INPUT') return;
    var inSearch =
      input.id === 'search-input' ||
      input.type === 'search' ||
      closest(input, '#search-bar-entry, [role="dialog"]');
    if (!inSearch) return;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      var len = (input.value || '').trim().length;
      if (len > 0) {
        track('docs_search_performed', {
          query_length: len,
          page_path: window.location.pathname,
        });
      }
    }, 1000);
  });
})();
