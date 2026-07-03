/**
 * BeatFlow Music Player Application Logic
 * Implements HTML5 Audio API, State Management, Local Storage,
 * Search, Favorites, Categories, Lyrics Sync, and Animations.
 */

// ==========================================================================
// 1. Song Metadata
// ==========================================================================
const songs = [
  {
    id: "song1",
    title: "Lost in the City",
    artist: "SoundHelix",
    album: "Algorithmic Vibes",
    year: 2024,
    category: "Lo-Fi",
    audioSrc: "music/song1.mp3",
    coverSrc: "images/cover1.jpg",
    lyricsSrc: "lyrics/song1.txt",
    duration: "06:12"
  },
  {
    id: "song2",
    title: "Midnight Breeze",
    artist: "SoundHelix",
    album: "Digital Nights",
    year: 2023,
    category: "Jazz",
    audioSrc: "music/song2.mp3",
    coverSrc: "images/cover2.jpg",
    lyricsSrc: "lyrics/song2.txt",
    duration: "07:05"
  },
  {
    id: "song3",
    title: "Golden Hour",
    artist: "SoundHelix",
    album: "Sunset Glow",
    year: 2025,
    category: "Pop",
    audioSrc: "music/song3.mp3",
    coverSrc: "images/cover3.jpg",
    lyricsSrc: "lyrics/song3.txt",
    duration: "05:44"
  },
  {
    id: "song4",
    title: "Neon Horizon",
    artist: "SoundHelix",
    album: "Retro Wave",
    year: 2026,
    category: "Rock",
    audioSrc: "music/song4.mp3",
    coverSrc: "images/cover4.jpg",
    lyricsSrc: "lyrics/song4.txt",
    duration: "05:02"
  }
];

// Available categories for display and filter
const categories = [
  { name: "Pop", emoji: "🎵", color: "linear-gradient(135deg, #ec4899, #f43f5e)" },
  { name: "Rock", emoji: "🎸", color: "linear-gradient(135deg, #ef4444, #b91c1c)" },
  { name: "Hip-Hop", emoji: "🎤", color: "linear-gradient(135deg, #10b981, #047857)" },
  { name: "Classical", emoji: "🎻", color: "linear-gradient(135deg, #f59e0b, #d97706)" },
  { name: "Lo-Fi", emoji: "☕", color: "linear-gradient(135deg, #8b5cf6, #6d28d9)" },
  { name: "Jazz", emoji: "🎷", color: "linear-gradient(135deg, #06b6d4, #0891b2)" },
  { name: "EDM", emoji: "⚡", color: "linear-gradient(135deg, #ec4899, #8b5cf6)" }
];

// ==========================================================================
// 2. Global State Object
// ==========================================================================
const state = {
  currentTrackIndex: 0,
  isPlaying: false,
  isMuted: false,
  volume: 0.8,
  repeatMode: "all", // "all", "one", "none"
  shuffleMode: false,
  favorites: [], // list of song IDs
  recentlyPlayed: [], // list of objects: { id, time }
  activeCategoryFilter: null,
  activeSearchQuery: "",
  parsedLyrics: [],
  currentLyricsIndex: -1,
  isDraggingSeek: false
};

// HTML5 Audio instance
const audio = new Audio();

// Save state constants
const STORAGE_KEYS = {
  theme: "music_player_theme",
  favorites: "music_player_favorites",
  volume: "music_player_volume",
  repeat: "music_player_repeat",
  shuffle: "music_player_shuffle",
  lastPlayed: "music_player_last_played",
  playbackTime: "music_player_playback_time"
};

// ==========================================================================
// 3. DOM Elements Setup
// ==========================================================================
const els = {
  // Player Left
  playerCover: document.getElementById("player-cover"),
  playerTitle: document.getElementById("player-title"),
  playerArtist: document.getElementById("player-artist"),
  playerFavBtn: document.getElementById("player-fav-btn"),
  playerEq: document.getElementById("player-eq"),

  // Player Center
  btnShuffle: document.getElementById("control-shuffle"),
  btnPrev: document.getElementById("control-prev"),
  btnPlayPause: document.getElementById("control-play-pause"),
  btnNext: document.getElementById("control-next"),
  btnRepeat: document.getElementById("control-repeat"),
  repeatBadge: document.getElementById("repeat-badge"),
  currentTime: document.getElementById("current-time"),
  totalDuration: document.getElementById("total-duration"),
  seekBarWrapper: document.getElementById("seek-bar-wrapper"),
  seekBar: document.getElementById("seek-bar"),
  seekBarProgress: document.getElementById("seek-bar-progress"),
  seekBarHandle: document.getElementById("seek-bar-handle"),

  // Player Right
  btnRestart: document.getElementById("control-restart"),
  btnMute: document.getElementById("volume-mute-btn"),
  volumeIcon: document.getElementById("volume-icon"),
  volumeSlider: document.getElementById("volume-slider"),
  btnLyricsToggle: document.getElementById("lyrics-toggle-btn"),

  // Playlist & Lists
  playlistTbody: document.getElementById("playlist-tbody"),
  favBadge: document.getElementById("fav-badge"),
  categoriesGrid: document.getElementById("categories-grid"),
  sidebarCategories: document.getElementById("sidebar-categories"),
  albumsGrid: document.getElementById("albums-grid"),
  recentlyPlayedList: document.getElementById("recently-played-list"),
  favoritesList: document.getElementById("favorites-list"),
  tracklistTitle: document.getElementById("tracklist-title"),
  tracklistCount: document.getElementById("tracklist-info-count"),
  clearCatFilterBtn: document.getElementById("clear-category-filter"),
  heroPlayBtn: document.getElementById("hero-play-btn"),

  // Search & Navigation
  searchInput: document.getElementById("search-input"),
  searchClearBtn: document.getElementById("search-clear-btn"),
  navHome: document.getElementById("nav-home"),
  navSearchLink: document.getElementById("nav-search-link"),
  navFavoritesLink: document.getElementById("nav-favorites-link"),

  // Overlays & Panels
  loadingOverlay: document.getElementById("loading-overlay"),
  lyricsPanel: document.getElementById("lyrics-panel"),
  closeLyricsBtn: document.getElementById("close-lyrics-btn"),
  lyricsTrackCover: document.getElementById("lyrics-track-cover"),
  lyricsTrackTitle: document.getElementById("lyrics-track-title"),
  lyricsTrackArtist: document.getElementById("lyrics-track-artist"),
  lyricsContent: document.getElementById("lyrics-content"),
  toastContainer: document.getElementById("toast-container"),
  themeToggle: document.getElementById("theme-toggle"),

  // Keyboard Helpers
  kbdBtn: document.getElementById("kbd-btn"),
  kbdModal: document.getElementById("kbd-modal"),
  kbdModalClose: document.getElementById("kbd-modal-close")
};

