import { z } from "zod";

// Zod tries `new Function` once, to see if it may compile a validator. The
// marketing site's content-security policy blocks that, and the browser still
// reports the caught probe. In the browser, skip it. Node keeps the compiler.
if (typeof window !== "undefined") z.config({ jitless: true });
