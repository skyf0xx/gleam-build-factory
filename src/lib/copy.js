// Copy text to the clipboard. Returns false when the Clipboard API is missing
// or refused, so the caller can fall back to selecting the text for the user.
export async function copyText(text, env = globalThis) {
  try {
    if (env.navigator?.clipboard?.writeText) {
      await env.navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // refused (permissions, insecure context)
  }
  return false;
}

// Select a node's text so the user can copy it by hand.
export function selectContents(node, env = globalThis) {
  if (!node || !env.document || !env.getSelection) return;
  const range = env.document.createRange();
  range.selectNodeContents(node);
  const sel = env.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

// The prompt's first line: what the card shows while collapsed.
export function leadLine(text) {
  return text.trim().split("\n")[0].trim();
}