// ==========================================================================
// 4. Initialisation & Local Storage Loading
// ==========================================================================
function init() {
  loadLocalStorage();
  renderCategories();
  renderFeaturedAlbums();
  renderPlaylist();
  updateFavoritesUI();
  setupAudioListeners();
  setupUIEventListeners();
  setupKeyboardShortcuts();
  setupScrollAnimations();
  
  // Load last played track
  loadTrack(state.currentTrackIndex, false);
  
  // Restore volume slider value
  els.volumeSlider.value = state.isMuted ? 0 : state.volume;
  audio.volume = state.isMuted ? 0 : state.volume;
  updateVolumeIcon();

  // Restore playback time if saved
  const savedTime = localStorage.getItem(STORAGE_KEYS.playbackTime);
  if (savedTime) {
    audio.currentTime = parseFloat(savedTime);
    els.currentTime.textContent = formatTime(audio.currentTime);
  }

  // Init Lucide icons
  lucide.createIcons();
  
  // Trigger initial scroll animation observer check
  setTimeout(triggerScrollAnimations, 100);
}

function loadLocalStorage() {
  // Theme
  const theme = localStorage.getItem(STORAGE_KEYS.theme) || "dark";
  document.documentElement.setAttribute("data-theme", theme);
  updateThemeIcon(theme);

  // Volume
  const volume = localStorage.getItem(STORAGE_KEYS.volume);
  if (volume) state.volume = parseFloat(volume);

  // Favorites
  const favs = localStorage.getItem(STORAGE_KEYS.favorites);
  if (favs) {
    try {
      state.favorites = JSON.parse(favs);
    } catch(e) {
      state.favorites = [];
    }
  }

  // Shuffle Mode
  const shuffle = localStorage.getItem(STORAGE_KEYS.shuffle);
  if (shuffle) {
    state.shuffleMode = shuffle === "true";
    if (state.shuffleMode) els.btnShuffle.classList.add("active");
  }

  // Repeat Mode
  const repeat = localStorage.getItem(STORAGE_KEYS.repeat);
  if (repeat) {
    state.repeatMode = repeat;
    updateRepeatUI();
  }

  // Last Played track index
  const lastPlayedId = localStorage.getItem(STORAGE_KEYS.lastPlayed);
  if (lastPlayedId) {
    const idx = songs.findIndex(s => s.id === lastPlayedId);
    if (idx !== -1) state.currentTrackIndex = idx;
  }

  // Recently played
  const recents = localStorage.getItem("music_player_recents");
  if (recents) {
    try {
      state.recentlyPlayed = JSON.parse(recents);
    } catch(e) {
      state.recentlyPlayed = [];
    }
  }
}

// ==========================================================================
// 5. Track Management (Load, Play, Pause, Next, Prev)
// ==========================================================================
function loadTrack(index, playAfterLoad = true) {
  if (index < 0 || index >= songs.length) return;
  
  state.currentTrackIndex = index;
  const song = songs[index];
  
  // Update state
  localStorage.setItem(STORAGE_KEYS.lastPlayed, song.id);
  
  // Update audio source
  showLoader(true);
  audio.src = song.audioSrc;
  
  // Load track info
  els.playerTitle.textContent = song.title;
  els.playerArtist.textContent = song.artist;
  els.playerCover.src = song.coverSrc;
  
  // Set fav button state
  if (state.favorites.includes(song.id)) {
    els.playerFavBtn.classList.add("active");
  } else {
    els.playerFavBtn.classList.remove("active");
  }
  
  // Load lyrics text
  loadLyrics(song.lyricsSrc, song);
  
  // Refresh playlist table highlight
  updatePlaylistHighlight();
  
  if (playAfterLoad) {
    audio.play().then(() => {
      state.isPlaying = true;
      updatePlayPauseButton();
      showToast(`Now Playing: ${song.title}`, 'info');
      addToRecentlyPlayed(song.id);
    }).catch(err => {
      console.error("Playback failed: ", err);
      showToast("Error loading audio file", "info");
      showLoader(false);
    });
  } else {
    state.isPlaying = false;
    updatePlayPauseButton();
    showLoader(false);
  }
}

