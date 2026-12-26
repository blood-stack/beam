# Beam: Full-parity X11 compositor replacing picom in Blood

Beam replaces `compton`/`picom` on this X11 desktop with a standalone compositor written in
Blood 0.0.23 supporting both XRender and GLX/EGL backends, drop shadows, background blur,
fade transitions, rounded corners, wintype overrides, and rule-based exclusions configured
through a zero-dependency `beam.conf` file.

## Verified facts on this machine (measured 2026-12-26)

- Target directory `/home/kevin/coding/blood/beam` starts empty (initialized as a Git repo for this plan).
- Blood toolchain: `blood 0.0.23 (#304e45c1, store vintage #ce5d0f30)` at `/home/kevin/.blood/bin/blood`.
- OpenCode CLI: `/home/kevin/.opencode/bin/opencode`.
- Live session: `DISPLAY=:1`, `XDG_SESSION_TYPE=x11`, i3 WM, root `7808x2160`:
  - `DP-2`: `3840x2160+2048+0` (primary)
  - `DVI-D-0`: `2048x1152+0+504`
  - `HDMI-0`: `1920x1080+5888+540`
- No `picom` or `compton` process is currently running; `/usr/bin/compton` does not exist.
  `/usr/bin/picom` is `v10`. Line 13 of `/home/kevin/linux-config/dot_config/i3/config.tmpl`
  currently reads `exec compton`.
- Installed dev libraries (`pkg-config --modversion`):
  - `x11` 1.8.7, `xcomposite` 0.4.5, `xdamage` 1.1.6, `xfixes` 6.0.0, `xrender` 0.9.10,
    `xext` 1.3.4, `xrandr` 1.5.2, `gl` 1.2, `glx` 1.4, `egl` 1.5, `glesv2` (installed),
    `xcb` 1.15, `xcb-composite` 1.15, `xcb-render` 1.15, `xcb-xfixes` 1.15, `xcb-shape` 1.15,
    `xcb-shm` 1.15, `xcb-randr` 1.15, `dbus-1`.
- **Not installed**: `libXpresent` (`Xpresent.h` missing), `xcb-damage`, `libconfig`, `libev`, `pcre2`.
- Test/debug utilities installed: `Xvfb`, `Xephyr`, `xdotool`, `xprop`, `xwininfo`, `xsetroot`,
  `xterm`, `kitty`, `xwd`, `convert`, `glxinfo`.
- Exported symbols verified via `nm -D`:
  - `/usr/lib/x86_64-linux-gnu/libGL.so.1`: `glXChooseFBConfig`, `glXCreateNewContext`,
    `glXMakeCurrent`, `glXCreatePixmap`, `glXDestroyPixmap`, `glXBindTexImageEXT`,
    `glXReleaseTexImageEXT`, `glXSwapBuffers`, `glXGetProcAddressARB`, `glCreateShader`,
    `glShaderSource`, `glCompileShader`, `glCreateProgram`, `glLinkProgram`,
    `glGenFramebuffers`, `glBindFramebuffer`, `glFramebufferTexture2D`, `glUseProgram`,
    `glDrawArrays`.
  - `/usr/lib/x86_64-linux-gnu/libEGL.so.1`: `eglGetDisplay`, `eglInitialize`,
    `eglChooseConfig`, `eglCreateContext`, `eglCreateWindowSurface`, `eglMakeCurrent`,
    `eglSwapBuffers`, `eglGetProcAddress`.
- Measured x86-64 Linux ABI sizes/offsets (via `gcc` probe against system headers):
  - `XWindowAttributes`: 136 bytes (`x=0`, `y=4`, `width=8`, `height=12`, `border_width=16`,
    `depth=20`, `visual=24`, `class=40`, `map_state=92`, `override_redirect=120`).
  - `XRenderPictureAttributes`: 72 bytes; `XRenderColor`: 8 bytes; `XRenderPictFormat`: 40 bytes;
    `XRenderDirectFormat`: 16 bytes (`alphaMask` at offset 30 inside `XRenderPictFormat`).
  - `XClassHint`: 16 bytes (`res_name=0`, `res_class=8`).
  - `XTransform`: 36 bytes (`matrix[3][3]` of `i32` XFixed 16.16).
  - `XErrorEvent`: 40 bytes (`type=0`, `resourceid=16`, `serial=24`, `error_code=32`,
    `request_code=33`, `minor_code=34`).
  - `XRRScreenChangeNotifyEvent`: 88 bytes; `struct timespec`: 16 bytes (`tv_sec=0`, `tv_nsec=8`,
    `CLOCK_MONOTONIC=1`); `struct pollfd`: 8 bytes (`POLLIN=1`).
  - `XEvent` offsets (192 bytes = `[u64; 24]`):
    - `XCreateWindowEvent`: `window=40, x=48, y=52, width=56, height=60, border_width=64, override_redirect=68`
    - `XConfigureEvent`: `window=40, x=48, y=52, width=56, height=60, border_width=64, above=72, override_redirect=80`
    - `XMapEvent`: `window=40, override_redirect=48`
    - `XUnmapEvent`: `window=40`
    - `XDestroyWindowEvent`: `window=40`
    - `XCirculateEvent`: `window=40, place=48`
    - `XReparentEvent`: `window=40, parent=48, x=56, y=60, override_redirect=64`
    - `XPropertyEvent`: `window=32, atom=40, state=56`
    - `XDamageNotifyEvent`: `drawable=32, damage=40, more=52, area=64 (x=64, y=66, w=68, h=70)`
  - Constants:
    - `CompositeRedirectManual=1`, `XDamageReportRawRectangles=0`, `XDamageReportNonEmpty=3`,
      `XDamageNotify=0`.
    - `PictOpSrc=1`, `PictOpOver=3`, `PictStandardARGB32=0`, `PictStandardRGB24=1`,
      `PictStandardA8=2`, `CPRepeat=1`, `CPSubwindowMode=256`, `IncludeInferiors=1`.
    - `SubstructureNotifyMask=524288`, `StructureNotifyMask=131072`,
      `PropertyChangeMask=4194304`, `ExposureMask=32768`.
    - `DestroyNotify=17`, `UnmapNotify=18`, `MapNotify=19`, `ReparentNotify=21`,
      `ConfigureNotify=22`, `CirculateNotify=26`, `PropertyNotify=28`.
    - `XA_ATOM=4`, `XA_CARDINAL=6`, `InputOutput=1`, `IsViewable=2`,
      `PlaceOnTop=0`, `PlaceOnBottom=1`, `ShapeBounding=0`, `ShapeInput=2`.
    - `SIGINT=2`, `SIGTERM=15`, `SIGHUP=1`, `SIGUSR1=10`.
    - GLX: `GLX_RGBA_TYPE=0x8014`, `GLX_DRAWABLE_TYPE=0x8010`, `GLX_PIXMAP_BIT=0x2`,
      `GLX_WINDOW_BIT=0x1`, `GLX_DOUBLEBUFFER=0x5`, `GLX_BIND_TO_TEXTURE_RGBA_EXT=0x20d1`,
      `GLX_BIND_TO_TEXTURE_RGB_EXT=0x20d0`, `GLX_BIND_TO_TEXTURE_TARGETS_EXT=0x20d3`,
      `GLX_TEXTURE_2D_BIT_EXT=0x2`, `GLX_Y_INVERTED_EXT=0x20d4`, `GLX_TEXTURE_TARGET_EXT=0x20d6`,
      `GLX_TEXTURE_2D_EXT=0x20dc`, `GLX_TEXTURE_FORMAT_EXT=0x20d5`,
      `GLX_TEXTURE_FORMAT_RGBA_EXT=0x20da`, `GLX_TEXTURE_FORMAT_RGB_EXT=0x20d9`,
      `GLX_FRONT_LEFT_EXT=0x20de`, `GLX_RED_SIZE=0x8`, `GLX_GREEN_SIZE=0x9`,
      `GLX_BLUE_SIZE=0xa`, `GLX_ALPHA_SIZE=0xb`, `GLX_DEPTH_SIZE=0xc`,
      `GLX_RENDER_TYPE=0x8011`, `GLX_VISUAL_ID=0x800b`, `GLX_NONE=0x8000`.
- Active user `~/.config/picom/picom.conf` defaults to mirror in generated `beam.conf`:
  `backend = xrender`, `vsync = true`, `shadow = true`, `shadow-radius = 7`,
  `shadow-offset-x = -7`, `shadow-offset-y = -7`, `fading = false`, `fade-in-step = 0.03`,
  `fade-out-step = 0.03`, `inactive-opacity = 1.0`, `frame-opacity = 0.7`,
  `inactive-opacity-override = false`, `transparent-clipping = true`,
  `blur-kern = 3x3box`, `use-damage = true`, `mark-wmwin-focused = true`,
  `mark-ovredir-focused = true`, `detect-rounded-corners = true`,
  `detect-client-opacity = true`, `detect-transient = true`, `detect-client-leader = true`,
  exclusions for `Notification`, `Conky`, `Notify-osd`, `Cairo-clock`,
  `_GTK_FRAME_EXTENTS`, `maim`, `flameshot`, `slop`, `dock`, `desktop`, and wintypes
  `tooltip`, `dock`, `dnd`, `popup_menu`, `dropdown_menu`.
