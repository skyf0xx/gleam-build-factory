
# Gleam Build Factory

Gleam Build Factory is a one-page site on Arweave that gives permaweb developers two copyable prompts for their AI coding agent: one sets up Hedgehog to build a HyperBEAM device, the other to build a permaweb app. The page has a header that reads only "Gleam Build Factory", a full-screen hero ("What will you build today?") whose two "Build it" buttons scroll to the Devices and Apps sections, then a "From Prompt to Publish" how-it-works section (three steps), then the Devices and Apps sections, one per prompt, each showing its first line, a copy button and the full text behind a toggle, a "What's inside the factory?" section, and a footer whose "Build a device" and "Build an app" buttons scroll to the Devices and Apps sections. The only links are those in-page anchors and one link to the Hedgehog repo (https://github.com/skyf0xx/hedgehog) in the "What's inside" section. The visual style follows the Stitch export at ~/Downloads/stitch_gleam_factory_landing_page (prism palette, Plus Jakarta Sans, hexagonal prism mark), which is reference only.

This project is built with **Hedgehog**: a one-step-at-a-time build
discipline. The rules below aren't project preferences — they're how the
build stays mechanically correct. Follow them exactly.

## How to work here

The build is a loop of small, gated, committed steps. You never hold the
whole plan in context — the plan lives in the structure:

- **The build graph** (`.hedgehog/hedgehog.db`) is the live source of
  truth for what's next. Query it via `hedgehog status`/`hedgehog ready`
  at the start of every session — never re-derive state from prose.
- **The commit log** is the record of what's built and why. Conventional
  commits are how progress is read, not a conversation summary.
- **The architecture is fixed and opinionated for this project's core**
  — the same on every Hedgehog project running that core. Where a piece
  lives, what it may depend on, the build order: all of it is inferable
  from this file and the skills *without reading a line of code*. You
  don't discover the patterns; you already know them.
- **The codebase carries the project-specific instances** — what's
  actually been built, what a given piece's shape is, what's already
  wired. That, you re-read from the code when you need it, rather than
  remembering it.

Because state lives in those places and not in the conversation, a fresh
context loses nothing: the architecture is known a priori, and the
project's specifics are re-read on demand. The `hedgehog-orchestrating`
skill (see **Running the build** below) is what uses that.

**Use only the skills and agents this repo provides**, including its
vendored BMAD shelf — never a general-purpose build-tool skill pack
(e.g. "superpowers") or another project's agent set. Hedgehog's
enforcement (scope boundaries, no self-certification, the commit-gated
loop) is what a generic skill pack has no notion of, and running one
alongside Hedgehog's own skills produces work that bypasses the very
discipline this file describes.

**Build through the loop, including when the work looks too small to need
it.** A task that seems like a quick edit is not a reason to skip the
graph, the step sequence, or the gate — scope grows, and the shortcut is
what turns a small change into debt the next step has to work around.
Don't propose going around the discipline to save a step, and don't treat
a user's impatience as license to: say what the loop's next step is and
take it. Where a rule genuinely conflicts with what the user is asking
for, name the conflict and let them decide — never resolve it by quietly
taking the faster path. When nothing is in flight, `hedgehog-daily`
decides whether a change goes through the loop.

<!-- hedgehog:core-section start -->

## This project's core: permaweb-os-app

Builds permaweb apps in one of three shapes, chosen at intake and
recorded in `app.json`:

- **frontend**: a static site on Arweave, no process. Content, docs,
  single-player games, tools that keep data in the browser.
- **backend**: one `lua@5.3a` process on arweave.net, no UI, used from
  the CLI, by agents or by other front ends through its `llms.txt`.
- **full**: both. Shared state that several people write, where the
  sender must be verified, or where order and durability matter.

The app is a set of features. Each feature is one intent with its own
`process` and `ui` layers; a layer whose half the shape or kind doesn't
have passes as a no-op. Everything is built and tested locally against
a devnode. Nothing goes on Arweave until the user asks to deploy.

### The skills: invoke these, don't improvise

- **`hedgehog-permaweb-loop`**: every unit of work once bootstrapped,
  including planning intake (the shape, the features and their kinds),
  the generator step, the review checklist, the Correction Protocol, the
  Stop Condition and filing issues as you build.
- **`permaweb-process`**: the Lua process: the runtime, handlers and
  reads, the node's rules, the back-end patterns, and the simulator tests.
- **`permaweb-frontend`**: the Astro site: the hosting rules, the write
  lifecycle, the three tiers of state, hydration, size budgets, games and
  media.
- **`permaweb-deploy`**: the devnode, the remote check, deploying with
  the Gleam wallet, costs, how long each step takes, the links to give
  the user, and redeploys.
- **`permaweb-update`**: checks whether arweave.net has lifted a limit
  this core designs around.
- **`conventional-commits`**: splitting a multi-layer working-tree pass
  back into per-layer commits.

### The agents

- **`permaweb-eng`**: builds every layer for every feature, plus the
  once-per-project `shell` and `ship` layers. See
  `hedgehog-permaweb-loop` for what each layer is.

## The constants (do not deviate)

- **Stack:** Node 24 and pnpm. Astro 7 with React 19 islands, TanStack
  Query, Valibot and Zustand for the front end; Lua 5.3 on `lua@5.3a`
  with `arweave-scheduler@1.0` for the process. Local Lua runs in wasmoon.
  `tools/` ships with the core and is never edited in a layer.
- **The target node is arweave.net.** Other operators' nodes are not
  evidence of what it does.
- **Local first.** `pnpm dev` runs the devnode and the site. Deploy only
  when the user asks, with `pnpm pw deploy`.
- **Signing is the user's, through the Gleam wallet.** No key file signs
  anything, and no wallet, key or secret is ever committed or printed.
- **Posting to Arweave is permanent and costs AR.** Run `pnpm pw deploy
  --plan` first and show the user what it will cost.
- **Gaps in this core become Hedgehog issues during the build.** See
  `hedgehog-permaweb-loop`, "Filing issues as you build".

### v0.1 limits

Not possible on arweave.net today: process-to-process messages (so no
tokens, markets or cross-process logic), timestamps (block height is the
clock, about 2 min a block), confirmation faster than about 20 minutes,
and real-time multiplayer. `permaweb-update` checks whether any of these
has changed.

<!-- hedgehog:core-section end -->

## Running the build

The build graph is the source of truth for what's next — never re-derive
build state from prose. The `hedgehog-orchestrating` skill owns the claim →
dispatch → verify cycle, the intent check, debt and decision recording, the
Friction log, the Correction Protocol, the Stop Condition and post-build
handoff, and the context boundaries to clear at. Read it at the start of
every session and follow it.

## Delegating on this host

The agents in `.claude/agents/` are registered automatically — delegate to
one by name (`backend-eng`, `reviewer`, and so on) and it runs in its own
context with its own tool grant. The skills in `.claude/skills/` are
available the same way; invoke one by name rather than reimplementing what
it describes.

Clear context with `/clear` at the unit boundaries the
`hedgehog-orchestrating` skill states.

## Live

- Share link: https://393345891870k.arweave.net/ (always serves the latest deploy)
- Deploy wallet: -ZG-pC…SNCyh1c (Gleam). Every deploy must be signed by this wallet.
