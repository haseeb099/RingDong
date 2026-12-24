import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { IntegrationsSection } from "./IntegrationsSection";

describe("IntegrationsSection", () => {
  it.each(["en", "fr", "es", "sr"] as const)(
    "renders deterministic SSR markup in %s without randomized SVG gradient IDs",
    (locale) => {
      const first = renderToStaticMarkup(<IntegrationsSection locale={locale} />);
      const second = renderToStaticMarkup(<IntegrationsSection locale={locale} />);
      expect(first).toBe(second);
      expect(first).not.toContain("<linearGradient");
    },
  );
});
