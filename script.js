// Spotify Clone - Local MP3 Player (BTS Edition)
// Place your MP3 files inside the audio/ folder with the filenames listed below.

const tracks = [
  {
    id: 1,
    title: "Dynamite",
    artist: "BTS",
    album: "BE",
    playlist: "energy",
    duration: 199,
    src: "audio/dynamite.mp3",
    gradient: "linear-gradient(135deg, #f59e0b, #ec4899)",
    symbol: "✦",
  },
  {
    id: 2,
    title: "Butter",
    artist: "BTS",
    album: "Butter",
    playlist: "energy",
    duration: 164,
    src: "audio/butter.mp3",
    gradient: "linear-gradient(135deg, #facc15, #ea580c)",
    symbol: "♪",
  },
  {
    id: 3,
    title: "Boy With Luv (feat. Halsey)",
    artist: "BTS",
    album: "Map of the Soul: Persona",
    playlist: "chill",
    duration: 229,
    src: "audio/boy-with-luv.mp3",
    gradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    symbol: "♥",
  },
  {
    id: 4,
    title: "Spring Day",
    artist: "BTS",
    album: "You Never Walk Alone",
    playlist: "chill",
    duration: 274,
    src: "audio/spring-day.mp3",
    gradient: "linear-gradient(135deg, #06b6d4, #6366f1)",
    symbol: "✿",
  },
  {
    id: 5,
    title: "Permission to Dance",
    artist: "BTS",
    album: "Butter",
    playlist: "energy",
    duration: 187,
    src: "audio/permission-to-dance.mp3",
    gradient: "linear-gradient(135deg, #f97316, #db2777)",
    symbol: "⚡",
  },
  {
    id: 6,
    title: "Life Goes On",
    artist: "BTS",
    album: "BE",
    playlist: "focus",
    duration: 207,
    src: "audio/life-goes-on.mp3",
    gradient: "linear-gradient(135deg, #14b8a6, #1e3a8a)",
    symbol: "◎",
  },
  {
    id: 7,
    title: "MIC Drop",
    artist: "BTS",
    album: "Love Yourself: Her",
    playlist: "energy",
    duration: 237,
    src: "audio/mic-drop.mp3",
    gradient: "linear-gradient(135deg, #ef4444, #18181b)",
    symbol: "▲",
  },
  {
    id: 8,
    title: "FAKE LOVE",
    artist: "BTS",
    album: "Love Yourself: Tear",
    playlist: "focus",
    duration: 242,
    src: "audio/fake-love.mp3",
    gradient: "linear-gradient(135deg, #6d28d9, #111827)",
    symbol: "★",
  },
];

const playlists = [
  {
    id: "all",
    name: "All BTS Tracks",
    desc: "All local BTS MP3 songs in your library",
    gradient: "linear-gradient(135deg, #7c3aed, #191414)",
    symbol: "♫",
  },
  {
    id: "liked",
    name: "Liked Songs",
    desc: "Your saved favorites",
    gradient: "linear-gradient(135deg, #450af5, #c4efd9)",
    symbol: "♥",
  },
  {
    id: "chill",
    name: "Chill Vibes",
    desc: "Soft and emotional BTS favorites",
    gradient: "linear-gradient(135deg, #0ea5e9, #14532d)",
    symbol: "☁",
  },
  {
    id: "focus",
    name: "Deep Focus",
    desc: "Melodic tracks for study and late nights",
    gradient: "linear-gradient(135deg, #8b5cf6, #1e1b4b)",
    symbol: "◎",
  },
  {
    id: "energy",
    name: "Energy Boost",
    desc: "High-energy dance and pop hits",
    gradient: "linear-gradient(135deg, #ef4444, #f59e0b)",
    symbol: "⚡",
  },
];

// App state
let currentPlaylist = "all";
let searchQuery = "";
let currentTrackId = tracks[0].id;
let isPlaying = false;
let isShuffle = false;
let repeatMode = "off"; // "off" | "all" | "one"
let likedIds = new Set([1, 4]);
let volume = 0.75;
let isMuted = false;

// HTML5 Audio element
const audio = new Audio();
audio.preload = "metadata";
audio.volume = volume;