function playTrack() {
  if (audio.src === "") {
    loadTrack(state.currentTrackIndex, true);
    return;
  }
  audio.play();
  state.isPlaying = true;
  updatePlayPauseButton();
  addToRecentlyPlayed(songs[state.currentTrackIndex].id);
  els.playerEq.classList.add("playing");
}

function pauseTrack() {
  audio.pause();
  state.isPlaying = false;
  updatePlayPauseButton();
  els.playerEq.classList.remove("playing");
}

function togglePlayPause() {
  if (state.isPlaying) {
    pauseTrack();
  } else {
    playTrack();
  }
}

function nextTrack() {
  if (state.shuffleMode) {
    playRandomTrack();
  } else {
    let nextIndex = state.currentTrackIndex + 1;
    if (nextIndex >= songs.length) {
      if (state.repeatMode === "all") {
        nextIndex = 0;
      } else {
        // Stop playing
        pauseTrack();
        audio.currentTime = 0;
        return;
      }
    }
    loadTrack(nextIndex, true);
  }
}

function prevTrack() {
  // If track has been playing for more than 3s, restart it
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    playTrack();
    showToast("Restarted current track", "info");
  } else {
    if (state.shuffleMode) {
      playRandomTrack();
    } else {
      let prevIndex = state.currentTrackIndex - 1;
      if (prevIndex < 0) {
        if (state.repeatMode === "all") {
          prevIndex = songs.length - 1;
        } else {
          prevIndex = 0;
        }
      }
      loadTrack(prevIndex, true);
    }
  }
}

function playRandomTrack() {
  const randomIndex = Math.floor(Math.random() * songs.length);
  loadTrack(randomIndex, true);
}

function restartTrack() {
  audio.currentTime = 0;
  playTrack();
  showToast("Restarted current track", "info");
}

// ==========================================================================
// 6. Favorites Management
// ==========================================================================
function toggleFavorite(songId) {
  const idx = state.favorites.indexOf(songId);
  const song = songs.find(s => s.id === songId);
  
  if (idx !== -1) {
    state.favorites.splice(idx, 1);
    showToast(`Removed from Favorites: ${song.title}`, 'info');
  } else {
    state.favorites.push(songId);
    showToast(`Added to Favorites ❤️: ${song.title}`, 'fav');
  }
  
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(state.favorites));
  updateFavoritesUI();
  updatePlaylistRowsFavState();
  
  // If the toggled song is the current song, update the player bar button
  if (songs[state.currentTrackIndex].id === songId) {
    if (state.favorites.includes(songId)) {
      els.playerFavBtn.classList.add("active");
    } else {
      els.playerFavBtn.classList.remove("active");
    }
  }
}

// Render favorites visual
function updateFavoritesUI() {
  els.favBadge.textContent = state.favorites.length;
  
  // Render favorites list
  els.favoritesList.innerHTML = "";
  
  if (state.favorites.length === 0) {
    els.favoritesList.innerHTML = '<div class="empty-state">No favorite songs added yet.</div>';
    return;
  }
  
  state.favorites.forEach(id => {
    const song = songs.find(s => s.id === id);
    if (!song) return;
    
    const div = document.createElement("div");
    div.className = "recent-item";
    div.innerHTML = `
      <img src="${song.coverSrc}" alt="${song.title}" class="recent-cover">
      <div class="recent-info">
        <h4 class="recent-title">${song.title}</h4>
        <p class="recent-artist">${song.artist}</p>
      </div>
      <button class="recent-play-btn" data-id="${song.id}">
        <i data-lucide="play"></i>
      </button>
    `;
    
    div.querySelector(".recent-play-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      const sIndex = songs.findIndex(s => s.id === song.id);
      loadTrack(sIndex, true);
    });
    
    div.addEventListener("click", () => {
      const sIndex = songs.findIndex(s => s.id === song.id);
      loadTrack(sIndex, true);
    });
    
    els.favoritesList.appendChild(div);
  });
  
  lucide.createIcons();
}

function updatePlaylistRowsFavState() {
  const rows = els.playlistTbody.querySelectorAll("tr");
  rows.forEach(row => {
    const sId = row.getAttribute("data-id");
    const heart = row.querySelector(".fav-btn");
    if (heart) {
      if (state.favorites.includes(sId)) {
        heart.classList.add("active");
      } else {
        heart.classList.remove("active");
      }
    }
  });
}

// ==========================================================================
// 7. Recently Played Management
// ==========================================================================
function addToRecentlyPlayed(songId) {
  const now = new Date().getTime();
  
  // Remove duplicate if exists
  state.recentlyPlayed = state.recentlyPlayed.filter(item => item.id !== songId);
  
  // Insert at top
  state.recentlyPlayed.unshift({ id: songId, time: now });
  
  // Limit to 5
  if (state.recentlyPlayed.length > 5) {
    state.recentlyPlayed.pop();
  }
  
  localStorage.setItem("music_player_recents", JSON.stringify(state.recentlyPlayed));
  renderRecentlyPlayed();
}

