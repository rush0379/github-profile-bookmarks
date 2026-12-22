// Select DOM elements once at startup
const searchForm = document.querySelector("#search-form");
const usernameInput = document.querySelector("#username-input");
const statusMessage = document.querySelector("#status-message");
const profileResult = document.querySelector("#profile-result");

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

  card.append(avatar, name, bio, stats, profileLink);
  // Clears any previous search result and inserts the new card in one step
  profileResult.replaceChildren(card);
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

// Attach listeners only if the elements exist in the DOM
searchForm?.addEventListener("submit", handleSearchSubmit);
usernameInput?.addEventListener("focus", handleInputFocus);