- Sibling reference pattern: `/home/kevin/coding/blood/burst/x11.blood` and
  `/home/kevin/coding/blood/burst/package.blood` prove Blood 0.0.23 FFI layout for Xlib/Xfixes/XShm.
- `blood test` CLI supports `blood test <file> --engine vm` and `blood build beam.main -o ./beam`.
- `/home/kevin/linux-config` has unrelated dirty changes (`docs/jarvis.md`,
  `dot_config/opencode/opencode.json`, `dot_local/share/jarvis/server-layout.json`,
  and untracked handoffs/skills); never touch or stage those.

## Prior art

| repo | stars | lang | pushed | license | borrow (path:line) | avoid |
|---|---:|---|---|---|---|---|
| `yshui/picom` | 4847 | C | 2026-10-27 | MIT / MPL-2.0 | `src/picom.c:930-1267` (`register_cm`, `_NET_WM_CM_S`, overlay, `redirect_subwindows`); `src/event.c:91-141,762-778` (event dispatch); `src/backend/backend.h:12-56` (command op abstraction); `src/backend/xrender/xrender.c:292,565,777` (XRender blit/blur/present); `src/backend/gl/glx.c:162,202-209,419-446` (GLX TFP + swap interval); `src/backend/gl/gl_common.c:562-600` (corner radius uniforms) | libconfig, libev, pcre2, legacy dbus/GLX_OML complexity |
| `tycho-kirchner/fastcompmgr` | 218 | C | 2026-07-31 | MIT (xcompmgr heritage) | README design: occlude hidden windows, coalesce move/resize events, avoid per-frame allocs | broken fading, single-file C global state |
| `xeome/compix` | 38 | C | 2022-01-23 | none listed | ideas only (xcompmgr-derived simplicity) | copying code (no license) |
| `vtlmks/mkcomp` | 0 | C | 2026-04-25 | none listed | ideas only (event-driven idle, Dual-Kawase blur + SDF corner radius feature list) | copying code (no license), `libXpresent` dependency (not installed here) |

Approach chosen: mirror picom's proven composite lifecycle (`_NET_WM_CM_S<n>` -> `CompositeRedirectManual` -> `GetOverlayWindow` with empty `ShapeInput` -> damage-driven back-buffer paint) and backend split (`xrender` + `glx`/`egl`), while replacing libconfig/libev/pcre2 with pure Blood modules (`config.blood`, `geom.blood`, `wm.blood`) and `poll()` on `XConnectionNumber`.

## Scope

In:
- XRender backend (`--backend xrender`): composite overlay, root wallpaper, per-window Pixmap/Picture, Gaussian drop shadows, 3x3box blur (SHM-backed), rounded-corner A8 mask, opacity (`_NET_WM_WINDOW_OPACITY`, `frame-opacity`, `inactive-opacity`, `opacity-rule`, wintypes), `transparent-clipping`, damage-clipped repaint.
- GLX/EGL backend (`--backend glx` / `--backend egl`): GLX texture-from-pixmap + EGL window-surface/fallback, GLSL blit + rounded-corner SDF + opacity/dim + shadow shaders, 3x3box and Dual-Kawase FBO blur, scissor damage clipping, `glXSwapIntervalEXT`/`SGI` vsync.
- Fade animations (`fading`, `fade-in-step`, `fade-out-step`), `mark-wmwin-focused`, `mark-ovredir-focused`, `detect-rounded-corners`, `detect-client-opacity`, `detect-transient`, `detect-client-leader`, `wintype.*`, rule exclusions.
- Flat key=value `beam.conf` parser (zero external deps) + `SIGHUP` hot reload.
- `Xvfb` e2e tests for both XRender and GLX backends, benchmark comparison script (`beam` vs `picom`), install script, `beam-toggle` helper, and `i3/config.tmpl` switchover (`exec compton` -> `exec --no-startup-id ~/.local/bin/beam --daemon`).

Out:
- Wayland compositor support, `libconfig` `.conf` syntax compatibility, D-Bus control API, `pcre2` regex matching, `libXpresent` (header absent on this machine), custom user GLSL shader files, animation presets beyond opacity fading, live desktop restart during automated tests.

## Shared conventions

- Every source file uses `namespace beam` (except low-level FFI modules `x11.blood` and `gl.blood`, which use `namespace bx` matching `burst/x11.blood`).
- Public functions use full module prefixes: `pub fn beam.<mod>.<fn>`. Inside the same file, call them by full path (`beam.<mod>.<fn>`).
- Only `main.blood` declares `pub fn main() -> u8 needs { std.sys.Stdio }` and wraps `provide { bx.x11.Core, bx.x11.Ext, bx.x11.Composite, bx.x11.Damage, bx.x11.Render, bx.x11.Fixes, bx.x11.Randr, bx.x11.Shm, bx.x11.Libc, bx.gl.Glx, bx.gl.Gl, bx.gl.Egl } { provide { std.Unsafe } { ... } }`.
- Build command: `blood build beam.main -o ./beam` (release build in `install.sh`: `blood build beam.main --release -o ./beam`).
- Unit test command: `blood test <file> --engine vm` (pure modules only).
- CLI output:
  - `stdout`: machine-parseable status only (`beam 0.1.0`, `config ok <path>`, or `--help` text).
  - `stderr`: human logs prefixed with `WARN:` / `ERROR:` / `INFO:` when `--plain` or `CLI_PLAIN=1`; emoji (`⚠️`, `❗`, `✅`) otherwise.
- Exit codes: `0` clean exit / valid config, `1` runtime/backend/I/O error, `2` bad CLI flag or invalid config, `3` display/extension unavailable (missing Composite/Damage/Fixes/Render or GLX TFP when explicitly forced).
- Blood 0.0.23 rules:
  - No `/* */` comments; use `//` or `///`.
  - No `union`, no `as` casts, no `const` keyword; use `r#region` if naming a variable `region`.
  - Annotate untyped integer literals where required (`0u64`, `1i32`).
  - `mut` struct params crossing C FFI may contain only integer/float fields (no handle fields).
- Compositor safety:
  - Install `@c_fn("beam_x_error_handler")` immediately after `XOpenDisplay` so async `BadWindow`/`BadDrawable`/`BadMatch` never abort the process.
  - Use `defer` / explicit teardown in reverse order: release overlay window, unredirect root subwindows, free per-window Damage/Pixmap/Picture/GLXPixmap, release `_NET_WM_CM_S<n>` ownership, `XCloseDisplay`.
  - Never test against live `DISPLAY=:1` in automated scripts; always spawn `Xvfb` on `:98` or `:99` and kill it on trap.

## Swarm-ready shard table

| Card | Branch/worktree | Owned files | Depends on | Done-check |
|---|---|---|---|---|
| `scaffold` | `main` (commit first) | `package.blood`, `.gitignore`, `types.blood`, `main.blood` | — | `blood check` |
| `geom` | `wt-geom` | `geom.blood`, `geom_tests.blood` | `scaffold` | `blood check && blood test geom_tests.blood --engine vm` |
| `config` | `wt-config` | `config.blood`, `config_tests.blood` | `scaffold` | `blood check && blood test config_tests.blood --engine vm` |
| `x11-bindings` | `wt-x11` | `x11.blood`, `x11_tests.blood` | `scaffold` | `blood check && blood test x11_tests.blood --engine vm` |
| `gl-bindings` | `wt-gl` | `gl.blood`, `gl_tests.blood` | `scaffold` | `blood check && blood test gl_tests.blood --engine vm` |
| `wm-state` | `wt-wm` | `wm.blood`, `wm_tests.blood` | `scaffold`, `geom`, `config` | `blood check && blood test wm_tests.blood --engine vm` |
| `xrender-backend` | `wt-xrender` | `backend_xrender.blood` | `x11-bindings`, `geom`, `wm-state` | `blood check` |
| `gl-backend` | `wt-gl-be` | `backend_gl.blood` | `x11-bindings`, `gl-bindings`, `geom`, `wm-state` | `blood check` |
| `cli-loop` | `main` | `main.blood`, `scripts/e2e-xrender.sh` | `xrender-backend`, `gl-backend` | `blood check && blood build beam.main -o ./beam && bash scripts/e2e-xrender.sh` |
| `gl-e2e-bench` | `main` | `scripts/e2e-gl.sh`, `scripts/bench-compare.py` | `cli-loop` | `bash scripts/e2e-gl.sh && python3 scripts/bench-compare.py --dry-run` |
| `install-wire` | `main` | `scripts/install.sh`, `scripts/beam-toggle.sh`, `README.md`, `/home/kevin/linux-config/dot_config/i3/config.tmpl` | `cli-loop`, `gl-e2e-bench` | `bash scripts/install.sh && command -v beam && beam --version && beam --check-config ~/.config/beam/beam.conf` |

Launch command template (run after user approves execution; one fresh process per card):
`opencode run -m 'opendesign/deepseek-v4.1-flash-eco' "Read plans/beam-compositor.md and prompts/beam-cards.md. Do card <ID> only. Report status, files, commands with exit codes, risks."`

---