function renderRecentlyPlayed() {
  els.recentlyPlayedList.innerHTML = "";
  
  if (state.recentlyPlayed.length === 0) {
    els.recentlyPlayedList.innerHTML = '<div class="empty-state">No songs played recently.</div>';
    return;
  }
  
  state.recentlyPlayed.forEach(item => {
    const song = songs.find(s => s.id === item.id);
    if (!song) return;
    
    const div = document.createElement("div");
    div.className = "recent-item";
    
    // Calculate time elapsed
    const elapsed = Math.round((new Date().getTime() - item.time) / 1000 / 60); // minutes
    let timeStr = "Just now";
    if (elapsed > 0 && elapsed < 60) {
      timeStr = `${elapsed}m ago`;
    } else if (elapsed >= 60) {
      const hours = Math.floor(elapsed / 60);
      timeStr = `${hours}h ago`;
    }
    
    div.innerHTML = `
      <img src="${song.coverSrc}" alt="${song.title}" class="recent-cover">
      <div class="recent-info">
        <h4 class="recent-title">${song.title}</h4>
        <p class="recent-artist">${song.artist}</p>
      </div>
      <span class="recent-time">${timeStr}</span>
      <button class="recent-play-btn" data-id="${song.id}">
        <i data-lucide="play"></i>
      </button>
    `;
    
    div.querySelector(".recent-play-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      const sIndex = songs.findIndex(s => s.id === song.id);
      loadTrack(sIndex, true);
    });
    
    div.addEventListener("click", () => {
      const sIndex = songs.findIndex(s => s.id === song.id);
      loadTrack(sIndex, true);
    });
    
    els.recentlyPlayedList.appendChild(div);
  });
  
  lucide.createIcons();
}

// ==========================================================================
// 8. Lyrics Loader & Highlight Synchronization
// ==========================================================================
function loadLyrics(filePath, song) {
  els.lyricsTrackCover.src = song.coverSrc;
  els.lyricsTrackTitle.textContent = song.title;
  els.lyricsTrackArtist.textContent = song.artist;
  els.lyricsContent.innerHTML = '<p class="loading-text">Loading lyrics...</p>';
  
  state.parsedLyrics = [];
  state.currentLyricsIndex = -1;
  
  fetch(filePath)
    .then(response => {
      if (!response.ok) throw new Error("Lyrics unavailable");
      return response.text();
    })
    .then(text => {
      parseLyrics(text);
      renderLyrics();
    })
    .catch(err => {
      console.warn("Failed to load lyrics: ", err);
      els.lyricsContent.innerHTML = `
        <div class="empty-state">
          <i data-lucide="frown" style="margin-bottom: 8px;"></i>
          <p>Lyrics not available for this track.</p>
        </div>
      `;
      lucide.createIcons();
    });
}

function parseLyrics(text) {
  const lines = text.split("\n");
  const timeRegex = /\[(\d{2}):(\d{2})\](.*)/;
  
  lines.forEach(line => {
    line = line.trim();
    if (!line) return;
    
    const match = timeRegex.exec(line);
    if (match) {
      const minutes = parseInt(match[1]);
      const seconds = parseInt(match[2]);
      const content = match[3].trim();
      const totalSeconds = (minutes * 60) + seconds;
      
      state.parsedLyrics.push({
        time: totalSeconds,
        text: content,
        isHeader: content.startsWith("(") && content.endsWith(")")
      });
    } else {
      state.parsedLyrics.push({
        time: -1,
        text: line,
        isHeader: true
      });
    }
  });
  
  state.parsedLyrics.sort((a, b) => a.time - b.time);
}

function renderLyrics() {
  els.lyricsContent.innerHTML = "";
  
  if (state.parsedLyrics.length === 0) {
    els.lyricsContent.innerHTML = '<div class="empty-state">No lyrics content.</div>';
    return;
  }
  
  state.parsedLyrics.forEach((line, index) => {
    const div = document.createElement("div");
    div.className = "lyrics-line";
    if (line.isHeader || line.time === -1) {
      div.classList.add("header-line");
    }
    div.textContent = line.text;
    div.setAttribute("data-index", index);
    
    if (line.time !== -1 && !line.isHeader) {
      div.addEventListener("click", () => {
        audio.currentTime = line.time;
        if (!state.isPlaying) playTrack();
      });
    }
    
    els.lyricsContent.appendChild(div);
  });
}

