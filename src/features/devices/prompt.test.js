import { describe, it, expect } from "vitest";
import fs from "node:fs";

const prompt = fs.readFileSync(new URL("./prompt.txt", import.meta.url), "utf8");

describe("devices prompt", () => {
  it("installs the hyperbeam-device core", () => {
    expect(prompt).toContain("npx @skyf0xx/hedgehog@latest init --hyperbeam-device");
    expect(prompt).toContain("npx @skyf0xx/hedgehog@latest core install hyperbeam-device");
    expect(prompt).not.toContain("permaweb-os-app");
  });

  it("keeps the agent from building or publishing early", () => {
    expect(prompt.trimEnd().endsWith("Don't build anything until intake is done, and don't sign or publish anything until I ask.")).toBe(true);
  });
});
