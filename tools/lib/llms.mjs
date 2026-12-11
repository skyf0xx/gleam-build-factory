// llms.txt from app.json and the `---` docs above each handler and read, so
// agents and other front ends can use the process without reading its code.
import { bundle } from "./bundle.mjs";
import { hasProcess, loadApp } from "./paths.mjs";
import { readBase } from "./target.mjs";

export function llms(t, { build = "", site = "" } = {}) {
  const app = loadApp();
  const out = [`# ${app.name}`, "", `> ${app.description || app.name}`, ""];
  if (site) out.push(`Site: ${site}`);
  if (!hasProcess(app)) {
    out.push("A static site stored on Arweave. It has no process.", "");
    return out.join("\n");
  }
  const { defs } = bundle({ name: app.name });
  const base = readBase(t);
  out.push(
    `Process: ${t.pid}`,
    `Module: ${t.module}`,
    ...(build ? [`Build: ${build}`] : []),
    "Runtime: lua@5.3a on process@1.0, scheduled by arweave-scheduler@1.0 (Arweave L1 sets the order).",
    "",
    "## Reads (GET, JSON, no auth, CORS open)",
    "",
    `Confirmed state, about 20 minutes behind the newest message. Query parameter names are lowercase.`,
    "",
  );
  for (const d of defs.filter((d) => d.kind === "read")) {
    out.push(`- [${d.name}](${base}/read&action=${d.name}/body): ${d.doc}${d.params && d.params !== "none" ? ` Params: ${d.params}.` : ""}`);
  }
  out.push(`- [Rejected](${base}/read&action=Rejected/body): the last rejected messages and why.`, `- [Full state](${base}/json/body)`, "");
  out.push(
    "## Writes",
    "",
    `Each write is a data-free Arweave L1 transaction signed by the sender (fee about 0.000034 AR), with tags Assign-To=${t.pid}, Data-Protocol=ao, Variant=ao.N.1, Type=Message, Action=<name>, plus the tags below (about 2 KB of tags in total). The process sees the signer as the sender. Confirmed after 10 blocks (about 20 minutes); a preview of the result is available about 10 seconds after posting by appending /apply&action=<name>&<tag>=<value>&from=<address> before /json/body.`,
    "",
  );
  for (const d of defs.filter((d) => d.kind === "write")) out.push(`- ${d.name}: ${d.doc}${d.tags && d.tags !== "none" ? ` Tags: ${d.tags}.` : ""}`);
  out.push("");
  return out.join("\n");
}