function syncLyricsWithTime(currentTime) {
  if (state.parsedLyrics.length === 0) return;
  
  let activeIndex = -1;
  for (let i = 0; i < state.parsedLyrics.length; i++) {
    if (state.parsedLyrics[i].time !== -1 && currentTime >= state.parsedLyrics[i].time) {
      activeIndex = i;
    }
  }
  
  if (activeIndex !== -1 && activeIndex !== state.currentLyricsIndex) {
    state.currentLyricsIndex = activeIndex;
    
    const lines = els.lyricsContent.querySelectorAll(".lyrics-line");
    lines.forEach(line => line.classList.remove("active"));
    
    const activeEl = els.lyricsContent.querySelector(`.lyrics-line[data-index="${activeIndex}"]`);
    if (activeEl) {
      activeEl.classList.add("active");
      
      activeEl.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }
}

// ==========================================================================
// 9. Render & Filtering Views (Playlist, Categories, Albums, Search)
// ==========================================================================
function renderPlaylist() {
  els.playlistTbody.innerHTML = "";
  
  let filtered = songs;
  
  if (state.activeCategoryFilter) {
    filtered = filtered.filter(s => s.category.toLowerCase() === state.activeCategoryFilter.toLowerCase());
  }
  
  if (state.activeSearchQuery) {
    const query = state.activeSearchQuery.toLowerCase();
    filtered = filtered.filter(s => 
      s.title.toLowerCase().includes(query) || 
      s.artist.toLowerCase().includes(query) || 
      s.album.toLowerCase().includes(query)
    );
  }
  
  els.tracklistCount.textContent = `${filtered.length} tracks found`;
  
  if (filtered.length === 0) {
    els.playlistTbody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state">
            <i data-lucide="music-off" style="margin-bottom: 8px;"></i>
            <p>No tracks found matching criteria.</p>
          </div>
        </td>
      </tr>
    `;
    lucide.createIcons();
    return;
  }
  
  filtered.forEach((song, idx) => {
    const songIndex = songs.findIndex(s => s.id === song.id);
    const row = document.createElement("tr");
    row.setAttribute("data-id", song.id);
    row.setAttribute("data-idx", songIndex);
    
    if (state.currentTrackIndex === songIndex) {
      row.className = "active-track";
    }
    
    const titleHtml = highlightText(song.title, state.activeSearchQuery);
    const artistHtml = highlightText(song.artist, state.activeSearchQuery);
    const albumHtml = highlightText(song.album, state.activeSearchQuery);
    
    const favClass = state.favorites.includes(song.id) ? "active" : "";
    
    row.innerHTML = `
      <td class="col-num">${idx + 1}</td>
      <td class="col-title">
        <div class="track-meta">
          <img src="${song.coverSrc}" alt="${song.title}" class="track-img">
          <div class="track-details">
            <span class="track-name">${titleHtml}</span>
            <span class="track-artist">${artistHtml}</span>
          </div>
        </div>
      </td>
      <td class="col-album">${albumHtml}</td>
      <td class="col-category">
        <span class="track-cat-pill">${song.category}</span>
      </td>
      <td class="col-fav">
        <button class="fav-btn ${favClass}" data-id="${song.id}" title="Toggle Favorite">
          <i data-lucide="heart"></i>
        </button>
      </td>
      <td class="col-duration">${song.duration}</td>
    `;
    
    row.addEventListener("click", (e) => {
      if (e.target.closest(".fav-btn")) return;
      loadTrack(songIndex, true);
    });
    
    row.querySelector(".fav-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(song.id);
    });
    
    els.playlistTbody.appendChild(row);
  });
  
  lucide.createIcons();
}

function updatePlaylistHighlight() {
  const rows = els.playlistTbody.querySelectorAll("tr");
  rows.forEach(row => {
    const idx = parseInt(row.getAttribute("data-idx"));
    if (idx === state.currentTrackIndex) {
      row.classList.add("active-track");
      row.querySelector(".col-num").innerHTML = '<i data-lucide="volume-2" class="playing-indicator-icon"></i>';
    } else {
      row.classList.remove("active-track");
      const siblingIndex = Array.from(row.parentNode.children).indexOf(row);
      row.querySelector(".col-num").textContent = siblingIndex + 1;
    }
  });
  
  lucide.createIcons();
}

function highlightText(text, query) {
  if (!query) return text;
  const regex = new RegExp(`(${escapeRegExp(query)})`, "gi");
  return text.replace(regex, '<span class="search-match-highlight">$1</span>');
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderCategories() {
  els.categoriesGrid.innerHTML = "";
  els.sidebarCategories.innerHTML = "";
  
  categories.forEach(cat => {
    // 1. Dashboard card
    const card = document.createElement("div");
    card.className = "category-card";
    card.style.background = cat.color;
    card.setAttribute("data-name", cat.name);
    if (state.activeCategoryFilter === cat.name) card.classList.add("active");
    
    card.innerHTML = `
      <span class="category-card-bg">${cat.emoji}</span>
      <span class="category-card-name">${cat.name}</span>
    `;
    
    card.addEventListener("click", () => {
      toggleCategoryFilter(cat.name);
    });
    
    els.categoriesGrid.appendChild(card);
    
    // 2. Sidebar link
    const link = document.createElement("a");
    link.href = "#";
    link.className = "category-nav-item";
    link.setAttribute("data-name", cat.name);
    if (state.activeCategoryFilter === cat.name) link.classList.add("active");
    
    link.innerHTML = `
      <span>${cat.emoji} &nbsp;${cat.name}</span>
      <i data-lucide="chevron-right" style="width:14px;height:14px;"></i>
    `;
    
    link.addEventListener("click", (e) => {
      e.preventDefault();
      toggleCategoryFilter(cat.name);
    });
    
    els.sidebarCategories.appendChild(link);
  });
  
  lucide.createIcons();
}

function toggleCategoryFilter(categoryName) {
  if (state.activeCategoryFilter === categoryName) {
    state.activeCategoryFilter = null;
    els.tracklistTitle.textContent = "All Songs";
    els.clearCatFilterBtn.style.display = "none";
    showToast("Cleared category filter", "info");
  } else {
    state.activeCategoryFilter = categoryName;
    els.tracklistTitle.textContent = `${categoryName} Tracks`;
    els.clearCatFilterBtn.style.display = "block";
    showToast(`Filtering category: ${categoryName}`, "info");
  }
  
  renderCategories();
  renderPlaylist();
}

function renderFeaturedAlbums() {
  els.albumsGrid.innerHTML = "";
  
  const uniqueAlbums = [];
  songs.forEach(song => {
    if (!uniqueAlbums.some(a => a.album === song.album)) {
      uniqueAlbums.push({
        id: song.id,
        album: song.album,
        artist: song.artist,
        year: song.year,
        coverSrc: song.coverSrc,
        songIndex: songs.findIndex(s => s.id === song.id)
      });
    }
  });
  
  uniqueAlbums.forEach(alb => {
    const card = document.createElement("div");
    card.className = "album-card zoom-in";
    card.innerHTML = `
      <div class="album-cover-wrapper">
        <img src="${alb.coverSrc}" alt="${alb.album}" class="album-cover-img">
        <div class="album-play-overlay">
          <button class="album-play-btn" title="Play Album Song">
            <i data-lucide="play"></i>
          </button>
        </div>
      </div>
      <div class="album-details">
        <h4 class="album-title">${alb.album}</h4>
        <p class="album-artist">${alb.artist}</p>
        <span class="album-year">${alb.year}</span>
      </div>
    `;
    
    card.addEventListener("click", () => {
      loadTrack(alb.songIndex, true);
    });
    
    els.albumsGrid.appendChild(card);
  });
  
  lucide.createIcons();
}

// ==========================================================================
// 10. UI Interaction & Control Listeners
// ==========================================================================
function setupUIEventListeners() {
  els.btnPlayPause.addEventListener("click", togglePlayPause);
  els.btnNext.addEventListener("click", nextTrack);
  els.btnPrev.addEventListener("click", prevTrack);
  els.btnRestart.addEventListener("click", restartTrack);
  
  els.btnShuffle.addEventListener("click", () => {
    state.shuffleMode = !state.shuffleMode;
    localStorage.setItem(STORAGE_KEYS.shuffle, state.shuffleMode);
    
    if (state.shuffleMode) {
      els.btnShuffle.classList.add("active");
      showToast("Shuffle Mode Enabled", "info");
    } else {
      els.btnShuffle.classList.remove("active");
      showToast("Shuffle Mode Disabled", "info");
    }
  });
  
  els.btnRepeat.addEventListener("click", () => {
    if (state.repeatMode === "all") {
      state.repeatMode = "one";
    } else if (state.repeatMode === "one") {
      state.repeatMode = "none";
    } else {
      state.repeatMode = "all";
    }
    
    localStorage.setItem(STORAGE_KEYS.repeat, state.repeatMode);
    updateRepeatUI();
    showToast(`Repeat Mode: ${state.repeatMode.toUpperCase()}`, "info");
  });

  els.volumeSlider.addEventListener("input", (e) => {
    state.volume = parseFloat(e.target.value);
    state.isMuted = state.volume === 0;
    audio.volume = state.volume;
    
    localStorage.setItem(STORAGE_KEYS.volume, state.volume);
    updateVolumeIcon();
  });
  
  els.btnMute.addEventListener("click", () => {
    state.isMuted = !state.isMuted;
    if (state.isMuted) {
      audio.volume = 0;
      els.volumeSlider.value = 0;
      showToast("Volume Muted", "info");
    } else {
      audio.volume = state.volume;
      els.volumeSlider.value = state.volume;
      showToast(`Volume: ${Math.round(state.volume * 100)}%`, "info");
    }
    updateVolumeIcon();
  });

  els.seekBarWrapper.addEventListener("click", seekAudio);
  setupSeekBarDragging();

  els.searchInput.addEventListener("input", (e) => {
    state.activeSearchQuery = e.target.value;
    if (state.activeSearchQuery) {
      els.searchClearBtn.style.display = "block";
    } else {
      els.searchClearBtn.style.display = "none";
    }
    renderPlaylist();
  });
  
  els.searchClearBtn.addEventListener("click", () => {
    els.searchInput.value = "";
    state.activeSearchQuery = "";
    els.searchClearBtn.style.display = "none";
    renderPlaylist();
    els.searchInput.focus();
  });

  els.clearCatFilterBtn.addEventListener("click", () => {
    state.activeCategoryFilter = null;
    els.tracklistTitle.textContent = "All Songs";
    els.clearCatFilterBtn.style.display = "none";
    renderCategories();
    renderPlaylist();
    showToast("Cleared category filter", "info");
  });

  els.playerFavBtn.addEventListener("click", () => {
    const currentSong = songs[state.currentTrackIndex];
    toggleFavorite(currentSong.id);
  });

  els.navHome.addEventListener("click", (e) => {
    e.preventDefault();
    clearAllFilters();
    document.querySelector(".content-scroll-container").scrollTo({ top: 0, behavior: 'smooth' });
    showToast("Navigated Home", "info");
  });

  els.navSearchLink.addEventListener("click", (e) => {
    e.preventDefault();
    els.searchInput.focus();
    showToast("Search Bar focused", "info");
  });

  els.navFavoritesLink.addEventListener("click", (e) => {
    e.preventDefault();
    toggleFavoritesFilter();
  });
  
  els.heroPlayBtn.addEventListener("click", () => {
    loadTrack(0, true);
  });

  els.btnLyricsToggle.addEventListener("click", toggleLyricsPanel);
  els.closeLyricsBtn.addEventListener("click", toggleLyricsPanel);

  els.kbdBtn.addEventListener("click", toggleKbdModal);
  els.kbdModalClose.addEventListener("click", toggleKbdModal);
  els.kbdModal.addEventListener("click", (e) => {
    if (e.target === els.kbdModal) toggleKbdModal();
  });

  els.themeToggle.addEventListener("click", toggleTheme);
}

function clearAllFilters() {
  state.activeCategoryFilter = null;
  state.activeSearchQuery = "";
  els.searchInput.value = "";
  els.searchClearBtn.style.display = "none";
  els.tracklistTitle.textContent = "All Songs";
  els.clearCatFilterBtn.style.display = "none";
  
  renderCategories();
  renderPlaylist();
}

function toggleFavoritesFilter() {
  if (els.tracklistTitle.textContent === "My Favorites") {
    clearAllFilters();
  } else {
    els.tracklistTitle.textContent = "My Favorites";
    els.playlistTbody.innerHTML = "";
    
    if (state.favorites.length === 0) {
      els.playlistTbody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="empty-state">
              <i data-lucide="heart" style="margin-bottom: 8px;"></i>
              <p>No favorites added yet.</p>
            </div>
          </td>
        </tr>
      `;
      lucide.createIcons();
      return;
    }
    
    state.favorites.forEach((id, idx) => {
      const song = songs.find(s => s.id === id);
      if (!song) return;
      const songIndex = songs.findIndex(s => s.id === song.id);
      
      const row = document.createElement("tr");
      row.setAttribute("data-id", song.id);
      row.setAttribute("data-idx", songIndex);
      if (state.currentTrackIndex === songIndex) row.className = "active-track";
      
      row.innerHTML = `
        <td class="col-num">${idx + 1}</td>
        <td class="col-title">
          <div class="track-meta">
            <img src="${song.coverSrc}" alt="${song.title}" class="track-img">
            <div class="track-details">
              <span class="track-name">${song.title}</span>
              <span class="track-artist">${song.artist}</span>
            </div>
          </div>
        </td>
        <td class="col-album">${song.album}</td>
        <td class="col-category">
          <span class="track-cat-pill">${song.category}</span>
        </td>
        <td class="col-fav">
          <button class="fav-btn active" data-id="${song.id}">
            <i data-lucide="heart"></i>
          </button>
        </td>
        <td class="col-duration">${song.duration}</td>
      `;
      
      row.addEventListener("click", (e) => {
        if (e.target.closest(".fav-btn")) return;
        loadTrack(songIndex, true);
      });
      
      row.querySelector(".fav-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(song.id);
        toggleFavoritesFilter();
      });
      
      els.playlistTbody.appendChild(row);
    });
    
    lucide.createIcons();
    showToast("Viewing Favorites list", "info");
  }
}