### Card `scaffold`

- **ID, goal**: `scaffold` — create the compiling Blood package skeleton, `.gitignore`, shared pure data types, and minimal entry stub so all downstream shards compile against stable contracts.
- **Files**: `package.blood`, `.gitignore`, `types.blood`, `main.blood`. Forbidden: `plans/`, `prompts/`.
- **Contract**:
  - `package.blood`:
    ```blood
    Package {
        name: "beam"
        version: "0.1.0"
        entry: "beam.main"
        deps: []
        ffi: Ffi {
            symbols: [
                "X*", "gl*", "egl*", "shm*",
                "memcpy", "memset", "poll", "clock_gettime",
                "signal", "fork", "setsid", "getpid", "chdir", "close",
                "beam_x_error_handler", "beam_on_signal"
            ]
            linux: Link {
                libs: ["X11", "Xcomposite", "Xdamage", "Xfixes", "Xrender", "Xrandr", "Xext", "GL", "EGL", "GLESv2", "m"]
            }
        }
    }
    ```
  - `.gitignore`: ignores `/beam`, `/build`, `*.log`, `.blood/`, `*.ppm`, `*.xwd`.
  - `types.blood` (`namespace beam`):
    - `pub enum beam.types.BackendKind { Auto, XRender, Glx, Egl }`
    - `pub enum beam.types.BlurMethod { None, Box3x3, DualKawase }`
    - `pub enum beam.types.Wintype { Unknown, Normal, Desktop, Dock, Toolbar, Menu, Utility, Splash, Dialog, DropdownMenu, PopupMenu, Tooltip, Notification, Combo, Dnd }`
    - `pub struct beam.types.Rect { x: i32, y: i32, w: i32, h: i32 }` (`@derive(Copy)`)
    - `pub struct beam.types.WintypeOpts { has_fade: bool, fade: bool, has_shadow: bool, shadow: bool, has_opacity: bool, opacity: f32, has_focus: bool, focus: bool, full_shadow: bool, has_blur: bool, blur: bool }` (`@derive(Copy)`)
    - `pub enum beam.types.RuleField { ClassG, ClassI, Name, WindowType, Role, Property }`
    - `pub enum beam.types.RuleOp { Eq, EqInsensitive, Contains, Present }`
    - `pub struct beam.types.Rule { field: beam.types.RuleField, op: beam.types.RuleOp, value: str, target_opacity: f32 }`
    - `pub enum beam.types.RuleListKind { ShadowExclude, BlurExclude, FocusExclude, ClipExclude, RoundedExclude, OpacityRule }`
    - `pub struct beam.types.Config`: holds `backend: BackendKind`, `vsync: bool`, `use_damage: bool`, `shadow: bool`, `shadow_radius: i32`, `shadow_offset_x: i32`, `shadow_offset_y: i32`, `shadow_opacity: f32`, `shadow_red: f32`, `shadow_green: f32`, `shadow_blue: f32`, `fading: bool`, `fade_in_step: f32`, `fade_out_step: f32`, `fade_delta_ms: i32`, `inactive_opacity: f32`, `active_opacity: f32`, `frame_opacity: f32`, `inactive_opacity_override: bool`, `inactive_dim: f32`, `corner_radius: i32`, `blur_method: BlurMethod`, `blur_strength: i32`, `blur_background: bool`, `transparent_clipping: bool`, `mark_wmwin_focused: bool`, `mark_ovredir_focused: bool`, `detect_rounded_corners: bool`, `detect_client_opacity: bool`, `detect_transient: bool`, `detect_client_leader: bool`, `log_level: i32`, `rules: Vec<Rule>`, `rule_kinds: Vec<RuleListKind>`, `wintypes: Vec<WintypeOpts>` (15 entries indexed by `Wintype` discriminant).
    - `pub struct beam.types.WinMeta`: `id: u64`, `parent: u64`, `geom: Rect`, `border_width: i32`, `depth: i32`, `is_argb: bool`, `is_input_only: bool`, `override_redirect: bool`, `mapped: bool`, `has_shape: bool`, `has_rounded_shape: bool`, `client_opacity: f32`, `has_client_opacity: bool`, `has_gtk_frame_extents: bool`, `wm_class: str`, `wm_instance: str`, `wm_name: str`, `wm_role: str`, `wintype: Wintype`, `transient_for: u64`, `client_leader: u64`, `focused: bool`, `fade_opacity: f32`, `target_opacity: f32`.
    - `pub struct beam.types.DefaultConfigFn`: helper `pub fn beam.types.default_config() -> beam.types.Config` returning defaults matching Kevin's `picom.conf`.
  - `main.blood`: minimal `pub fn main() -> u8 needs { std.sys.Stdio } { 0u8 }`.
- **Steps**:
  1. Write `.gitignore`, `package.blood`, `types.blood`, `main.blood`.
  2. Run `blood check`. Fix any Blood 0.0.23 syntax mismatch (e.g. `Vec` path `std.Vec`) until exit 0.
  3. Commit the four files.
- **RED then GREEN**: n/a (scaffold contract card); `blood check` is the gate.
- **Done-check**: `blood check` exits `0` with no errors.
- **Commit**: `chore: scaffold beam package and shared types`
- **Report**: status, files, commands with exit codes, risks.

---

### Card `geom`

- **ID, goal**: `geom` — pure rectangle math, damage-rect coalescing/clipping, Gaussian shadow kernel, 3x3 box blur kernel, rounded-corner alpha mask, and fade stepping in `geom.blood`, proven by unit tests.
- **Files**: `geom.blood`, `geom_tests.blood`. Forbidden: all other files.
- **Contract**:
  - `pub fn beam.geom.rect_empty(r: beam.types.Rect) -> bool` (`w <= 0 || h <= 0`)
  - `pub fn beam.geom.rect_intersect(a: beam.types.Rect, b: beam.types.Rect) -> beam.types.Rect`
  - `pub fn beam.geom.rect_union(a: beam.types.Rect, b: beam.types.Rect) -> beam.types.Rect`
  - `pub fn beam.geom.rect_area(r: beam.types.Rect) -> i64`
  - `pub fn beam.geom.rect_contains(outer: beam.types.Rect, inner: beam.types.Rect) -> bool`
  - `pub fn beam.geom.damage_add(mut list: std.Vec<beam.types.Rect>, r: beam.types.Rect, bounds: beam.types.Rect, max_rects: i32) -> std.Vec<beam.types.Rect>` — clips to `bounds`, drops empty rects, merges overlapping rects or merges into bounding box once `len >= max_rects`.
  - `pub fn beam.geom.damage_subtract_opaque(damage: [beam.types.Rect], opaque: beam.types.Rect) -> std.Vec<beam.types.Rect>` — splits each damage rect into up to 4 leftover strips when partially covered by `opaque` (returns empty when fully covered).
  - `pub fn beam.geom.gaussian_kernel(radius: i32) -> std.Vec<f32>` — length `2*radius+1` (min 1 for `radius<=0`), `sigma = radius / 2.0`, normalized so sum is `1.0 ± 1e-4`.
  - `pub fn beam.geom.box3x3_blur_rgba(src: [u8], w: i32, h: i32, stride: i32, mut dst: [u8])` — clamped-edge 3x3 box average over BGRX/RGBA 4-byte pixels.
  - `pub fn beam.geom.shadow_mask_alpha(w: i32, h: i32, radius: i32, corner_radius: i32, opacity: f32) -> std.Vec<u8>` — returns `(w + 2*pad) * (h + 2*pad)` alpha bytes (`pad = radius * 2`), separable Gaussian blur of the rounded window footprint multiplied by `opacity`.
  - `pub fn beam.geom.rounded_corner_alpha(w: i32, h: i32, radius: i32) -> std.Vec<u8>` — `w * h` A8 bytes using signed-distance smoothstep (`1px` AA ramp at edge); returns all `255` when `radius <= 0`.
  - `pub fn beam.geom.step_fade(cur: f32, target: f32, step_in: f32, step_out: f32) -> f32` — moves toward `target` without overshooting, clamped `[0.0, 1.0]`.
  - `pub fn beam.geom.detect_corner_radius(edge_alpha: [u8], w: i32, h: i32) -> bool` — returns `true` if top-left and top-right corners both have at least one alpha `< 200` pixel while center-top edge is `>= 240`.
- **Steps**:
  1. Write `geom_tests.blood` covering empty/intersect/union/contains, damage coalescing cap, opaque subtraction (0/1/2/4 strips), Gaussian kernel symmetry & sum = 1.0, box blur uniformity on solid image & smoothing on impulse, rounded-corner corner=0 / center=255 / edge AA, fade step overshoot clamp, and `detect_corner_radius`.
  2. Run `blood test geom_tests.blood --engine vm` and record RED failure.
  3. Implement `geom.blood` cleanly with checked integer clamping (`std.num.clamp`).
  4. Run `blood check && blood test geom_tests.blood --engine vm` (GREEN).
  5. Commit `geom.blood` and `geom_tests.blood`.
