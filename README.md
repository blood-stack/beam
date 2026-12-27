# BEAM

**An X11 compositor written in Blood, replacing picom.**

![The beam prototype: a dark desktop with three model windows, dashed damage rectangles, and a control rail of beam.conf keys](assets/desktop-prototype.png)

Beam is a planned full-parity replacement for `picom` on Kevin's X11 desktop, written in
[Blood](https://github.com/anomalyco/blood) 0.0.23. It targets the effects that make picom
worth running — drop shadows, background blur, rounded corners, opacity and fade — through
two backends (XRender and GLX/EGL) and a flat `beam.conf` with no `libconfig`, `libev` or
`pcre2` dependency. At this commit only the package scaffold compiles: the compositor
backends are still plan cards, and this page does not claim otherwise.

What exists now is a working interactive model of the planned effects and the config keys
that drive them. It is a web prototype, not the compositor: the real binary has not owned
`_NET_WM_CM_S0` or painted a window yet.

## What you can try

The prototype lives in [`plans/prototype/`](plans/prototype/index.html). Start it from
the Quick start section below, then use the rail:

| Control | `beam.conf` key | What it changes in the model |
|---|---|---|
| shadow | `shadow`, `shadow-radius`, `shadow-offset-x/y`, `shadow-opacity` | Drop shadow on each mock window |
| corner-radius | `corner-radius` | Rounded window and clip mask |
| blur method and strength | `blur-method`, `blur-strength` | Backdrop blur behind translucent windows (`CSS approximation`) |
| inactive / frame opacity | `inactive-opacity`, `frame-opacity` | Focused versus unfocused window alpha |
| fading | `fading`, `fade-in-step`, `fade-out-step` | Close a window and watch the step timer fade it out |
| use-damage | `use-damage` | Dashed rectangles showing the coalesced repaint list |
| transparent-clipping | `transparent-clipping` | Dims the region outside the focused window |

Click a window to focus it, close one to see the fade, then `restore windows`. The bottom
strip prints the matching `beam.conf` as you move the controls.

The tooltip window is the small proof that mock data follows the real types: its text is
the live `shadow-radius` value.

## What is real and what is not

| Surface | State at this commit |
|---|---|
| Package scaffold (`package.blood`, `types.blood`, `main.blood`) | Compiles: `blood check` exits 0 |
| Interactive prototype (`plans/prototype/`) | Working model of the planned effects, labelled `MODEL` |
| XRender backend | Plan card, not built |
| GLX/EGL backend | Plan card, not built |
| `_NET_WM_CM_S0` ownership, damage loop, `beam.conf` parser | Plan cards, not built |
| Xvfb e2e scripts and benchmark | Plan cards, not built |

Nothing on this page was captured from a running compositor. The screenshots show the
prototype page itself.

## Tech stack and why

| Layer | Choice | Why |
|---|---|---|
| Language | Blood 0.0.23 | Compiled, no runtime dependency to install alongside the compositor |
| X integration | Xlib + XComposite, XDamage, XFixes, XRender, XRandR | The same lifecycle picom uses: manual redirect, overlay window, damage-driven repaint |
| GL path | GLX texture-from-pixmap, EGL surface fallback | Reuse the installed `libGL`/`libEGL`/`libGLESv2` without a new dependency |
| Config | Flat `key = value` `beam.conf` in pure Blood | `libconfig` is not installed on the target machine; rules stay readable and testable |
| Event loop | `poll()` on the X connection number | No `libev`; one timer drives fades without a busy spin |
| Tests | `blood test --engine vm` plus `Xvfb` scripts | Pure modules run headless; runtime proof stays off the live display |
| Prototype | Plain HTML, CSS, ES modules | Opens from disk and deploys as static files, with no build step |

## Quick start

```sh
python3 -m http.server 8712 --directory plans/prototype
```

Open `http://127.0.0.1:8712/`. The page has no build step and no external dependency.
The real compositor build command (`blood build beam.main -o ./beam`) arrives with the
`cli-loop` card; today the scaffold only passes `blood check`.

## Prototype verification

```sh
node --test plans/prototype-checks/effects.test.mjs
```

The tests cover the three pure functions the page relies on: `beam.conf` text generation,
damage-rect coalescing with a cap, and the fade step clamp.

The screenshots in `assets/` were captured from the real page at 1440×900 and 390×844 with
Playwright; `assets/social-preview.png` is a 1280×640 card composed from the same capture.

## The plan

[`plans/beam-compositor.md`](plans/beam-compositor.md) holds the verified ABI offsets,
shared conventions, shard table and eleven cards from `scaffold` to `install-wire`.
[`plans/beam-prototype.md`](plans/beam-prototype.md) records why this prototype exists and
what it may not claim. [`prompts/beam-cards.md`](prompts/beam-cards.md) is the worker prompt
template for those cards.

Card status: `scaffold` landed. Everything else is unbuilt.

## Limits

- The prototype's blur is a CSS approximation, not the plan's 3x3box or Dual-Kawase math.
- No timing, memory or frame-rate number appears here; the benchmark card has not run.
- Xvfb software GLX can differ from the real GPU on `DISPLAY=:1`; multi-monitor rendering
  remains unverified.
- The prototype uses CSS to model effects, so it cannot prove X11 damage behaviour.

## License

No license has been chosen for this repository yet. Do not reuse the code until one is
added.