// DOM elements
const playlistListEl = document.getElementById("playlistList");
const playlistCardsEl = document.getElementById("playlistCards");
const trackListEl = document.getElementById("trackList");
const trackCountEl = document.getElementById("trackCount");
const tracksHeadingEl = document.getElementById("tracksHeading");
const heroLabelEl = document.getElementById("heroLabel");
const heroTitleEl = document.getElementById("heroTitle");
const heroSubtitleEl = document.getElementById("heroSubtitle");
const heroPlayBtn = document.getElementById("heroPlayBtn");

const navHomeBtn = document.getElementById("navHome");
const navSearchBtn = document.getElementById("navSearch");
const searchInput = document.getElementById("searchInput");

const nowCoverEl = document.getElementById("nowCover");
const nowTitleEl = document.getElementById("nowTitle");
const nowArtistEl = document.getElementById("nowArtist");
const nowLikeBtn = document.getElementById("nowLikeBtn");

const shuffleBtn = document.getElementById("shuffleBtn");
const prevBtn = document.getElementById("prevBtn");
const playPauseBtn = document.getElementById("playPauseBtn");
const playIcon = document.getElementById("playIcon");
const pauseIcon = document.getElementById("pauseIcon");
const nextBtn = document.getElementById("nextBtn");
const repeatBtn = document.getElementById("repeatBtn");

const progressBar = document.getElementById("progressBar");
const currentTimeEl = document.getElementById("currentTime");
const totalTimeEl = document.getElementById("totalTime");

const muteBtn = document.getElementById("muteBtn");
const volumeIcon = document.getElementById("volumeIcon");
const muteIcon = document.getElementById("muteIcon");
const volumeBar = document.getElementById("volumeBar");

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

function getFilteredTracks() {
  return tracks.filter((track) => {
    const matchesPlaylist =
      currentPlaylist === "all"
        ? true
        : currentPlaylist === "liked"
        ? likedIds.has(track.id)
        : track.playlist === currentPlaylist;

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      track.title.toLowerCase().includes(q) ||
      track.artist.toLowerCase().includes(q) ||
      track.album.toLowerCase().includes(q);

    return matchesPlaylist && matchesSearch;
  });
}

function getCurrentTrack() {
  return tracks.find((t) => t.id === currentTrackId) || tracks[0];
}

function loadTrack(track) {
  const expectedSrc = `./${track.src.replace(/^\.?\//, "")}`;
  if (audio.getAttribute("src") !== expectedSrc) {
    audio.src = expectedSrc;
    audio.load();
  }
}

function startPlayback() {
  const track = getCurrentTrack();
  loadTrack(track);
  audio
    .play()
    .then(() => {
      isPlaying = true;
      updatePlayerUI();
      renderTracks();
    })
    .catch((err) => {
      isPlaying = false;
      updatePlayerUI();
      const reason = err && err.message ? err.message : "Unknown playback error";
      alert(
        `Could not play "${track.title}" (./${track.src}).\nReason: ${reason}`
      );
    });
}

function pausePlayback() {
  audio.pause();
  isPlaying = false;
  updatePlayerUI();
  renderTracks();
}

function togglePlayPause() {
  if (isPlaying) {
    pausePlayback();
  } else {
    startPlayback();
  }
}

function playTrackById(id) {
  currentTrackId = id;
  const track = getCurrentTrack();
  audio.src = `./${track.src.replace(/^\.?\//, "")}`;
  audio.currentTime = 0;
  startPlayback();
}

function handleTrackEnd() {
  if (repeatMode === "one") {
    audio.currentTime = 0;
    startPlayback();
    return;
  }
  playNext(repeatMode === "all");
}

function playNext(forceWrap = true) {
  const list = getFilteredTracks();
  const pool = list.length > 0 ? list : tracks;

  if (isShuffle && pool.length > 1) {
    const candidates = pool.filter((t) => t.id !== currentTrackId);
    const randomTrack = candidates[Math.floor(Math.random() * candidates.length)];
    playTrackById(randomTrack.id);
    return;
  }

  const idx = pool.findIndex((t) => t.id === currentTrackId);
  if (idx === -1 || idx + 1 >= pool.length) {
    if (forceWrap || repeatMode === "all") {
      playTrackById(pool[0].id);
    } else {
      audio.currentTime = 0;
      pausePlayback();
      updateProgressUI();
    }
    return;
  }
  playTrackById(pool[idx + 1].id);
}