- **RED then GREEN**: Test file written first fails to compile/link missing `beam.geom.*` symbols; passes all assertions after implementation.
- **Done-check**: `blood check && blood test geom_tests.blood --engine vm` exits `0` with all tests passed.
- **Commit**: `feat(geom): add rect, damage, blur, shadow, corner mask, and fade math`
- **Report**: status, files, commands with exit codes, RED output, risks.

---

### Card `config`

- **ID, goal**: `config` — zero-dependency flat `key = value` `beam.conf` parser, rule matcher, wintype override loader, and default config generator matching Kevin's `picom.conf` semantics.
- **Files**: `config.blood`, `config_tests.blood`. Forbidden: all other files.
- **Contract**:
  - Supported `beam.conf` syntax (lines trimmed; `#` starts comment; blank lines ignored; `key = value`):
    - Scalars: `backend = xrender|glx|egl|auto`, `vsync = true|false`, `use-damage = true|false`,
      `shadow = true|false`, `shadow-radius = <int>`, `shadow-offset-x = <int>`,
      `shadow-offset-y = <int>`, `shadow-opacity = <float>`, `shadow-red|green|blue = <float>`,
      `fading = true|false`, `fade-in-step = <float>`, `fade-out-step = <float>`,
      `fade-delta = <int>`, `inactive-opacity = <float>`, `active-opacity = <float>`,
      `frame-opacity = <float>`, `inactive-opacity-override = true|false`,
      `inactive-dim = <float>`, `corner-radius = <int>`,
      `blur-method = none|3x3box|dual_kawase`, `blur-strength = <int>`,
      `blur-background = true|false`, `transparent-clipping = true|false`,
      `mark-wmwin-focused = true|false`, `mark-ovredir-focused = true|false`,
      `detect-rounded-corners = true|false`, `detect-client-opacity = true|false`,
      `detect-transient = true|false`, `detect-client-leader = true|false`,
      `log-level = error|warn|info|debug`.
    - Wintype keys: `wintype.<name>.<fade|shadow|opacity|focus|full-shadow|blur> = <val>`
      where `<name>` matches `Wintype` snake_case (`tooltip`, `dock`, `dnd`, `popup_menu`, `dropdown_menu`, etc.).
    - Rule keys (repeatable, appended):
      `shadow-exclude`, `blur-background-exclude`, `focus-exclude`,
      `transparent-clipping-exclude`, `rounded-corners-exclude` with value `<field><op>'<str>'`
      (ops: `=`, `?=`, `~=`, `@:c` for property present), and `opacity-rule = <0..100>:<field><op>'<str>'`.
  - `pub struct beam.config.ParseErr { line: i32, message: str }`
  - `pub fn beam.config.parse(text: str) -> beam.types.Config fails { beam.config.ParseErr }`
  - `pub fn beam.config.load_default_text() -> str` — returns a valid `beam.conf` matching Kevin's `~/.config/picom/picom.conf` settings (`backend = xrender`, `vsync = true`, `shadow = true`, `shadow-radius = 7`, `shadow-offset-x = -7`, `shadow-offset-y = -7`, `fading = false`, `frame-opacity = 0.7`, `transparent-clipping = true`, `blur-method = 3x3box`, exclusions for `maim`/`flameshot`/`slop`/`Notification`/`Conky`/`Notify-osd`/`Cairo-clock`/`_GTK_FRAME_EXTENTS`, wintypes).
  - `pub fn beam.config.matches_rule(rule: beam.types.Rule, meta: beam.types.WinMeta) -> bool`
  - `pub fn beam.config.wintype_from_name(name: str) -> beam.types.Wintype`
  - `pub fn beam.config.wintype_index(wt: beam.types.Wintype) -> i32`
- **Steps**:
  1. Write `config_tests.blood` testing: round-trip parse of `load_default_text()`, unknown key error reporting exact line number, invalid float/bool/backend error, wintype override parsing, every rule operator (`=`, `?=`, `~=`, `@:c`), and `opacity-rule` percentage parsing.
  2. Run `blood test config_tests.blood --engine vm` (record RED).
  3. Implement `config.blood` without regex/libconfig dependencies.
  4. Run `blood check && blood test config_tests.blood --engine vm` (GREEN).
  5. Commit `config.blood` and `config_tests.blood`.
- **RED then GREEN**: Test file fails before `config.blood` exists; passes after implementation.
- **Done-check**: `blood check && blood test config_tests.blood --engine vm` exits `0`.
- **Commit**: `feat(config): add zero-dep beam.conf parser and rule matcher`
- **Report**: status, files, commands with exit codes, RED output, risks.

---

### Card `x11-bindings`

- **ID, goal**: `x11-bindings` — complete `bx.x11` FFI bindings for Xlib, XComposite, XDamage, XFixes, XRender, XRandR, XShape, MIT-SHM, and libc using the gcc-verified layouts above, plus `@c_fn` X error handler and signal flags.
- **Files**: `x11.blood`, `x11_tests.blood`. Forbidden: all other files.
- **Contract**:
  - `namespace bx`. Copy core handle/struct patterns from `/home/kevin/coding/blood/burst/x11.blood` (`Display`, `XRect`, `XImage`, `ShmInfo`, `WindowAttrs`, `VisualInfo`, `Event`), adding:
    - `bx.x11.WinAttrs` (136 bytes, verified offsets: `x=0, y=4, width=8, height=12, border_width=16, depth=20, visual=24, cls=40, map_state=92, override_redirect=120`) using `[u8; 136]` or explicit aligned fields with accessor fns.
    - `bx.x11.RenderColor { red: u16, green: u16, blue: u16, alpha: u16 }` (8 bytes).
    - `bx.x11.RenderPictAttrs` (72 bytes) with `repeat` and `subwindow_mode` fields at exact offsets (`repeat` at 0, `subwindow_mode` at 32).
    - `bx.x11.ClassHint { res_name: u64, res_class: u64 }` (16 bytes).
    - `bx.x11.PollFd { fd: i32, events: i16, revents: i16 }` (8 bytes).
    - `bx.x11.Timespec { tv_sec: i64, tv_nsec: i64 }` (16 bytes).
    - `Event` accessors using exact verified offsets: `ev_type`, `create_win`, `create_geom`, `configure_win`, `configure_geom`, `configure_above`, `map_win`, `map_ovr`, `unmap_win`, `destroy_win`, `reparent_win`, `reparent_parent`, `circulate_win`, `circulate_place`, `property_win`, `property_atom`, `damage_drawable`, `damage_id`, `damage_area`, `damage_more`.
  - Extern services:
    - `bx.x11.Core` (`XOpenDisplay`, `XCloseDisplay`, `XDefaultScreen`, `XDefaultRootWindow`, `XDefaultVisual`, `XDefaultDepth`, `XDisplayWidth`, `XDisplayHeight`, `XConnectionNumber`, `XSync`, `XFlush`, `XPending`, `XNextEvent`, `XSelectInput`, `XGetWindowAttributes`, `XQueryTree`, `XGetWindowProperty`, `XGetClassHint`, `XInternAtom`, `XSetSelectionOwner`, `XGetSelectionOwner`, `XGrabServer`, `XUngrabServer`, `XFree`, `XCreatePixmap`, `XFreePixmap`, `XCreateGC`, `XFreeGC`, `XSetErrorHandler`, `XGetInputFocus`, `XCreateWindow`, `XDestroyWindow`, `XMapWindow`, `XUnmapWindow`, `XRaiseWindow`, `XMatchVisualInfo`, `XCreateColormap`).
    - `bx.x11.Composite` (`XCompositeQueryExtension`, `XCompositeRedirectSubwindows`, `XCompositeUnredirectSubwindows`, `XCompositeNameWindowPixmap`, `XCompositeGetOverlayWindow`, `XCompositeReleaseOverlayWindow`).
    - `bx.x11.Damage` (`XDamageQueryExtension`, `XDamageCreate`, `XDamageDestroy`, `XDamageSubtract`).
    - `bx.x11.Fixes` (`XFixesQueryExtension`, `XFixesCreateRegion`, `XFixesDestroyRegion`, `XFixesCopyRegion`, `XFixesUnionRegion`, `XFixesIntersectRegion`, `XFixesSubtractRegion`, `XFixesSetWindowShapeRegion`, `XFixesSetPictureClipRegion`, `XFixesFetchRegion`).
    - `bx.x11.Render` (`XRenderQueryExtension`, `XRenderFindVisualFormat`, `XRenderFindStandardFormat`, `XRenderCreatePicture`, `XRenderFreePicture`, `XRenderComposite`, `XRenderFillRectangle`, `XRenderCreateSolidFill`, `XRenderSetPictureClipRegion`).
    - `bx.x11.Randr` (`XRRQueryExtension`, `XRRSelectInput`).
    - `bx.x11.Ext` (`XShapeQueryExtension`, `XShapeGetRectangles`, `XCreateRegion`, `XDestroyRegion`, `XUnionRectWithRegion`, `XSubtractRegion`).
    - `bx.x11.Shm` (`XShmQueryExtension`, `XShmCreateImage`, `XShmAttach`, `XShmDetach`, `XShmGetImage`, `XShmPutImage`, `XDestroyImage`).
    - `bx.x11.Libc` (`shmget`, `shmat`, `shmdt`, `shmctl`, `memcpy`, `memset`, `poll`, `clock_gettime`, `signal`, `fork`, `setsid`, `getpid`, `chdir`, `close`).
  - Signal & X error callbacks:
    - `@c_fn("beam_x_error_handler") pub fn bx.x11.error_handler(d: u64, ev: u64) -> i32` (returns `0`; increments nothing or stores last error code in atomic/static if supported — never calls `exit`).
    - `@c_fn("beam_on_signal", signal_safe: true) pub fn bx.x11.on_signal(sig: i32)` (sets atomic flag for `SIGINT`/`SIGTERM`/`SIGHUP`).
    - `pub fn bx.x11.take_reload_flag() -> bool`, `pub fn bx.x11.stop_requested() -> bool`.
    - `pub fn bx.x11.monotonic_ms() -> i64 needs { bx.x11.Libc }`.
