import { describe, it, expect } from "vitest";
import { copyText, selectContents, leadLine } from "./copy.js";

describe("copyText", () => {
  it("writes the exact text through the Clipboard API", async () => {
    let written;
    const env = { navigator: { clipboard: { writeText: async (t) => { written = t; } } } };
    const text = "line one\n   - `npx thing`\nline three";
    expect(await copyText(text, env)).toBe(true);
    expect(written).toBe(text);
  });

  it("reports failure when the clipboard refuses", async () => {
    const env = { navigator: { clipboard: { writeText: async () => { throw new Error("denied"); } } } };
    expect(await copyText("x", env)).toBe(false);
  });

  it("reports failure when there is no Clipboard API", async () => {
    expect(await copyText("x", { navigator: {} })).toBe(false);
  });
});

describe("selectContents", () => {
  it("selects the whole node", () => {
    const added = [];
    const env = {
      document: { createRange: () => ({ selectNodeContents(node) { this.node = node; } }) },
      getSelection: () => ({ removeAllRanges() {}, addRange: (r) => added.push(r.node) }),
    };
    const node = { id: "p" };
    selectContents(node, env);
    expect(added).toEqual([node]);
  });
});

describe("leadLine", () => {
  it("returns the first line only", () => {
    expect(leadLine("I want to build X.\n\n1. Set up")).toBe("I want to build X.");
  });
});