function seekAudio(e) {
  if (audio.duration) {
    const width = els.seekBarWrapper.clientWidth;
    const clickX = e.offsetX;
    const pct = clickX / width;
    
    audio.currentTime = pct * audio.duration;
    updateProgressBarUI(audio.currentTime, audio.duration);
  }
}

function setupSeekBarDragging() {
  let isMousedown = false;
  
  els.seekBarWrapper.addEventListener("mousedown", (e) => {
    isMousedown = true;
    state.isDraggingSeek = true;
    updateSeekFromDrag(e);
  });
  
  window.addEventListener("mousemove", (e) => {
    if (isMousedown) {
      updateSeekFromDrag(e);
    }
  });
  
  window.addEventListener("mouseup", () => {
    if (isMousedown) {
      isMousedown = false;
      state.isDraggingSeek = false;
      
      const pct = parseFloat(els.seekBarProgress.style.width) / 100;
      if (audio.duration) {
        audio.currentTime = pct * audio.duration;
      }
    }
  });
}

function updateSeekFromDrag(e) {
  const rect = els.seekBarWrapper.getBoundingClientRect();
  const width = rect.width;
  let clickX = e.clientX - rect.left;
  
  if (clickX < 0) clickX = 0;
  if (clickX > width) clickX = width;
  
  const pct = (clickX / width) * 100;
  els.seekBarProgress.style.width = `${pct}%`;
  els.seekBarHandle.style.left = `${pct}%`;
  
  if (audio.duration) {
    const targetTime = (clickX / width) * audio.duration;
    els.currentTime.textContent = formatTime(targetTime);
  }
}

