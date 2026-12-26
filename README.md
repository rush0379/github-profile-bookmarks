# GitHub Profile Bookmarks

A lightweight web application for searching GitHub developer profiles via the GitHub REST API and bookmarking them locally in the browser. Built with vanilla HTML, CSS, and JavaScript.

## JavaScript Concepts Review Map

| Checkpoint Skill                                          | Where It Is Used in `app.js`                                                                                                                                                                       |
| :-------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Variables, loops, data types, conditionals, functions** | `const`/`let` declarations, `for (const profile of savedProfiles)`, booleans (`isError = false`), strings, `if` guards, `??` nullish coalescing, ternary `? :`, and named `function` declarations. |
| **Arrays, objects, and accessing their data**             | `savedProfiles` array of objects, dot notation (`user.avatar_url`, `profile.login`), non-mutating spread `[...savedProfiles, lightweightProfile]`, `.some()`, and `.filter()`.                     |
| **Select DOM elements**                                   | `document.querySelector()` for `#search-form`, `#username-input`, `#status-message`, `#profile-result`, and `#saved-list`.                                                                         |
| **Add event listeners (`click`, `focus`, `submit`)**      | `submit` on `searchForm`, `focus` on `usernameInput`, direct `click` on `saveBtn`, and delegated `click` on `savedList` (`handleRemoveClick`).                                                     |
| **Add and remove DOM elements**                           | `document.createElement()` (`article`, `img`, `h3`, `p`, `a`, `button`, `li`) paired with `.append()` and `.replaceChildren()`.                                                                    |
| **Add and remove classes from DOM elements**              | `classList.add()`, `classList.remove()`, and optional chaining (`statusMessage?.classList.add(...)`) for `.is-hidden`, `.is-error`, and `.is-loading`.                                             |
| **Make HTTP requests to external APIs (`fetch`)**         | `async`/`await` `fetch()` to GitHub's REST API with `encodeURIComponent()`, manual `response.ok` HTTP status checks, and `try`/`catch`/`finally`.                                                  |
| **Store data in browser `localStorage`**                  | `loadSavedProfiles()` (`getItem` + `JSON.parse` + `Array.isArray`) and `persistSavedProfiles()` (`setItem` + `JSON.stringify`).                                                                    |

## Project Structure

- `index.html` — Semantic HTML structure and accessible form/list containers
- `styles.css` — UI state classes (`.is-hidden`, `.is-error`, `.is-loading`)
- `app.js` — App state, GitHub API fetch, DOM rendering, and `localStorage` sync
- `README.md` — Project notes and concept reference

## Running Locally

Because `app.js` uses native ES modules (`type="module"`), run it with a local HTTP server instead of opening `index.html` via `file://`:

1. Start a local server in your project folder (`python -m http.server 8000`).
2. Open `http://localhost:8000` in your browser.