- **Steps**:
  1. Write `x11_tests.blood` packing synthetic `Event` words at the verified byte offsets (`ConfigureNotify`, `CreateNotify`, `DamageNotify`, `PropertyNotify`, `ReparentNotify`, `CirculateNotify`) and asserting every accessor returns the exact unpacked values.
  2. Run `blood test x11_tests.blood --engine vm` (record RED).
  3. Implement `x11.blood` with all constants and services listed above.
  4. Run `blood check && blood test x11_tests.blood --engine vm` (GREEN).
  5. Commit `x11.blood` and `x11_tests.blood`.
- **RED then GREEN**: Test fails before `x11.blood` exists; passes all offset assertions after implementation.
- **Done-check**: `blood check && blood test x11_tests.blood --engine vm` exits `0`.
- **Commit**: `feat(x11): add verified composite/damage/fixes/render/randr bindings`
- **Report**: status, files, commands with exit codes, RED output, risks.

---

### Card `gl-bindings`

- **ID, goal**: `gl-bindings` — `bx.gl` FFI bindings for GLX, OpenGL core shader/FBO APIs, and EGL core APIs, plus embedded GLSL shader source strings for window blit, rounded corners, drop shadows, 3x3 box blur, and Dual-Kawase blur.
- **Files**: `gl.blood`, `gl_tests.blood`. Forbidden: all other files.
- **Contract**:
  - `namespace bx`.
  - Extern services:
    - `bx.gl.Glx`: `glXChooseFBConfig`, `glXCreateNewContext`, `glXDestroyContext`, `glXMakeCurrent`, `glXCreatePixmap`, `glXDestroyPixmap`, `glXBindTexImageEXT`, `glXReleaseTexImageEXT`, `glXSwapBuffers`, `glXGetProcAddressARB`, `glXGetFBConfigAttrib`, `glXQueryExtensionsString`.
    - `bx.gl.Gl`: `glCreateShader`, `glShaderSource`, `glCompileShader`, `glGetShaderiv`, `glDeleteShader`, `glCreateProgram`, `glAttachShader`, `glLinkProgram`, `glGetProgramiv`, `glDeleteProgram`, `glUseProgram`, `glGetUniformLocation`, `glUniform1i`, `glUniform1f`, `glUniform2f`, `glUniform4f`, `glGenTextures`, `glDeleteTextures`, `glBindTexture`, `glTexParameteri`, `glTexImage2D`, `glGenFramebuffers`, `glDeleteFramebuffers`, `glBindFramebuffer`, `glFramebufferTexture2D`, `glGenVertexArrays`, `glBindVertexArray`, `glDrawArrays`, `glViewport`, `glEnable`, `glDisable`, `glBlendFunc`, `glScissor`, `glClearColor`, `glClear`.
    - `bx.gl.Egl`: `eglGetDisplay`, `eglInitialize`, `eglChooseConfig`, `eglCreateContext`, `eglCreateWindowSurface`, `eglMakeCurrent`, `eglSwapBuffers`, `eglGetProcAddress`, `eglTerminate`, `eglDestroySurface`, `eglDestroyContext`.
  - Constants verified above (`GLX_*`, `GL_TEXTURE_2D=0x0DE1`, `GL_RGBA=0x1908`, `GL_FRAMEBUFFER=0x8D40`, `GL_COLOR_ATTACHMENT0=0x8CE0`, `GL_VERTEX_SHADER=0x8B31`, `GL_FRAGMENT_SHADER=0x8B30`, `GL_BLEND=0x0BE2`, `GL_SCISSOR_TEST=0x0C11`, `GL_SRC_ALPHA=0x0302`, `GL_ONE_MINUS_SRC_ALPHA=0x0303`, `GL_TRIANGLES=0x0004`, `GL_COLOR_BUFFER_BIT=0x4000`, `EGL_DEFAULT_DISPLAY=0`).
  - Pure shader getters (each returns valid `#version 130` or `#version 100` GLSL string containing required uniforms):
    - `pub fn bx.gl.shaders.quad_vert() -> str` (fullscreen/rect quad using `gl_VertexID` or vertex attrib `a_pos`, outputs `v_uv`)
    - `pub fn bx.gl.shaders.win_frag() -> str` (uniforms: `u_tex`, `u_size`, `u_corner_radius`, `u_opacity`, `u_dim`, `u_y_invert`; implements SDF rounded-corner alpha + opacity + dim tint)
    - `pub fn bx.gl.shaders.shadow_frag() -> str` (uniforms: `u_size`, `u_radius`, `u_corner_radius`, `u_color`; analytic rounded-box Gaussian error-function approximation)
    - `pub fn bx.gl.shaders.blur_box_frag() -> str` (uniforms: `u_tex`, `u_texel_size`; 3x3 box filter)
    - `pub fn bx.gl.shaders.kawase_down_frag() -> str` (uniforms: `u_tex`, `u_halfpixel`, `u_offset`; Dual-Kawase downsample)
    - `pub fn bx.gl.shaders.kawase_up_frag() -> str` (uniforms: `u_tex`, `u_halfpixel`, `u_offset`; Dual-Kawase upsample)
  - Pure GLX extension parser:
    - `pub fn bx.gl.has_extension(exts: str, name: str) -> bool` (whole-token match, never substring match).
- **Steps**:
  1. Write `gl_tests.blood` asserting `has_extension` rejects prefix/substring false positives (e.g. `GLX_EXT_texture_from_pixmap2` must not match `GLX_EXT_texture_from_pixmap`) and every shader getter contains its required uniforms and `void main()`.
  2. Run `blood test gl_tests.blood --engine vm` (record RED).
  3. Implement `gl.blood`.
  4. Run `blood check && blood test gl_tests.blood --engine vm` (GREEN).
  5. Commit `gl.blood` and `gl_tests.blood`.
- **RED then GREEN**: Test fails before `gl.blood` exists; passes after implementation.
- **Done-check**: `blood check && blood test gl_tests.blood --engine vm` exits `0`.
- **Commit**: `feat(gl): add GLX/EGL/GL bindings and compositor GLSL shaders`
- **Report**: status, files, commands with exit codes, RED output, risks.

---

### Card `wm-state`

- **ID, goal**: `wm-state` — pure compositor window state machine covering bottom-to-top stacking, restacking, focus evaluation, wintype & rule resolution, opacity computation, transparent-clipping/shadow/blur/rounded-corner flags, and fade animation stepping.
- **Files**: `wm.blood`, `wm_tests.blood`. Forbidden: all other files.
- **Contract**:
  - `pub struct beam.wm.WinEffect { draw: bool, opacity: f32, dim: f32, shadow: bool, blur: bool, clip_transparent: bool, corner_radius: i32, focus: bool, fade: bool, full_shadow: bool }` (`@derive(Copy)`)
  - `pub struct beam.wm.Registry { windows: std.Vec<beam.types.WinMeta>, active_id: u64, active_leader: u64 }`
  - `pub fn beam.wm.new() -> beam.wm.Registry`
  - `pub fn beam.wm.upsert(mut reg: beam.wm.Registry, meta: beam.types.WinMeta)` — adds at top if new, else updates geometry/meta preserving stacking index.
  - `pub fn beam.wm.remove(mut reg: beam.wm.Registry, id: u64) -> bool`
  - `pub fn beam.wm.restack(mut reg: beam.wm.Registry, id: u64, above_id: u64)` (`above_id == 0` moves to bottom).
  - `pub fn beam.wm.find_index(reg: beam.wm.Registry, id: u64) -> i32` (`-1` if absent).
  - `pub fn beam.wm.set_focus(mut reg: beam.wm.Registry, id: u64, cfg: beam.types.Config)` — updates `focused` across all windows respecting `focus-exclude`, `mark-wmwin-focused`, `mark-ovredir-focused`, `detect-transient`, `detect-client-leader`.
  - `pub fn beam.wm.eval_effect(meta: beam.types.WinMeta, cfg: beam.types.Config) -> beam.wm.WinEffect` — applies precedence: defaults -> `wintypes[wt]` -> `meta.client_opacity` (when `detect_client_opacity`) -> `opacity-rule` -> `shadow-exclude` / `blur-background-exclude` / `transparent-clipping-exclude` / `rounded-corners-exclude` -> `has_gtk_frame_extents` shadow skip.
  - `pub fn beam.wm.tick_fades(mut reg: beam.wm.Registry, cfg: beam.types.Config) -> bool` — advances `fade_opacity` toward `target_opacity` via `beam.geom.step_fade`; returns `true` if any window is still animating.
