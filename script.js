"use strict";

// ======================================================
// SELECT ELEMENTS
// ======================================================

const bookmarkForm = document.getElementById("bookmarkForm");

const titleInput = document.getElementById("titleInput");
const urlInput = document.getElementById("urlInput");
const categoryInput = document.getElementById("categoryInput");
const tagsInput = document.getElementById("tagsInput");
const notesInput = document.getElementById("notesInput");
const searchInput = document.getElementById("searchInput");

const exportBtn = document.getElementById("exportBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

const totalCount = document.getElementById("totalCount");
const favoriteCount = document.getElementById("favoriteCount");
const categoryCount = document.getElementById("categoryCount");

const filterCategory = document.getElementById("filterCategory");
const favoritesFilterBtn = document.getElementById("favoritesFilterBtn");

const bookmarksGrid = document.getElementById("bookmarksGrid");

// ======================================================
// APP STATE
// ======================================================

let bookmarks = [];

let showOnlyFavorites = false;

// ======================================================
// LOCAL STORAGE
// ======================================================

function saveBookmarks() {
  localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
}

function loadBookmarks() {
  const storedBookmarks = localStorage.getItem("bookmarks");

  if (!storedBookmarks) return;

  bookmarks = JSON.parse(storedBookmarks);
}

// ======================================================
// CREATE BOOKMARK
// ======================================================

function createBookmark() {
  return {
    id: Date.now(),
    title: titleInput.value.trim(),
    url: urlInput.value.trim(),
    category: categoryInput.value,
    tags: tagsInput.value
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag !== ""),
    notes: notesInput.value.trim(),
    favorite: false,
    createdAt: new Date().toISOString(),
  };
}

// ======================================================
// FORM SUBMIT
// ======================================================

function handleAddBookmark(e) {
  e.preventDefault();

  const bookmark = createBookmark();

  if (bookmark.title === "" || bookmark.url === "") {
    alert("Please fill in title and URL.");
    return;
  }

  bookmarks.push(bookmark);

  saveBookmarks();
  renderBookmarks();

  bookmarkForm.reset();
}

// ======================================================
// DELETE BOOKMARK
// ======================================================

function deleteBookmark(id) {
  bookmarks = bookmarks.filter((bookmark) => bookmark.id !== id);

  saveBookmarks();
  renderBookmarks();
}

// ======================================================
// TOGGLE FAVORITE
// ======================================================

function toggleFavorite(id) {
  bookmarks = bookmarks.map((bookmark) => {
    if (bookmark.id === id) {
      return { ...bookmark, favorite: !bookmark.favorite };
    }

    return bookmark;
  });

  saveBookmarks();
  renderBookmarks();
}

// ======================================================
// FILTER DATA
// ======================================================

function getFilteredBookmarks() {
  let filtered = [...bookmarks];

  const searchValue = searchInput.value.toLowerCase().trim();

  if (searchValue !== "") {
    filtered = filtered.filter(
      (bookmark) =>
        bookmark.title.toLowerCase().includes(searchValue) ||
        bookmark.url.toLowerCase().includes(searchValue) ||
        bookmark.notes.toLowerCase().includes(searchValue) ||
        bookmark.tags.some((tag) => tag.toLowerCase().includes(searchValue)),
    );
  }

  if (filterCategory.value !== "all") {
    filtered = filtered.filter(
      (bookmark) => bookmark.category === filterCategory.value,
    );
  }

  if (showOnlyFavorites) {
    filtered = filtered.filter((bookmark) => bookmark.favorite);
  }

  return filtered;
}

// ======================================================
// RENDER BOOKMARKS
// ======================================================

function renderBookmarks() {
  const filteredBookmarks = getFilteredBookmarks();

  if (filteredBookmarks.length === 0) {
    bookmarksGrid.innerHTML = `
   <div class="empty-state">
    <h3>No bookmarks found</h3>
    <p>Add your first bookmark to get started.</p>
   </div>
    `;

    updateStats();
    return;
  }

  bookmarksGrid.innerHTML = filteredBookmarks
    .map(
      (bookmark) => `
      <article class="bookmark-card">

        <button
          class="favorite-btn ${bookmark.favorite ? "active" : ""}"
          onclick="toggleFavorite(${bookmark.id})"
        >
          ⭐
        </button>

        <h3>${bookmark.title}</h3>

        <a
          class="bookmark-url"
          href="${bookmark.url}"
          target="_blank"
        >
          ${bookmark.url}
        </a>

        <p class="bookmark-notes">
          ${bookmark.notes}
        </p>

        <span class="category-badge">
          ${bookmark.category}
        </span>

        <div class="tags">
          ${bookmark.tags
            .map((tag) => `<span class="tag">${tag}</span>`)
            .join("")}
        </div>

        <div class="card-actions">
          <button onclick="copyUrl('${bookmark.url}', this)">
            Copy
          </button>

          <button onclick="deleteBookmark(${bookmark.id})">
            Delete
          </button>
        </div>

      </article>
    `,
    )
    .join("");

  updateStats();
}

// ======================================================
// UPDATE STATS
// ======================================================

function updateStats() {
  totalCount.textContent = bookmarks.length;

  favoriteCount.textContent = bookmarks.filter(
    (bookmark) => bookmark.favorite,
  ).length;

  categoryCount.textContent = new Set(
    bookmarks.map((bookmark) => bookmark.category),
  ).size;
}

// ======================================================
// COPY URL
// ======================================================

function copyUrl(url, button) {
  navigator.clipboard.writeText(url);

  button.textContent = "Copied ✓";

  setTimeout(() => {
    button.textContent = "Copy";
  }, 1500);
}

// ======================================================
// EXPORT JSON
// ======================================================

function exportBookmarks() {
  const json = JSON.stringify(bookmarks, null, 2);

  const blob = new Blob([json], { type: "application/json" });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "bookmarks.json";

  link.click();

  URL.revokeObjectURL(url);
}

// ======================================================
// CLEAR ALL
// ======================================================

function clearAllBookmarks() {
  const confirmed = confirm("Are you sure you want to delete all bookmarks?");

  if (!confirmed) return;

  bookmarks = [];

  saveBookmarks();
  renderBookmarks();
}

// ======================================================
// EVENT LISTENERS
// ======================================================

bookmarkForm.addEventListener("submit", handleAddBookmark);

searchInput.addEventListener("input", renderBookmarks);

filterCategory.addEventListener("change", renderBookmarks);

exportBtn.addEventListener("click", exportBookmarks);

clearAllBtn.addEventListener("click", clearAllBookmarks);

favoritesFilterBtn.addEventListener("click", () => {
  showOnlyFavorites = !showOnlyFavorites;

  favoritesFilterBtn.classList.toggle("active", showOnlyFavorites);

  renderBookmarks();
});

// ======================================================
// INITIAL LOAD
// ======================================================

loadBookmarks();
renderBookmarks();
