import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** A fresh temporary directory. */
export const tempDir = (): string => mkdtempSync(join(tmpdir(), "pf-hooks-"));