- **Steps**:
  1. Write `wm_tests.blood` testing: upsert/remove/restack order (bottom, middle, top), `maim` excluded from `transparent-clipping`, `Notification`/`Conky`/`_GTK_FRAME_EXTENTS` excluded from shadow, `tooltip` wintype uses opacity `0.75` and `fade=true`, `detect-transient` & `detect-client-leader` share focus, `opacity-rule` overrides default opacity, `tick_fades` converges and stops returning `true`.
  2. Run `blood test wm_tests.blood --engine vm` (record RED).
  3. Implement `wm.blood`.
  4. Run `blood check && blood test wm_tests.blood --engine vm` (GREEN).
  5. Commit `wm.blood` and `wm_tests.blood`.
- **RED then GREEN**: Test fails before `wm.blood` exists; passes all rule/stacking/fade cases after implementation.
- **Done-check**: `blood check && blood test wm_tests.blood --engine vm` exits `0`.
- **Commit**: `feat(wm): add stacking registry, rule/wintype evaluator, and fade ticker`
- **Report**: status, files, commands with exit codes, RED output, risks.

---

### Card `xrender-backend`

- **ID, goal**: `xrender-backend` — implement the XRender compositing backend (`backend_xrender.blood`): `_NET_WM_CM_S<n>` ownership, `CompositeRedirectManual`, overlay window with empty `ShapeInput`, root wallpaper Picture, per-window Pixmap/Picture/Damage, Gaussian shadow Picture cache, SHM-backed 3x3box blur, rounded-corner A8 mask cache, `transparent-clipping`, and damage-clipped back-buffer present.
- **Files**: `backend_xrender.blood`. Forbidden: all other files.
- **Contract**:
  - `pub struct beam.xrender.State`: display handle, screen, root, root_w, root_h, overlay, back_pixmap, back_pict, root_pict, cm_atom, damage_event_base, damage_error_base, per-window resource vectors (`ids: Vec<u64>`, `pixmaps: Vec<u64>`, `picts: Vec<u64>`, `damages: Vec<u64>`, `shadow_picts: Vec<u64>`, `mask_picts: Vec<u64>`), `dirty: Vec<beam.types.Rect>`.
  - `pub fn beam.xrender.init(d: bx.x11.Display, screen: i32, cfg: beam.types.Config) -> beam.xrender.State fails { str }` — checks Composite/Damage/Fixes/Render extensions, claims `_NET_WM_CM_S<n>` (fails with clear message if another compositor already owns it), redirects root subwindows manually, obtains overlay window, clears `ShapeInput` region so pointer/keys pass straight through, builds root back buffer Picture and wallpaper Picture (`_XROOTPMAP_ID` / `ESETROOT_PMAP_ID` fallback black solid fill).
  - `pub fn beam.xrender.bind_window(mut st: beam.xrender.State, meta: beam.types.WinMeta)` — creates `XCompositeNameWindowPixmap`, `XRenderCreatePicture`, and `XDamageCreate(NonEmpty)` (skips `InputOnly` or unmapped).
  - `pub fn beam.xrender.unbind_window(mut st: beam.xrender.State, id: u64)` — frees Damage, Picture, Pixmap, shadow Picture, rounded mask Picture.
  - `pub fn beam.xrender.mark_damage(mut st: beam.xrender.State, r: beam.types.Rect)` — calls `beam.geom.damage_add` clamped to root bounds (`max_rects = 32`).
  - `pub fn beam.xrender.paint(mut st: beam.xrender.State, reg: beam.wm.Registry, cfg: beam.types.Config)` — clips `back_pict` to damage region (or full root when `!cfg.use_damage`), paints root wallpaper, iterates bottom-to-top skipping offscreen/occluded windows:
    1. If `eff.shadow`: composites cached Gaussian shadow `Picture` (built from `beam.geom.shadow_mask_alpha`) offset by `(cfg.shadow_offset_x, cfg.shadow_offset_y)`.
    2. If `eff.blur && cfg.blur_method != BlurMethod.None`: grabs behind-window rect via MIT-SHM (`XShmGetImage`), blurs via `beam.geom.box3x3_blur_rgba`, puts back via `XShmPutImage` into a scratch Pixmap/Picture, composites clipped to window footprint.
    3. Composites window Picture using `PictOpSrc` when opaque & `!eff.clip_transparent` else `PictOpOver` with `A8` mask combining `eff.opacity * meta.fade_opacity` and rounded-corner mask from `beam.geom.rounded_corner_alpha` when `eff.corner_radius > 0`.
    4. Presents `back_pict` to `overlay_pict` with `PictOpSrc` clipped to damage region, then `XFlush`.
  - `pub fn beam.xrender.resize(mut st: beam.xrender.State, w: i32, h: i32)` — recreates `back_pixmap`/`back_pict` and marks full root damaged.
  - `pub fn beam.xrender.destroy(mut st: beam.xrender.State)` — frees all window resources, releases overlay window, unredirects root subwindows, clears selection owner.
- **Steps**:
  1. Write `backend_xrender.blood` using exact `bx.x11.*` signatures and `beam.geom.*`/`beam.wm.*` helpers.
  2. Guard every `XCompositeNameWindowPixmap` / `XRenderCreatePicture` result against `0u64` (vanished window race).
  3. Run `blood check` until exit `0`.
  4. Commit `backend_xrender.blood`.
- **RED then GREEN**: Runtime proof happens in `cli-loop` via `scripts/e2e-xrender.sh`; this card gates on `blood check`.
- **Done-check**: `blood check` exits `0`.
- **Commit**: `feat(xrender): implement damage-driven XRender compositor backend`
- **Report**: status, files, commands with exit codes, risks.

---

### Card `gl-backend`

- **ID, goal**: `gl-backend` — implement the GLX texture-from-pixmap backend (`--backend glx`) with EGL init/surface path (`--backend egl`), GLSL rounded-corner/opacity/dim/shadow shaders, 3x3box + Dual-Kawase FBO blur, scissor damage clipping, and vsync swap interval control.
- **Files**: `backend_gl.blood`. Forbidden: all other files.
- **Contract**:
  - `pub struct beam.gl.State`: display handle, screen, root, root_w, root_h, overlay, use_egl: bool, glx_ctx / egl_dpy / egl_ctx / egl_surf, compiled shader programs (`prog_win`, `prog_shadow`, `prog_blur_box`, `prog_kawase_down`, `prog_kawase_up`), ping-pong FBOs (`fbo_a`, `fbo_b`, `tex_a`, `tex_b`), per-window GLXPixmap + GL texture vectors, `dirty: Vec<beam.types.Rect>`.
  - `pub fn beam.gl.init(d: bx.x11.Display, screen: i32, cfg: beam.types.Config, prefer_egl: bool) -> beam.gl.State fails { str }`:
    - Claims `_NET_WM_CM_S<n>`, redirects root manually, grabs overlay window, sets empty `ShapeInput`.
    - GLX path: checks `GLX_EXT_texture_from_pixmap` via `bx.gl.has_extension`, chooses FBConfig (`RGBA`, `WINDOW_BIT`, `DOUBLEBUFFER`), creates context on overlay, compiles all 5 shader programs from `bx.gl.shaders.*`, applies vsync via `glXSwapIntervalEXT` / `glXSwapIntervalSGI` fetched with `glXGetProcAddressARB`.
    - EGL path (`prefer_egl == true`): calls `eglGetDisplay`, `eglInitialize`, `eglChooseConfig`, `eglCreateWindowSurface`, `eglCreateContext`, `eglMakeCurrent`; fails cleanly with `"egl unavailable"` if any returns 0 so `auto` falls back to XRender.
  - `pub fn beam.gl.bind_window(mut st: beam.gl.State, meta: beam.types.WinMeta)` — names window pixmap, creates `GLXPixmap` with `GLX_TEXTURE_2D_EXT` + RGBA/RGB format matching `meta.is_argb`, binds texture.
  - `pub fn beam.gl.unbind_window(mut st: beam.gl.State, id: u64)` — calls `glXReleaseTexImageEXT`, `glXDestroyPixmap`, `glDeleteTextures`, `XFreePixmap`.
  - `pub fn beam.gl.mark_damage(mut st: beam.gl.State, r: beam.types.Rect)`
  - `pub fn beam.gl.paint(mut st: beam.gl.State, reg: beam.wm.Registry, cfg: beam.types.Config)` — enables `GL_BLEND` (`SRC_ALPHA`, `ONE_MINUS_SRC_ALPHA`), applies `glScissor` for damage bounds when `cfg.use_damage`, renders shadow quads, runs Dual-Kawase (`blur_strength` passes) or 3x3box ping-pong FBO blur when enabled, draws each window quad with `u_corner_radius`, `u_opacity`, `u_dim`, `u_y_invert`, swaps buffers via `glXSwapBuffers` or `eglSwapBuffers`.
  - `pub fn beam.gl.resize(mut st: beam.gl.State, w: i32, h: i32)` — updates viewport and reallocates ping-pong FBO textures.
  - `pub fn beam.gl.destroy(mut st: beam.gl.State)` — deletes shaders/FBOs/textures/GLXPixmaps, destroys GL/EGL context, releases overlay, unredirects root, clears CM selection.
