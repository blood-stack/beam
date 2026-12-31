# BEAM

**An X11 compositor written in Blood to replace picom — drop shadows, backdrop blur, rounded corners, opacity and fades from one flat `beam.conf`.**

[Try the prototype](#what-you-can-try) · [What is real](#what-is-real-and-what-is-not) · [Compositor plan](plans/beam-compositor.md) · [Prototype plan](plans/beam-prototype.md) · [Task cards](prompts/beam-cards.md)

![The beam prototype: a dark desktop with three model windows, dashed damage rectangles, and a control rail of beam.conf keys](assets/desktop-prototype.png)

*The real prototype page at 1440 × 900: three mock windows whose effects follow the control rail, a live `beam.conf` output strip, and `damage: 3 rects`. The page is labelled `MODEL — backends not built`, and the windows are mock data, not a compositor.*

Beam is a planned full-parity replacement for `picom` on Kevin's X11 desktop, written in [Blood](https://github.com/anomalyco/blood) 0.0.25, through two backends (XRender and GLX/EGL) and a flat `beam.conf` with no `libconfig`, `libev` or `pcre2` dependency. picom earns its place on this desktop for shadows, blur, rounded corners, opacity and fading; the target is those effects in a compositor whose config is a plain key/value file and whose dependencies are Xlib and the GL libraries already installed.

At this commit only the package scaffold compiles. What works is an interactive model of the planned effects and the keys that drive them — a web prototype, not the compositor. The real binary has not owned `_NET_WM_CM_S0` or painted a window yet.

## What you can try

The prototype lives in [`plans/prototype/`](plans/prototype/index.html). Start it from [Quick start](#quick-start), then use the rail:

| Control | `beam.conf` key | What it changes in the model |
|---|---|---|
| shadow | `shadow`, `shadow-radius`, `shadow-offset-x/y`, `shadow-opacity` | Drop shadow on each mock window |
| corner-radius | `corner-radius` | Rounded window and clip mask |
| blur method and strength | `blur-method`, `blur-strength` | Backdrop blur behind translucent windows (`CSS approximation`) |
| inactive / frame opacity | `inactive-opacity`, `frame-opacity` | Focused versus unfocused window alpha |
| fading | `fading`, `fade-in-step`, `fade-out-step` | Close a window and watch the step timer fade it out |
| use-damage | `use-damage` | Dashed rectangles showing the coalesced repaint list |
| transparent-clipping | `transparent-clipping` | Dims the region outside the focused window |

Click a window to focus it, close one to see the fade, then **restore windows**. The bottom strip prints the matching `beam.conf` as you move the controls. The tooltip window is the small proof that mock data follows the real types: its text is the live `shadow-radius` value.

![The same beam prototype on a 390 × 844 phone viewport](assets/phone-prototype.png)

*The same page at 390 × 844, captured with Playwright: the rail stacks under the model canvas and the `beam.conf` strip stays readable.*

## What is real and what is not

| Surface | State at this commit |
|---|---|
| Package scaffold (`package.blood`, `types.blood`, `main.blood`) | Compiles: `blood check` exits 0 |
| Interactive prototype (`plans/prototype/`) | Working model of the planned effects, labelled `MODEL` |
| XRender backend | Plan card, not built |
| GLX/EGL backend | Plan card, not built |
| `_NET_WM_CM_S0` ownership, damage loop, `beam.conf` parser | Plan cards, not built |
| Xvfb e2e scripts and benchmark | Plan cards, not built |

Nothing in this README was captured from a running compositor; both screenshots show the prototype page itself.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | Blood 0.0.25 | Compiled, no runtime dependency to install alongside the compositor |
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

Open `http://127.0.0.1:8712/`. The page has no build step and no external dependency. The real compositor build command (`blood build beam.main -o ./beam`) arrives with the `cli-loop` card; today the scaffold only passes `blood check`.

## Verify

```sh
node --test plans/prototype-checks/effects.test.mjs
```

The tests cover the three pure functions the page relies on: `beam.conf` text generation, damage-rect coalescing with a cap, and the fade step clamp.

The screenshots in `assets/` were captured from the real page at 1440 × 900 and 390 × 844 with Playwright; `assets/social-preview.png` is a 1280 × 640 card composed from the same capture.

## The plan and limits

[`plans/beam-compositor.md`](plans/beam-compositor.md) holds the verified ABI offsets, shared conventions, shard table and eleven cards from `scaffold` to `install-wire`. [`plans/beam-prototype.md`](plans/beam-prototype.md) records why this prototype exists and what it may not claim. [`prompts/beam-cards.md`](prompts/beam-cards.md) is the worker prompt template for those cards. Card status: `scaffold` landed; everything else is unbuilt.

- The prototype's blur is a CSS approximation, not the plan's 3x3box or Dual-Kawase math.
- No timing, memory or frame-rate number appears here; the benchmark card has not run.
- Xvfb software GLX can differ from the real GPU on `DISPLAY=:1`, and multi-monitor rendering remains unverified.
- The prototype uses CSS to model effects, so it cannot prove X11 damage behaviour.

## License

No license has been chosen for this repository yet. Do not reuse the code until one is added.
