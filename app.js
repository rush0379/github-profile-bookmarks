// Select DOM elements once at startup
const searchForm = document.querySelector("#search-form");
const usernameInput = document.querySelector("#username-input");
const statusMessage = document.querySelector("#status-message");

// Capture and validate the username before we wire up fetch() in Slice 2
function handleSearchSubmit(event) {
  // Prevent the browser from reloading the page on form submission
  event.preventDefault();

  if (!usernameInput || !statusMessage) return;

  const username = usernameInput.value.trim();

  // Guard against whitespace-only submissions
  if (!username) {
    usernameInput.classList.add("is-error");
    statusMessage.textContent = "Please enter a GitHub username.";
    statusMessage.classList.remove("is-hidden");
    return;
  }

  // Temporary verification output for Slice 1
  statusMessage.textContent = `Ready to fetch profile for "${username}"...`;
  statusMessage.classList.remove("is-hidden");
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
