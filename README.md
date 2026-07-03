# BeatFlow - Modern Music Player

BeatFlow is a modern, responsive, and highly interactive music player web application built using HTML, CSS, and vanilla JavaScript. It simulates the premium feel of major music streaming platforms (like Spotify, Apple Music, and Tidal) with a dark glassmorphic design, light/dark theme switcher, interactive equalizer visualizers, scroll animations, recently played queues, real-time lyrics syncing, and local storage caching.

## 🎵 Features

### 🎧 Audio Controls & Audio API
*   **Playback Core**: Play, pause, previous track, next track, restart song, auto-play next track.
*   **Playback Options**:
    *   **Shuffle**: Plays tracks in random order.
    *   **Repeat**: Cycle between *Repeat All*, *Repeat One*, and *No Repeat*.
*   **Progress Seek Bar**: Shows current playback progress, total track duration, and supports clicking or dragging the handle to seek.
*   **Volume Manager**: Range slider adjustment, click to mute/unmute, and local storage state persistence.

### 📋 Interactive Playlist & Navigation
*   **Track Listing**: Grid-style playlist showing thumbnail, title, artist, album, category, favorite heart, and duration.
*   **Real-time Search**: Search instantly by song name, artist name, or album name. Matching text portions are dynamically highlighted.
*   **Categories**: Filter tracks instantly by genres like Lo-Fi, Jazz, Pop, and Rock.
*   **Featured Albums**: Album card layout displaying cover arts, album titles, and release details. Clicking plays the first song of the album.

### ❤️ Personalization & Storage
*   **Favorites System**: Toggle heart buttons in lists or the player bar to save tracks. Favorites pulse with CSS heart scale animations.
*   **Recently Played**: Tracks recently played sessions with timestamps (e.g. "Just now", "2m ago") and a quick resume play button.
*   **Theme Switcher**: Fluid toggle between Light Mode and Dark Mode, saving preferences instantly in `localStorage`.
*   **Persistence**: Remembers volume levels, theme, repeat modes, shuffle states, favorites, and last played song with its exact playback time.

### 🎤 Synchronized Lyrics & Animation
*   **Lyrics Drawer**: Slide-out drawer showcasing timestamped lyrics.
*   **Dynamic Scroll Sync**: The active line highlights and scrolls into the viewport center automatically as the audio progresses.
*   **Seek-on-Click**: Clicking on any line of lyrics seeks the audio track directly to that timestamp.
*   **Equalizer Visualizers**: Vertical CSS visualizer bars reacting when audio is active (and pausing when audio is paused).
*   **Toast Notifications**: Animated toast bubbles sliding in from the bottom right on status updates.
*   **Scroll Animations**: Smooth fade-in, slide-in, and zoom-in effects for album cards and sections on scroll.

---

## ⌨️ Keyboard Shortcuts

Save time with these keyboard controls when focus is on the page:

| Key | Action |
| --- | --- |
| `Space` | Play / Pause current track |
| `←` (Left Arrow) | Skip back / Previous Track (re-starts track if elapsed > 3s) |
| `→` (Right Arrow) | Skip forward / Next Track |
| `M` | Toggle Mute/Unmute |
| `↑` (Up Arrow) | Increase volume by 5% |
| `↓` (Down Arrow) | Decrease volume by 5% |
| `L` | Toggle Lyrics Drawer |

---

## 📂 Folder Structure

```
Music-Player/
├── index.html
├── style.css
├── script.js
├── README.md
├── music/
│   ├── song1.mp3
│   ├── song2.mp3
│   ├── song3.mp3
│   └── song4.mp3
├── images/
│   ├── cover1.jpg
│   ├── cover2.jpg
│   ├── cover3.jpg
│   └── cover4.jpg
└── lyrics/
    ├── song1.txt
    ├── song2.txt
    ├── song3.txt
    └── song4.txt
```

---

## 🚀 Running Locally

To run the application locally, you just need a standard local development server or open the HTML file:

### Option A: VS Code Live Server
1. Open this folder in VS Code.
2. Click **Go Live** on the status bar (requires Live Server extension).
3. The browser will open the music player.

### Option B: Local Node Server (Python/PHP)
Or host via terminal:
```bash
# Python 3
python -m http.server 8000

# Node.js static server
npx serve .
```
Open `http://localhost:8000` or `http://localhost:3000` in your web browser.