- **Steps**:
  1. Write `backend_gl.blood` calling `bx.gl.*`, `bx.x11.*`, `beam.geom.*`, `beam.wm.*`.
  2. Guard shader compile/link status via `glGetShaderiv`/`glGetProgramiv`; return descriptive failure string instead of drawing garbage.
  3. Run `blood check` until exit `0`.
  4. Commit `backend_gl.blood`.
- **RED then GREEN**: Runtime proof happens in `gl-e2e-bench` via `scripts/e2e-gl.sh`; this card gates on `blood check`.
- **Done-check**: `blood check` exits `0`.
- **Commit**: `feat(gl): implement GLX/EGL compositor backend with blur and corner shaders`
- **Report**: status, files, commands with exit codes, risks.

---

### Card `cli-loop`

- **ID, goal**: `cli-loop` — wire CLI flag parsing, `beam.conf` loading, `SIGHUP` hot reload, `poll()` event loop with monotonic fade timer, backend dispatch (`auto` -> GLX -> XRender fallback), X error handler installation, and prove XRender end-to-end under `Xvfb :99`.
- **Files**: `main.blood`, `scripts/e2e-xrender.sh`. Forbidden: all other files.
- **Contract**:
  - CLI flags:
    - `--config <path>` (default `~/.config/beam/beam.conf` if exists, else `beam.config.load_default_text()`)
    - `--backend auto|xrender|glx|egl`
    - `--display <name>` (default `$DISPLAY`)
    - `--vsync` / `--no-vsync`, `--shadow` / `--no-shadow`, `--blur` / `--no-blur`, `--fade` / `--no-fade`
    - `--corner-radius <int>`
    - `--daemon` (fork + `setsid` + close stdio + chdir `/`)
    - `--check-config <path>` (parses config, prints `config ok <path>` on exit 0 or line-numbered error on exit 2)
    - `--plain` (ASCII stderr tags, also honored when `CLI_PLAIN=1`)
    - `--help`, `--version` (`beam 0.1.0`)
  - Event loop:
    - Installs `bx.x11.error_handler` via `XSetErrorHandler` and `bx.x11.on_signal` for `SIGINT`, `SIGTERM`, `SIGHUP`.
    - Initial `XQueryTree` scan populates `wm.Registry` and binds all viewable non-overlay windows.
    - `poll()` on `XConnectionNumber(d)` with timeout `16ms` while `tick_fades` is animating, else `250ms` (zero busy spin).
    - Dispatches `CreateNotify`, `DestroyNotify`, `MapNotify`, `UnmapNotify`, `ConfigureNotify`, `CirculateNotify`, `ReparentNotify`, `PropertyNotify` (`_NET_WM_WINDOW_OPACITY`, `_NET_WM_WINDOW_TYPE`, `WM_CLASS`, `_NET_WM_NAME`, `_GTK_FRAME_EXTENTS`, `_XROOTPMAP_ID`), `XDamageNotify`, `XRRScreenChangeNotify`.
    - On `SIGHUP`: reloads config file (keeps previous valid config on parse error and logs `WARN:`).
    - On `SIGINT`/`SIGTERM`: runs backend `destroy()`, `XCloseDisplay`, exits `0`.
  - `scripts/e2e-xrender.sh`:
    - Spawns `Xvfb :99 -screen 0 1280x720x24 -ac` (with `trap` cleanup killing `Xvfb` + `beam`).
    - Launches `./beam --display :99 --backend xrender --plain --shadow --corner-radius 8` with stdout/stderr logged to a temp file.
    - Asserts `xprop -display :99 -root _NET_WM_CM_S0` returns a non-zero owner window (Wait: selection owner check via `xprop` or `python3` ctypes `XGetSelectionOwner`).
    - Maps a colored `xterm` or simple X11 client window, waits 0.5s, captures root via `xwd -display :99 -root -silent`, confirms non-uniform rendered pixels via `python3` (verifies compositor actually painted).
    - Sends `SIGTERM` to `beam`, asserts exit code `0`.
- **Steps**:
  1. Write `main.blood` implementing CLI parsing, signal/error setup, backend dispatch, initial tree scan, and `poll()` event loop.
  2. Build with `blood check && blood build beam.main -o ./beam`.
  3. Write executable `scripts/e2e-xrender.sh` and run it. Fix any runtime crash or rendering bug until exit `0`.
  4. Commit `main.blood` and `scripts/e2e-xrender.sh`.
- **RED then GREEN**: n/a for event loop stub; `scripts/e2e-xrender.sh` is the deterministic outside judge.
- **Done-check**: `blood check && blood build beam.main -o ./beam && bash scripts/e2e-xrender.sh` exits `0`.
- **Commit**: `feat: add CLI, SIGHUP reload, poll event loop, and XRender e2e`
- **Report**: status, files, commands with exit codes, e2e output, risks.

---

### Card `gl-e2e-bench`

- **ID, goal**: `gl-e2e-bench` — end-to-end verification of `--backend glx` (and `--backend egl` graceful startup or exit 3) under `Xvfb :98`, plus a repeatable benchmark comparing `beam` vs `picom` RSS, idle CPU, and event latency.
- **Files**: `scripts/e2e-gl.sh`, `scripts/bench-compare.py`. Forbidden: all other files.
- **Contract**:
  - `scripts/e2e-gl.sh`:
    - Spawns `Xvfb :98 -screen 0 1280x720x24 +extension GLX +render -noreset` with `trap` cleanup.
    - Runs `./beam --display :98 --backend glx --plain --blur --corner-radius 8`; asserts selection owner for `_NET_WM_CM_S0` exists, maps an `xterm`, captures root with `xwd` and asserts non-blank pixels, sends `SIGTERM` and asserts exit `0`.
    - If `LIBGL_ALWAYS_SOFTWARE=1` is needed under `Xvfb`, sets it inside the script.
    - Also runs `./beam --display :98 --backend egl --plain` and asserts exit is either `0` (after SIGTERM) or `3` with clear message (never segfault/trap 101).
  - `scripts/bench-compare.py`:
    - CLI: `--help`, `--dry-run`, `--display :99`, `--duration 3`, `--json`.
    - `--dry-run` prints planned commands and checks `beam`, `picom`, `Xvfb`, `xwd` availability, exiting `0`.
    - Live mode launches each compositor on isolated `Xvfb`, samples `/proc/<pid>/status` `VmRSS` and `/proc/<pid>/stat` CPU ticks over `--duration` seconds, prints aligned comparison table.
- **Steps**:
  1. Write `scripts/e2e-gl.sh` (`chmod +x`) and `scripts/bench-compare.py` (`chmod +x`).
  2. Run `bash scripts/e2e-gl.sh && python3 scripts/bench-compare.py --dry-run`.
  3. Commit both files.
- **RED then GREEN**: `scripts/e2e-gl.sh` fails on any GLX/EGL crash/trap; passes cleanly once verified.
- **Done-check**: `bash scripts/e2e-gl.sh && python3 scripts/bench-compare.py --dry-run` exits `0`.
- **Commit**: `test: add GLX/EGL e2e test and beam vs picom benchmark script`
- **Report**: status, files, commands with exit codes, e2e output, risks.

---

### Card `install-wire`

- **ID, goal**: `install-wire` — build release `beam`, install `~/.local/bin/beam` and `~/.local/bin/beam-toggle`, write default `~/.config/beam/beam.conf` if absent, document usage/migration in `README.md`, and replace dead `exec compton` in `~/linux-config/dot_config/i3/config.tmpl`.
- **Files**: `scripts/install.sh`, `scripts/beam-toggle.sh`, `README.md`, `/home/kevin/linux-config/dot_config/i3/config.tmpl`. Forbidden: all other files (especially unrelated dirty files in `/home/kevin/linux-config`).
- **Contract**:
  - `scripts/install.sh` (`--help`, `--dry-run`):
    - Builds `blood build beam.main --release -o ./beam`.
    - Copies `./beam` to `~/.local/bin/beam` (`install -m 0755`).
    - Copies `scripts/beam-toggle.sh` to `~/.local/bin/beam-toggle` (`install -m 0755`).
    - If `~/.config/beam/beam.conf` does not exist, generates it from defaults matching Kevin's `picom.conf` and validates with `beam --check-config ~/.config/beam/beam.conf`.
  - `scripts/beam-toggle.sh` (`--help`, `beam`, `picom`, `status`, default toggles):
    - Cleanly stops running `beam`/`picom` (`pkill -TERM -x`), waits up to 2s, starts the target compositor detached (`setsid`).
  - `README.md`: concise feature table, CLI flags, `beam.conf` reference, picom migration table, `Xvfb` e2e commands, `beam-toggle` usage.
  - `/home/kevin/linux-config/dot_config/i3/config.tmpl`: change ONLY line 13 from `exec compton` to `exec --no-startup-id ~/.local/bin/beam --daemon` (keep `picom` installed so `beam-toggle picom` works immediately). Commit ONLY `dot_config/i3/config.tmpl` inside `/home/kevin/linux-config` (do NOT push; leave pre-existing dirty files untouched).
