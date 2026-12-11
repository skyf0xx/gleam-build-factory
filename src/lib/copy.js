// Copy text to the clipboard. Falls back to selecting the source element so the
// user can copy by hand when the Clipboard API is missing or refused.
export async function copyText(text, source, env = globalThis) {
  try {
    if (env.navigator?.clipboard?.writeText) {
      await env.navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // refused (permissions, insecure context): fall through to selecting
  }
  if (source && env.document && env.getSelection) {
    const range = env.document.createRange();
    range.selectNodeContents(source);
    const sel = env.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  return false;
}
