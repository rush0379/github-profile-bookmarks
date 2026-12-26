// Select DOM elements once at startup
const searchForm = document.querySelector("#search-form");
const usernameInput = document.querySelector("#username-input");
const statusMessage = document.querySelector("#status-message");
const profileResult = document.querySelector("#profile-result");
const savedList = document.querySelector("#saved-list");

// Storage key constant so we never typo it between save and load
const STORAGE_KEY = "github-profile-bookmarks:saved";

// Read saved profiles safely from localStorage on page load
function loadSavedProfiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    // Fallback 1: Brand-new visitor who has never saved anything yet (raw is null)
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    // Guard against corrupted storage data that isn't an array
    // Fallback 2: Someone manually edited storage to a number or object like "123" or "{}" instead of an array
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Fallback 3: Corrupted JSON text (e.g., "{bad json") that makes JSON.parse() throw a SyntaxError
    return [];
  }
}

// Write the current savedProfiles array to localStorage as a JSON string
function persistSavedProfiles() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProfiles));
}

// Initialize app state from localStorage instead of an empty array
let savedProfiles = loadSavedProfiles();

// Helper to display status or error feedback cleanly
function showStatus(message, isError = false) {
  if (!statusMessage || !usernameInput) return;

  statusMessage.textContent = message;
  statusMessage.classList.remove("is-hidden");

  if (isError) {
    usernameInput.classList.add("is-error");
  } else {
    usernameInput.classList.remove("is-error");
  }
}

// Build and render the fetched GitHub profile card safely
function renderProfileCard(user) {
  if (!profileResult) return;

  const card = document.createElement("article");

  const avatar = document.createElement("img");
  avatar.src = user.avatar_url;
  avatar.alt = `${user.login}'s GitHub avatar`;
  avatar.width = 80;
  avatar.height = 80;

  const name = document.createElement("h3");
  // Fallback to login handle if the user hasn't set a display name
  name.textContent = user.name ?? user.login;

  const bio = document.createElement("p");
  bio.textContent = user.bio ?? "No bio provided.";

  const stats = document.createElement("p");
  stats.textContent = `Repos: ${user.public_repos} | Followers: ${user.followers}`;

  const profileLink = document.createElement("a");
  profileLink.href = user.html_url;
  profileLink.textContent = "View on GitHub";
  // Tells the browser to open the link in a new tab
  profileLink.target = "_blank";
  // Prevent tab-nabbing (noopener) and hide referrer URL (noreferrer) on external new-tab links
  profileLink.rel = "noopener noreferrer";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.textContent = "Save Profile";
  saveBtn.addEventListener("click", () => saveProfile(user));

  card.append(avatar, name, bio, stats, profileLink, " ", saveBtn);
  // Clears any previous search result and inserts the new card in one step
  profileResult.replaceChildren(card);
}

// Render all bookmarked developers inside #saved-list using a loop
function renderSavedList() {
  if (!savedList) return;

  const items = [];

  for (const profile of savedProfiles) {
    const li = document.createElement("li");

    const link = document.createElement("a");
    link.href = profile.html_url;
    link.textContent = `${profile.name} (@${profile.login})`;
    link.target = "_blank";
    // Prevent tab-nabbing (noopener) and hide referrer URL (noreferrer)
    link.rel = "noopener noreferrer";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    // Store the unique GitHub login on data-login so our click handler knows who to delete
    removeBtn.dataset.login = profile.login;

    li.append(link, " ", removeBtn);
    items.push(li);
  }

  savedList.replaceChildren(...items);
}

// Add a profile to savedProfiles (preventing duplicates)
function saveProfile(user) {
  const alreadySaved = savedProfiles.some((item) => item.login === user.login);

  if (alreadySaved) {
    showStatus(`"${user.login}" is already in your saved list.`, true);
    return;
  }

  // Pick only the properties we need instead of saving all 30+ GitHub API fields
  const lightweightProfile = {
    login: user.login,
    name: user.name ?? user.login,
    html_url: user.html_url,
  };

  // Non-mutating update: creates a new array with the new profile added
  savedProfiles = [...savedProfiles, lightweightProfile];
  persistSavedProfiles(); // Save updated list to browser storage
  renderSavedList();
  showStatus(`Saved "${user.login}" to bookmarks.`);
}

// Fetch live profile data from GitHub when the form is submitted
async function handleSearchSubmit(event) {
  // Prevent the browser from reloading the page on form submission
  event.preventDefault();

  if (!usernameInput || !searchForm) return;

  const username = usernameInput.value.trim();

  // Guard against whitespace-only submissions
  if (!username) {
    showStatus("Please enter a GitHub username.", true);
    return;
  }

  searchForm.classList.add("is-loading");
  showStatus(`Searching for "${username}"...`);

  try {
    // encodeURIComponent safely escapes spaces or special characters in the URL
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
    );

    // fetch() does not reject on HTTP 404/500 errors, so check response.ok manually
    if (!response.ok) {
      // Exit try block immediately on 404/API failure and jump to catch() so response.json() isn't called on bad data
      throw new Error(
        response.status === 404
          ? `User "${username}" not found.`
          : "GitHub API error.",
      );
    }

    const userData = await response.json();
    statusMessage?.classList.add("is-hidden");
    renderProfileCard(userData);
  } catch (error) {
    profileResult?.replaceChildren();
    showStatus(error.message, true);
  } finally {
    // Always re-enable the form whether the fetch succeeded or failed
    searchForm.classList.remove("is-loading");
  }
}

// Clear old error styling as soon as the user clicks or tabs back into the input
function handleInputFocus() {
  if (!usernameInput || !statusMessage) return;

  usernameInput.classList.remove("is-error");
  statusMessage.classList.add("is-hidden");
  statusMessage.textContent = "";
}

// Remove a profile when its "Remove" button is clicked (Event Delegation)
function handleSavedListClick(event) {
  // Check if the clicked element is a <button> with a data-login attribute
  if (!(event.target instanceof HTMLButtonElement)) return;

  const loginToRemove = event.target.dataset.login;
  if (!loginToRemove) return;

  // Non-mutating removal: keeps every profile except the matching login
  savedProfiles = savedProfiles.filter(
    (profile) => profile.login !== loginToRemove,
  );
  persistSavedProfiles(); // Update browser storage after removal
  renderSavedList();
}

// Attach listeners only if the elements exist in the DOM
searchForm?.addEventListener("submit", handleSearchSubmit);
usernameInput?.addEventListener("focus", handleInputFocus);
savedList?.addEventListener("click", handleSavedListClick);

// Render existing bookmarks from localStorage on initial page load
renderSavedList();