function playPrev() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    updateProgressUI();
    return;
  }
  const list = getFilteredTracks();
  const pool = list.length > 0 ? list : tracks;
  const idx = pool.findIndex((t) => t.id === currentTrackId);
  const prevIdx = idx <= 0 ? pool.length - 1 : idx - 1;
  playTrackById(pool[prevIdx].id);
}

function toggleLike(id) {
  if (likedIds.has(id)) {
    likedIds.delete(id);
  } else {
    likedIds.add(id);
  }
  renderPlaylists();
  renderTracks();
  updatePlayerUI();
}

function selectPlaylist(id) {
  currentPlaylist = id;
  const pl = playlists.find((p) => p.id === id) || playlists[0];
  heroLabelEl.textContent = "PLAYLIST";
  heroTitleEl.textContent = pl.id === "all" ? "BTS Essentials" : pl.name;
  heroSubtitleEl.textContent = pl.desc;
  tracksHeadingEl.textContent = pl.name;

  renderPlaylists();
  renderTracks();
}

// Rendering
function renderPlaylists() {
  playlistListEl.innerHTML = playlists
    .map((pl) => {
      const count =
        pl.id === "all"
          ? tracks.length
          : pl.id === "liked"
          ? likedIds.size
          : tracks.filter((t) => t.playlist === pl.id).length;

      return `
        <li class="playlist-item ${currentPlaylist === pl.id ? "active" : ""}" data-id="${pl.id}">
          <div class="playlist-thumb" style="background: ${pl.gradient}">${pl.symbol}</div>
          <div class="playlist-meta">
            <div class="playlist-name">${pl.name}</div>
            <div class="playlist-sub">Playlist • ${count} songs</div>
          </div>
        </li>
      `;
    })
    .join("");

  playlistCardsEl.innerHTML = playlists
    .map(
      (pl) => `
      <div class="card" data-id="${pl.id}">
        <div class="card-art" style="background: ${pl.gradient}">
          <span>${pl.symbol}</span>
          <div class="card-play" aria-hidden="true">
            <svg viewBox="0 0 16 16"><path fill="currentColor" d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/></svg>
          </div>
        </div>
        <div class="card-title">${pl.name}</div>
        <div class="card-desc">${pl.desc}</div>
      </div>
    `
    )
    .join("");

  document.querySelectorAll(".playlist-item").forEach((el) => {
    el.addEventListener("click", () => selectPlaylist(el.dataset.id));
  });

  document.querySelectorAll(".card").forEach((el) => {
    el.addEventListener("click", () => {
      selectPlaylist(el.dataset.id);
      const list = getFilteredTracks();
      if (list.length > 0) {
        playTrackById(list[0].id);
      }
    });
  });
}

