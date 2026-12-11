import { describe, it, expect } from "vitest";
import fs from "node:fs";

const prompt = fs.readFileSync(new URL("./prompt.txt", import.meta.url), "utf8");

describe("apps prompt", () => {
  it("installs the permaweb-os-app core", () => {
    expect(prompt).toContain("npx @skyf0xx/hedgehog@latest init --permaweb-os-app");
    expect(prompt).toContain("npx @skyf0xx/hedgehog@latest core install permaweb-os-app");
    expect(prompt).not.toContain("hyperbeam-device");
  });

  it("keeps the agent from building or deploying early", () => {
    expect(prompt.trimEnd().endsWith("Don't build anything until intake is done, and don't deploy anything to Arweave until I ask.")).toBe(true);
  });
});