function updateVolumeIcon() {
  let iconName = "volume-2";
  if (state.isMuted || state.volume === 0) {
    iconName = "volume-x";
  } else if (state.volume < 0.3) {
    iconName = "volume";
  } else if (state.volume < 0.7) {
    iconName = "volume-1";
  }
  
  els.volumeIcon.setAttribute("data-lucide", iconName);
  lucide.createIcons();
}

function updateRepeatUI() {
  els.btnRepeat.className = "control-btn";
  if (state.repeatMode === "all") {
    els.btnRepeat.classList.add("active");
    els.repeatBadge.textContent = "All";
    els.repeatBadge.style.display = "block";
  } else if (state.repeatMode === "one") {
    els.btnRepeat.classList.add("active");
    els.repeatBadge.textContent = "One";
    els.repeatBadge.style.display = "block";
  } else {
    els.repeatBadge.style.display = "none";
  }
}

function updatePlayPauseButton() {
  const playIcon = els.btnPlayPause.querySelector(".play-icon");
  const pauseIcon = els.btnPlayPause.querySelector(".pause-icon");
  
  if (state.isPlaying) {
    playIcon.style.display = "none";
    pauseIcon.style.display = "block";
    els.playerCover.classList.add("playing");
    els.playerEq.classList.add("playing");
  } else {
    playIcon.style.display = "block";
    pauseIcon.style.display = "none";
    els.playerCover.classList.remove("playing");
    els.playerEq.classList.remove("playing");
  }
}

