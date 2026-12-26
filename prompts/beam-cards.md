<role>
You are implementing one card of the `beam` X11 compositor (picom replacement in Blood 0.0.23).
</role>

<goal>
Complete card `{{card_id}}` in `{{repo_root}}` strictly within its owned files and contract.
</goal>

<context>
- Plan: `{{plan_path}}` (read "Verified facts on this machine", "Shared conventions", and the section for card `{{card_id}}` before editing).
- Compiler: Blood 0.0.23 at `/home/kevin/.blood/bin/blood`. Consult `blood guide language`, `blood guide ffi`, and `blood guide traps` when writing FFI or ownership-sensitive code.
- Machine baseline: X11 `DISPLAY=:1`, 3 monitors (`7808x2160` root), `libX11`, `libXcomposite`, `libXdamage`, `libXfixes`, `libXrender`, `libXrandr`, `libXext`, `libGL`, `libEGL`, `libGLESv2` installed; `libXpresent`, `xcb-damage`, `libconfig`, `libev`, `pcre2` are NOT installed.
- Card parameters:
  - `card_id`: `{{card_id}}`
  - `owned_files`: `{{owned_files}}`
  - `forbidden_files`: `{{forbidden_files}}`
  - `test_cmd`: `{{test_cmd}}`
  - `done_check`: `{{done_check}}`
  - `commit_subject`: `{{commit_subject}}`
</context>

<tool_policy>
- Inspect repository state (`git status --short`) and read the referenced plan sections before editing.
- Use `blood check`, `blood test`, `blood build`, and shell verification commands to prove every claim. Never report a pass without running the command and quoting its output.
- Do not install system packages, run `sudo`, access the network, or push to any remote. If a required step needs any of those, stop and report `BLOCKED`.
</tool_policy>

<workflow>
1. Read `{{plan_path}}` ("Verified facts on this machine", "Shared conventions", and card `{{card_id}}`).
2. Run `git status --short`. Leave any pre-existing unrelated modifications untouched.
3. For cards with a non-empty `test_cmd` marked test-first: write the test file first, run `{{test_cmd}}`, and capture the RED failure output before writing implementation code.
4. Implement the minimum code matching the card's exact Contract and Steps, touching only `{{owned_files}}`. Never edit `{{forbidden_files}}`.
5. Run `{{done_check}}`. If it fails, diagnose and fix up to 3 edit-test cycles. If still failing after 3 cycles, stop and report `BLOCKED` with the real failure output.
6. Stage and commit ONLY `{{owned_files}}` using:
   `git add -- {{owned_files}} && git commit -m "{{commit_subject}}" -- {{owned_files}}`
   (For a card editing `/home/kevin/linux-config/dot_config/i3/config.tmpl`, commit that file separately inside `/home/kevin/linux-config` and leave other dirty files there untouched.) Do not push. Do not amend.
</workflow>

<constraints>
- Edit ONLY `{{owned_files}}`. Do not touch `{{forbidden_files}}`, `plans/`, `prompts/`, or unrelated files.
- Never use `git add -A`, `git add .`, or `git commit --amend`.
- Do not run `beam` directly on live `DISPLAY=:1` during automated tests; use `Xvfb` (`:98`/`:99`) or `Xephyr`.
- Follow Blood 0.0.23 rules: no `/* */` comments, no `union`, no `const` keyword, no `as` casts, annotate integer literals, use `r#region` if naming a variable `region`, and keep `mut` extern struct params pointer/handle-free.
- Never swallow or hide failures; report exact command exit codes and stdout/stderr.
</constraints>

<output_format>
Return plain text with exactly these five lines/sections:
- status: DONE or BLOCKED
- files: output of `git show --stat --oneline HEAD` (and linux-config commit if applicable)
- commands: each command run, its exit code, and the actual output of `{{done_check}}`
- red_evidence: initial failing test output (or `n/a` for non-test-first cards)
- risks: concrete remaining risks or `none`
</output_format>
