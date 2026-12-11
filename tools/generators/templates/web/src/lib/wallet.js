// The wallet a write signs with. Gleam (window.gleam) first: it never forwards
// to another wallet. Then window.arweaveWallet (Wander or compatible). On the
// devnode, a dev identity (alice, bob, carol, owner) chosen in the dev panel
// signs nothing and costs nothing.
import { DEV_NODE, NODE } from "./site.js";

const PERMISSIONS = ["ACCESS_ADDRESS", "SIGN_TRANSACTION"];
export const DEV_KEY = "pw:dev-identity";

export async function devIdentity() {
  if (!DEV_NODE) return null;
  const name = localStorage.getItem(DEV_KEY) ?? "alice";
  if (name === "wallet") return null;
  const ids = await fetch(`${NODE}/~dev/identities`).then((r) => r.json());
  return ids[name] ? { dev: true, name, address: ids[name] } : null;
}

// Connects only when the user acts. Returns { wallet, address } or throws a
// message fit for the status line.
export async function connect() {
  const dev = await devIdentity();
  if (dev) return { wallet: dev, address: dev.address };
  const wallet = globalThis.gleam ?? globalThis.arweaveWallet;
  if (!wallet) throw new Error("No Arweave wallet found. Install Gleam (gleamwallet.app) or Wander, then reload.");
  await wallet.connect(PERMISSIONS, { name: document.title || "app" });
  return { wallet, address: await wallet.getActiveAddress() };
}