function toggleLyricsPanel() {
  els.lyricsPanel.classList.toggle("open");
  els.btnLyricsToggle.classList.toggle("active");
}

function toggleKbdModal() {
  els.kbdModal.classList.toggle("open");
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  
  document.documentElement.setAttribute("data-theme", nextTheme);
  localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
  updateThemeIcon(nextTheme);
  showToast(`Switched to ${nextTheme === 'dark' ? 'Dark' : 'Light'} Mode`, "success");
}

function updateThemeIcon(theme) {
  // SVG toggled via css
}

// ==========================================================================
// 11. HTML5 Audio Element Event Bindings
// ==========================================================================
function setupAudioListeners() {
  audio.addEventListener("durationchange", () => {
    els.totalDuration.textContent = formatTime(audio.duration);
  });
  
  audio.addEventListener("timeupdate", () => {
    if (!state.isDraggingSeek) {
      updateProgressBarUI(audio.currentTime, audio.duration);
    }
    
    syncLyricsWithTime(audio.currentTime);
    
    if (Math.round(audio.currentTime) % 3 === 0) {
      localStorage.setItem(STORAGE_KEYS.playbackTime, audio.currentTime);
    }
  });
  
  audio.addEventListener("ended", () => {
    if (state.repeatMode === "one") {
      audio.currentTime = 0;
      playTrack();
    } else {
      nextTrack();
    }
  });
  
  audio.addEventListener("loadstart", () => {
    showLoader(true);
  });
  
  audio.addEventListener("waiting", () => {
    showLoader(true);
  });
  
  audio.addEventListener("canplay", () => {
    showLoader(false);
  });
  
  audio.addEventListener("playing", () => {
    showLoader(false);
  });
}

function updateProgressBarUI(currentTime, duration) {
  if (!duration) return;
  
  els.currentTime.textContent = formatTime(currentTime);
  
  const pct = (currentTime / duration) * 100;
  els.seekBarProgress.style.width = `${pct}%`;
  els.seekBarHandle.style.left = `${pct}%`;
}

function showLoader(show) {
  if (show) {
    els.loadingOverlay.classList.add("active");
  } else {
    els.loadingOverlay.classList.remove("active");
  }
}

function formatTime(secs) {
  if (isNaN(secs)) return "00:00";
  const minutes = Math.floor(secs / 60);
  const seconds = Math.floor(secs % 60);
  const formattedMins = minutes < 10 ? `0${minutes}` : minutes;
  const formattedSecs = seconds < 10 ? `0${seconds}` : seconds;
  return `${formattedMins}:${formattedSecs}`;
}

// ==========================================================================
// 12. Keyboard Shortcuts Binding
// ==========================================================================
function setupKeyboardShortcuts() {
  window.addEventListener("keydown", (e) => {
    if (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA") {
      return;
    }
    
    switch (e.code) {
      case "Space":
        e.preventDefault();
        togglePlayPause();
        break;
        
      case "ArrowLeft":
        e.preventDefault();
        prevTrack();
        break;
        
      case "ArrowRight":
        e.preventDefault();
        nextTrack();
        break;
        
      case "KeyM":
        e.preventDefault();
        els.btnMute.click();
        break;
        
      case "ArrowUp":
        e.preventDefault();
        adjustVolume(0.05);
        break;
        
      case "ArrowDown":
        e.preventDefault();
        adjustVolume(-0.05);
        break;
        
      case "KeyL":
        e.preventDefault();
        toggleLyricsPanel();
        break;
    }
  });
}

function adjustVolume(amount) {
  let newVol = state.volume + amount;
  if (newVol < 0) newVol = 0;
  if (newVol > 1) newVol = 1;
  
  state.volume = newVol;
  state.isMuted = newVol === 0;
  audio.volume = newVol;
  els.volumeSlider.value = newVol;
  updateVolumeIcon();
  
  showToast(`Volume: ${Math.round(newVol * 100)}%`, "info");
  localStorage.setItem(STORAGE_KEYS.volume, newVol);
}

// ==========================================================================
// 13. Toast Notifications System
// ==========================================================================
function showToast(message, type = 'info') {
  const toast = document.createElement("div");
  toast.className = `toast`;
  
  let iconName = "info";
  if (type === 'success') iconName = "check-circle";
  if (type === 'fav') iconName = "heart";
  
  toast.innerHTML = `
    <i data-lucide="${iconName}" class="toast-icon ${type}"></i>
    <span class="toast-message">${message}</span>
  `;
  
  els.toastContainer.appendChild(toast);
  lucide.createIcons();
  
  requestAnimationFrame(() => {
    toast.classList.add("show");
  });
  
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 3000);
}

// ==========================================================================
// 14. Scroll Animations (IntersectionObserver)
// ==========================================================================
let animationObserver;

function setupScrollAnimations() {
  const scrollElements = document.querySelectorAll(".fade-in, .slide-in, .zoom-in");
  
  const observerOptions = {
    root: document.querySelector(".content-scroll-container"),
    rootMargin: "0px",
    threshold: 0.1
  };
  
  animationObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate-visible");
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  scrollElements.forEach(el => {
    animationObserver.observe(el);
  });
}

function triggerScrollAnimations() {
  const scrollElements = document.querySelectorAll(".fade-in, .slide-in, .zoom-in");
  scrollElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      el.classList.add("animate-visible");
      if (animationObserver) animationObserver.unobserve(el);
    }
  });
}

window.addEventListener("DOMContentLoaded", init);