- **Steps**:
  1. Write `scripts/install.sh`, `scripts/beam-toggle.sh`, `README.md`.
  2. Update line 13 of `/home/kevin/linux-config/dot_config/i3/config.tmpl`.
  3. Run `bash scripts/install.sh && command -v beam && beam --version && beam --check-config ~/.config/beam/beam.conf`.
  4. Commit the 3 repo files in `/home/kevin/coding/blood/beam`, and commit ONLY `dot_config/i3/config.tmpl` in `/home/kevin/linux-config`. Do NOT push either repo. Do NOT restart the live i3 session or launch `beam` on `:1` (ask user first).
- **RED then GREEN**: n/a; install + `--check-config` + `git diff` verify outcome.
- **Done-check**: `bash scripts/install.sh && command -v beam && beam --version && beam --check-config ~/.config/beam/beam.conf` exits `0`.
- **Commit**: `feat: install beam, add toggle script, README, and wire i3 startup` (and in `linux-config`: `feat(i3): start beam compositor instead of missing compton`).
- **Report**: status, files (both repos), commands with exit codes, risks.

---

## Worker prompt

Saved prompt template: [`prompts/beam-cards.md`](../prompts/beam-cards.md) (contains only the compiled prompt; variables below fill it per card).

### Target

Compile one reusable worker prompt for executing cards of `plans/beam-compositor.md` with `opendesign/deepseek-v4.1-flash-eco` workers:

- Expert gap: Blood 0.0.23 FFI/ABI traps (`XWindowAttributes` 136B, `XEvent` byte offsets, missing `libXpresent`/`libconfig`/`libev`/`pcre2`, `@c_fn` X error handler so vanished windows do not abort) are pre-measured in the plan so workers never guess offsets or install deps.
- Raw material: `plans/beam-compositor.md`, `blood guide language|ffi|traps`, and `/home/kevin/coding/blood/burst/x11.blood`.
- Methods/tools: RED->GREEN `blood test <file> --engine vm`, `blood check`, `blood build beam.main -o ./beam`, `Xvfb` `:98`/`:99` e2e scripts with `xwd` pixel assertions.
- Outside judge: each card's deterministic `done_check` command rerun by the orchestrator, plus `git show --stat HEAD` scope check.

### Success Criteria

Defined per card in the Shard table and each card's `Done-check` above (not duplicated here).

### External Context

Defined per card in each card's `Files` and `Forbidden` fields above, plus `plans/beam-compositor.md` (not duplicated here).

### Optimized Prompt

See [`prompts/beam-cards.md`](../prompts/beam-cards.md).

Card variable values:

| Card | `card_id` | `owned_files` | `forbidden_files` | `test_cmd` | `done_check` | `commit_subject` |
|---|---|---|---|---|---|---|
| 1 | `scaffold` | `package.blood .gitignore types.blood main.blood` | `plans/ prompts/` | `` | `blood check` | `chore: scaffold beam package and shared types` |
| 2 | `geom` | `geom.blood geom_tests.blood` | `package.blood types.blood main.blood plans/ prompts/` | `blood test geom_tests.blood --engine vm` | `blood check && blood test geom_tests.blood --engine vm` | `feat(geom): add rect, damage, blur, shadow, corner mask, and fade math` |
| 3 | `config` | `config.blood config_tests.blood` | `package.blood types.blood main.blood plans/ prompts/` | `blood test config_tests.blood --engine vm` | `blood check && blood test config_tests.blood --engine vm` | `feat(config): add zero-dep beam.conf parser and rule matcher` |
| 4 | `x11-bindings` | `x11.blood x11_tests.blood` | `package.blood types.blood main.blood plans/ prompts/` | `blood test x11_tests.blood --engine vm` | `blood check && blood test x11_tests.blood --engine vm` | `feat(x11): add verified composite/damage/fixes/render/randr bindings` |
| 5 | `gl-bindings` | `gl.blood gl_tests.blood` | `package.blood types.blood main.blood plans/ prompts/` | `blood test gl_tests.blood --engine vm` | `blood check && blood test gl_tests.blood --engine vm` | `feat(gl): add GLX/EGL/GL bindings and compositor GLSL shaders` |
| 6 | `wm-state` | `wm.blood wm_tests.blood` | `package.blood types.blood geom.blood config.blood main.blood plans/ prompts/` | `blood test wm_tests.blood --engine vm` | `blood check && blood test wm_tests.blood --engine vm` | `feat(wm): add stacking registry, rule/wintype evaluator, and fade ticker` |
| 7 | `xrender-backend` | `backend_xrender.blood` | `x11.blood gl.blood geom.blood wm.blood config.blood types.blood main.blood plans/ prompts/` | `` | `blood check` | `feat(xrender): implement damage-driven XRender compositor backend` |
| 8 | `gl-backend` | `backend_gl.blood` | `x11.blood gl.blood geom.blood wm.blood config.blood types.blood main.blood plans/ prompts/` | `` | `blood check` | `feat(gl): implement GLX/EGL compositor backend with blur and corner shaders` |
| 9 | `cli-loop` | `main.blood scripts/e2e-xrender.sh` | `x11.blood gl.blood geom.blood wm.blood config.blood types.blood backend_xrender.blood backend_gl.blood plans/ prompts/` | `` | `blood check && blood build beam.main -o ./beam && bash scripts/e2e-xrender.sh` | `feat: add CLI, SIGHUP reload, poll event loop, and XRender e2e` |
| 10 | `gl-e2e-bench` | `scripts/e2e-gl.sh scripts/bench-compare.py` | `*.blood package.blood plans/ prompts/` | `` | `bash scripts/e2e-gl.sh && python3 scripts/bench-compare.py --dry-run` | `test: add GLX/EGL e2e test and beam vs picom benchmark script` |
| 11 | `install-wire` | `scripts/install.sh scripts/beam-toggle.sh README.md /home/kevin/linux-config/dot_config/i3/config.tmpl` | `*.blood package.blood scripts/e2e-*.sh plans/ prompts/` | `` | `bash scripts/install.sh && command -v beam && beam --version && beam --check-config ~/.config/beam/beam.conf` | `feat: install beam, add toggle script, README, and wire i3 startup` |

Shared values for all rows: `repo_root = /home/kevin/coding/blood/beam`, `plan_path = plans/beam-compositor.md`.

### Adapter Notes

- Model: `opendesign/deepseek-v4.1-flash-eco` (1214 worker default from `plan/SKILL.md`).
- One shared prompt template in `prompts/beam-cards.md`, eleven variable rows above.
- Format uses XML-style section markers (`<role>`, `<goal>`, `<context>`, `<tool_policy>`, `<workflow>`, `<constraints>`, `<output_format>`) so instructions, variables, and rules stay separated.

### Eval Set

- **Executed during planning**: `gcc` ABI offset/size probe (exit 0), `nm -D` GLX/GL/EGL symbol check (exit 0), `pkg-config --modversion` check (exit 0), `blood test -h` and `blood build -h` (exit 0), `~/linux-config/dot_config/i3/config.tmpl` inspection (exit 0).
- **Prepared (not yet executed)**: each card's `done_check` rerun by orchestrator in a fresh shell; `scripts/e2e-xrender.sh` and `scripts/e2e-gl.sh` verify `_NET_WM_CM_S0` ownership, non-blank `xwd` pixels, and `SIGTERM` exit 0; orchestrator rejects diffs touching `forbidden_files`.

### Optimization Log

- Depth tweaks applied: embedded exact `gcc`-verified struct sizes/offsets and constants (eliminates guessing ABI layouts); separated pure testable modules (`geom`, `config`, `wm`) from X11/GL side effects; explicit `@c_fn` X error handler rule; explicit `Xvfb` `:98`/`:99` isolation from live `:1`; explicit `linux-config` dirty-file guard; `scaffold` includes a minimal `main.blood` stub so `blood check` passes from card 1 onward.
- Skipped: bespoke prompt per card (one reusable template with `{{variables}}`); `libconfig` compatibility parser (rejected by user in favor of simple `beam.conf`).
- Rejected scope growth: Wayland, D-Bus IPC, `pcre2` regex rules, `libXpresent` (header absent), installing system packages.

### Residual Risks

- `Xvfb` software GLX (`LIBGL_ALWAYS_SOFTWARE=1`) can behave differently from hardware GPU drivers on `DISPLAY=:1`; users should run `beam-toggle beam` manually after `install-wire` and verify multi-monitor DP-2/DVI-D-0/HDMI-0 rendering before relying on it at boot.
- `egl` backend lacks `EGL_KHR_image_base` / dma-buf zero-copy binding in v1; if `--backend egl` cannot bind X11 pixmaps directly on a driver, `auto` falls back cleanly to `glx` then `xrender`.
- `XRender` 3x3box blur uses MIT-SHM readback/upload, which is fast on small regions but heavier than Dual-Kawase GLX FBO blur on 4K translucent windows.
- `install-wire` touches two Git repos (`/home/kevin/coding/blood/beam` and `/home/kevin/linux-config`); workers must not push either or touch unrelated dirty files in `linux-config`.