function renderTracks() {
  const list = getFilteredTracks();
  trackCountEl.textContent = `${list.length} ${list.length === 1 ? "song" : "songs"}`;

  if (list.length === 0) {
    trackListEl.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">No songs match your current filter.</td>
      </tr>
    `;
    return;
  }

  trackListEl.innerHTML = list
    .map((track, idx) => {
      const playing = track.id === currentTrackId;
      const liked = likedIds.has(track.id);
      return `
        <tr class="track-row ${playing ? "playing" : ""}" data-id="${track.id}">
          <td class="col-index">${playing && isPlaying ? "♫" : idx + 1}</td>
          <td class="col-title">
            <div class="track-mini-art" style="background: ${track.gradient}">${track.symbol}</div>
            <div>
              <div class="track-title">${track.title}</div>
              <div class="track-artist">${track.artist}</div>
            </div>
          </td>
          <td class="col-album">${track.album}</td>
          <td class="col-like">
            <button class="icon-btn like-btn ${liked ? "liked" : ""}" data-like-id="${track.id}" aria-label="Like track">
              <svg viewBox="0 0 16 16"><path fill="currentColor" d="M1.69 2A4.582 4.582 0 0 1 8 2.023 4.583 4.583 0 0 1 11.88.817h.002a4.618 4.618 0 0 1 3.782 3.65v.003a4.543 4.543 0 0 1-1.011 3.84L9.35 14.629a1.765 1.765 0 0 1-2.093.464 1.762 1.762 0 0 1-.605-.463L1.348 8.309A4.582 4.582 0 0 1 1.689 2z"/></svg>
            </button>
          </td>
          <td class="col-duration">${formatTime(track.duration)}</td>
        </tr>
      `;
    })
    .join("");

  document.querySelectorAll(".track-row").forEach((row) => {
    row.addEventListener("click", (e) => {
      if (e.target.closest(".like-btn")) return;
      const id = Number(row.dataset.id);
      if (id === currentTrackId) {
        togglePlayPause();
      } else {
        playTrackById(id);
      }
    });
  });

  document.querySelectorAll("[data-like-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleLike(Number(btn.dataset.likeId));
    });
  });
}

function updateProgressUI() {
  const track = getCurrentTrack();
  const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.duration;
  const current = audio.currentTime || 0;
  const pct = total > 0 ? Math.min(100, (current / total) * 100) : 0;
  progressBar.value = pct;
  currentTimeEl.textContent = formatTime(current);
  totalTimeEl.textContent = formatTime(total);
}

function updatePlayerUI() {
  const track = getCurrentTrack();
  nowCoverEl.textContent = track.symbol;
  nowCoverEl.style.background = track.gradient;
  nowTitleEl.textContent = track.title;
  nowArtistEl.textContent = track.artist;

  nowLikeBtn.classList.toggle("liked", likedIds.has(track.id));
  playIcon.classList.toggle("hidden", isPlaying);
  pauseIcon.classList.toggle("hidden", !isPlaying);
  heroPlayBtn.textContent = isPlaying ? "Pause" : "Play";

  shuffleBtn.classList.toggle("active", isShuffle);
  repeatBtn.classList.toggle("active", repeatMode !== "off");
  repeatBtn.title = `Repeat: ${repeatMode.charAt(0).toUpperCase() + repeatMode.slice(1)}`;

  volumeIcon.classList.toggle("hidden", isMuted || volume === 0);
  muteIcon.classList.toggle("hidden", !(isMuted || volume === 0));

  updateProgressUI();
}

// Audio events
audio.addEventListener("timeupdate", updateProgressUI);
audio.addEventListener("loadedmetadata", () => {
  const track = getCurrentTrack();
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    track.duration = Math.floor(audio.duration);
    renderTracks();
  }
  updateProgressUI();
});
audio.addEventListener("ended", handleTrackEnd);

// Event listeners
playPauseBtn.addEventListener("click", togglePlayPause);
heroPlayBtn.addEventListener("click", () => {
  const list = getFilteredTracks();
  if (!isPlaying && list.length > 0 && !list.some((t) => t.id === currentTrackId)) {
    playTrackById(list[0].id);
  } else {
    togglePlayPause();
  }
});

nextBtn.addEventListener("click", () => playNext(true));
prevBtn.addEventListener("click", playPrev);

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  updatePlayerUI();
});

repeatBtn.addEventListener("click", () => {
  repeatMode = repeatMode === "off" ? "all" : repeatMode === "all" ? "one" : "off";
  updatePlayerUI();
});

nowLikeBtn.addEventListener("click", () => toggleLike(currentTrackId));

progressBar.addEventListener("input", () => {
  const track = getCurrentTrack();
  const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.duration;
  audio.currentTime = (Number(progressBar.value) / 100) * total;
  updateProgressUI();
});

volumeBar.addEventListener("input", () => {
  volume = Number(volumeBar.value) / 100;
  isMuted = volume === 0;
  audio.volume = volume;
  audio.muted = isMuted;
  updatePlayerUI();
});

muteBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  audio.muted = isMuted;
  updatePlayerUI();
});

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value;
  renderTracks();
});

navHomeBtn.addEventListener("click", () => {
  navHomeBtn.classList.add("active");
  navSearchBtn.classList.remove("active");
  searchInput.value = "";
  searchQuery = "";
  selectPlaylist("all");
});

navSearchBtn.addEventListener("click", () => {
  navSearchBtn.classList.add("active");
  navHomeBtn.classList.remove("active");
  searchInput.focus();
});

// Initialize
loadTrack(getCurrentTrack());
renderPlaylists();
renderTracks();
updatePlayerUI();
