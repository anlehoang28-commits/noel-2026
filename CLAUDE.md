# PROJECT RULES (TOKEN-SAVING & SMART CODING)

## 1. Token & Context Discipline
- **Search Before Read:** Never read full large files (`index.html`, `app.js`, `style.css`) blindly. Use `Grep` / `search_files` first to find exact lines, then read narrow ranges (max 80 lines).
- **Surgical Diffs Only:** Use `Edit` / `replace_in_file` with minimal diff blocks on existing files. Only write full files when creating brand-new files.
- **No Data/Binary Dumps:** Never read large `*.json` data backups, images, or dump full files in terminal (`cat`, `Get-Content`).
- **No Browser Subagent & Concise Replies:** Do not launch browser automation. Touch only target code; summarize changes in max 3 short bullet points.

## 2. Smart Web Engineering & Anti-Loop
- **Interface-First Alignment:** Keep HTML IDs, CSS classes, and JS selectors/functions synchronized across `index.html`, `style.css`, and `app.js` on the first pass.
- **Anti-Loop Circuit Breaker:** If an edit fails once, read ±25 lines around the target before retrying. If a command fails twice with the same error, stop immediately and explain the root cause.
- **Mobile-First & Safe Storage:** Guard optional DOM elements (`if (el)`). Always compress uploaded images via `<canvas>` before saving to `localStorage` or syncing to GitHub Gist.
- **Single Syntax Check:** Run `node --check app.js` once after JS changes and fix any error before finishing.
