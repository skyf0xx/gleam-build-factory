import { describe, it, expect } from "vitest";
import { copyText } from "./copy.js";

const selectionEnv = (extra = {}) => {
  const added = [];
  return {
    added,
    document: { createRange: () => ({ selectNodeContents(node) { this.node = node; } }) },
    getSelection: () => ({ removeAllRanges() {}, addRange: (r) => added.push(r.node) }),
    ...extra,
  };
};

describe("copyText", () => {
  it("writes the exact text through the Clipboard API", async () => {
    let written;
    const env = { navigator: { clipboard: { writeText: async (t) => { written = t; } } } };
    const text = "line one\n   - `npx thing`\nline three";
    expect(await copyText(text, null, env)).toBe(true);
    expect(written).toBe(text);
  });

  it("selects the source and reports failure when the clipboard refuses", async () => {
    const env = selectionEnv({ navigator: { clipboard: { writeText: async () => { throw new Error("denied"); } } } });
    const source = { id: "p" };
    expect(await copyText("x", source, env)).toBe(false);
    expect(env.added).toEqual([source]);
  });

  it("selects the source when there is no Clipboard API", async () => {
    const env = selectionEnv({ navigator: {} });
    const source = { id: "p" };
    expect(await copyText("x", source, env)).toBe(false);
    expect(env.added).toEqual([source]);
  });
});
