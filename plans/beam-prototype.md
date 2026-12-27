# Beam publish prototype

Status: built (prototype and captures). Owner: Kevin. Derived from
[`beam-compositor.md`](beam-compositor.md).

## Why

Beam is an X11 compositor written in Blood 0.0.23. At the time of writing the
repository contains the plan, the worker prompt, and the `scaffold` card only:
no binary, no screenshots, no README, no remote. `gh-publish` cannot honestly
fill a landing page from that state.

The plan's own series values proof: picom parity is judged by visible effects
(shadows, blur, rounded corners, fades, damage-clipped repaint), not by a
compile pass. A small static prototype can show those effects and the
`beam.conf` knobs while the real backend cards are still unbuilt, provided it
is labelled as a model and not passed off as product state.

## Goal

One self-contained prototype site under `plans/prototype/` that:

1. Shows a mock desktop composited by beam's planned effect set, with controls
   for the effects that `beam.types.Config` already defines.
2. Generates a matching `beam.conf` snippet live, so the page doubles as a
   config reference.
3. Provides the real visual evidence `gh-publish` needs: a desktop screenshot,
   a phone screenshot, and a social preview composed from the prototype.
4. Ships with a README that states the unbuilt parts plainly.

## Non-goals

- No claim that beam compiles a compositor, owns `_NET_WM_CM_S0`, or runs on
  `DISPLAY=:1`.
- No fabricated screenshot of a terminal or window manager.
- No Vercel deploy, no new GitHub repository, no push, until the publish gate
  below is approved.
- No external JS/CSS dependencies and no build step; any static server can host it.

## The screen

Single page, two panes.

- Left: `1280x720` desktop stage. Wallpaper is a tracked SVG. Three mock windows:
  a terminal with a title bar, a settings dialog, and a tooltip. Each window is a
  div with a drop shadow, an optional rounded-corner mask, and an opacity value.
- Right: control rail. Toggles and sliders, each bound to one field name from
  `beam.types.Config`:
  `shadow`, `shadow-radius`, `shadow-offset-x`, `shadow-offset-y`,
  `corner-radius`, `blur-method` (`none|3x3box|dual_kawase`), `blur-strength`,
  `inactive-opacity`, `frame-opacity`, `fading`, `transparent-clipping`,
  `use-damage`. A backend chip group shows `xrender|glx|egl` (display only).
- Bottom strip: live `beam.conf` text plus a `COPY` button. A `damage rects`
  overlay draws the coalesced dirty rectangles as red outlines.
- Header: `BEAM` wordmark, one-line pitch, and a persistent badge:
  `MODEL — compositor cards not built yet`.

Interaction rules:

- Every toggle maps 1:1 to a config key; the config text is the source of truth.
- Blur is a CSS approximation over the wallpaper (not a real kernel choice);
  the label says `model` next to it.
- Fade animates only when `fading = true` and the user maps/unmaps a window.
- `use-damage` makes the overlay available; `transparent-clipping` dims the
  region outside the focused window's shape.

## Files

| File | Purpose |
|---|---|
| `plans/prototype/index.html` | Desktop stage, control rail, config strip. |
| `plans/prototype/style.css` | Dark desktop, control rail, responsive phone layout. |
| `plans/prototype/model.mjs` | Pure config text, damage coalescing and fade step. |
| `plans/prototype/app.js` | Config state, effect application, config text, damage rects. |
| `plans/prototype/wallpaper.svg` | Tracked wallpaper, no remote image. |
| `plans/prototype/social.html` | 1280x640 card composed from the captured page. |
| `plans/prototype-checks/effects.test.mjs` | Pure-function tests for config text, rect coalescing, fade step. |
| `assets/desktop-prototype.png` | Playwright capture, 1440x900. |
| `assets/phone-prototype.png` | Playwright capture, 390x844. |
| `assets/social-preview.png` | 1280x640 card, under 1 MB. |
| `README.md` | Landing page, labelled prototype. |

No new Blood source files in this card. The real compositor cards stay in the
shard table of `beam-compositor.md`.

## README shape

1. `BEAM` title and one-line pitch: an X11 compositor in Blood that replaces
   picom.
2. Hook: why picom parity in Blood, what the four effects are, current state
   (plan + scaffold, backends unbuilt).
3. Hero: desktop prototype screenshot, alt text says `model`.
4. What you can try: link to the prototype controls and what each maps to.
5. What is real and what is not: scaffold compiles; prototype models effects;
   no backend card has run.
6. Quickstart: `blood check`; the prototype open command.
7. Effect table mapping config keys to plan sections and backend cards.
8. Prototype verification commands.
9. Limits: no GLX/EGL proof, no measured numbers, Xvfb-only tests planned.
10. License: repo currently has none; ask before choosing.

## Verification

- `node --test plans/prototype-checks/effects.test.mjs` exits 0 (verified: 7 tests pass).
- `python3 -m http.server` (or `pnpm start` if a server is added) serves the
  page; Playwright captures both screenshots from the real page.
- `identify`/`file` confirms screenshot dimensions and social-preview size.
- Every README image path exists; every internal link resolves.
- `rg -n 'picom' README.md` review: any comparison is a plan claim, not a
  measured result.

## Publish gate (needs Kevin)

Beam has no Git remote and `Kevin-Mok/beam` does not exist on GitHub. Publish
surfaces therefore need explicit approval before any of these run:

1. Create the remote (public or private) and push. Public creation is a new
   irreversible surface; recommend public only after the README and prototype
   are reviewed.
2. About candidates:
   - `An X11 compositor in Blood that replaces picom: shadows, blur, rounded
     corners and fade, driven by damage.` (recommended)
   - `A Blood 0.0.23 rewrite of picom for X11 desktops. Screenshot-visible
     effects first, backends next.`
   - `Replacing picom with one Blood binary, two backends and a flat beam.conf.`
3. Topics: `blood`, `compositor`, `x11`, `picom`, `linux`, `xrender`, `glx`,
   `shadow`, `blur`, `transparent-windows`.
4. Homepage: only if the prototype is deployed and answers 200.
5. Social preview upload is manual (GitHub has no API for it).

## Risks

- A model can read as a product. The persistent `MODEL` badge and README
  section 5 are the mitigation.
- CSS blur is not the plan's 3x3box/Dual-Kawase math; the control is labelled
  as an approximation.
- The prototype adds a second kind of artifact to a C-ABI-heavy project; keep
  it confined to `plans/prototype/` so `blood check` scope stays clean.
- Screenshots must be recaptured if the page changes before publish; stale
  images are worse than none.
