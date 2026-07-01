/**
 * Music Player - Main Script
 * Handles playback, playlist, shuffle, repeat, volume, and keyboard shortcuts
 */

// Playlist data with royalty-free demo audio
const playlist = [
  {
    title: 'Sunrise Dreams',
    artist: 'Ambient Collective',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80',
    duration: '6:12',
  },
  {
    title: 'Electric Pulse',
    artist: 'Synth Wave',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&q=80',
    duration: '5:48',
  },
  {
    title: 'Ocean Breeze',
    artist: 'Chill Beats',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80',
    duration: '7:05',
  },
  {
    title: 'Midnight Jazz',
    artist: 'Smooth Trio',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    cover: 'https://images.unsplash.com/photo-1415201364774-f6f0f35b28db?w=400&q=80',
    duration: '4:32',
  },
  {
    title: 'Golden Hour',
    artist: 'Acoustic Soul',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    cover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&q=80',
    duration: '5:15',
  },
];

// DOM elements
const audio = document.getElementById('audio');
const player = document.querySelector('.player');
const albumArt = document.getElementById('albumArt');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const muteBtn = document.getElementById('muteBtn');
const volumeIcon = document.getElementById('volumeIcon');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const progressThumb = document.getElementById('progressThumb');
const volumeSlider = document.getElementById('volumeSlider');
const volumeFill = document.getElementById('volumeFill');
const volumeThumb = document.getElementById('volumeThumb');
const currentTimeEl = document.getElementById('currentTime');
const totalDurationEl = document.getElementById('totalDuration');
const playlistToggle = document.getElementById('playlistToggle');
const playlistPanel = document.getElementById('playlist');
const playlistList = document.getElementById('playlistList');
const playlistCount = document.getElementById('playlistCount');

// Player state
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let repeatMode = 0; // 0: off, 1: all, 2: one
let isMuted = false;
let savedVolume = 0.8;

/**
 * Format seconds into M:SS display
 */
function formatTime(seconds) {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Load and display a song by index
 */
function loadSong(index) {
  const song = playlist[index];
  currentIndex = index;

  audio.src = song.src;
  albumArt.src = song.cover;
  albumArt.alt = `${song.title} album art`;
  songTitle.textContent = song.title;
  songArtist.textContent = song.artist;
  totalDurationEl.textContent = song.duration;

  updatePlaylistUI();
}

/**
 * Render playlist items
 */
function renderPlaylist() {
  playlistList.innerHTML = '';
  playlistCount.textContent = `${playlist.length} songs`;

  playlist.forEach((song, index) => {
    const li = document.createElement('li');
    li.className = `playlist__item${index === currentIndex ? ' active' : ''}`;
    li.innerHTML = `
      <img src="${song.cover}" alt="${song.title}">
      <div class="playlist__item-info">
        <div class="playlist__item-title">${song.title}</div>
        <div class="playlist__item-artist">${song.artist}</div>
      </div>
      <span class="playlist__item-duration">${song.duration}</span>
    `;
    li.addEventListener('click', () => {
      loadSong(index);
      play();
    });
    playlistList.appendChild(li);
  });
}

/**
 * Update active state in playlist
 */
function updatePlaylistUI() {
  document.querySelectorAll('.playlist__item').forEach((item, i) => {
    item.classList.toggle('active', i === currentIndex);
  });
}

/**
 * Toggle play/pause
 */
function togglePlay() {
  isPlaying ? pause() : play();
}

function play() {
  audio.play();
  isPlaying = true;
  playIcon.className = 'fas fa-pause';
  player.classList.add('playing');
}

function pause() {
  audio.pause();
  isPlaying = false;
  playIcon.className = 'fas fa-play';
  player.classList.remove('playing');
}

/**
 * Get next song index based on shuffle/repeat settings
 */
function getNextIndex() {
  if (isShuffle) {
    let next;
    do {
      next = Math.floor(Math.random() * playlist.length);
    } while (next === currentIndex && playlist.length > 1);
    return next;
  }
  return (currentIndex + 1) % playlist.length;
}

/**
 * Get previous song index
 */
function getPrevIndex() {
  if (isShuffle) {
    return getNextIndex();
  }
  return (currentIndex - 1 + playlist.length) % playlist.length;
}

function playNext() {
  if (repeatMode === 2) {
    audio.currentTime = 0;
    play();
    return;
  }

  const nextIndex = getNextIndex();

  if (nextIndex === 0 && currentIndex === playlist.length - 1 && repeatMode === 0) {
    pause();
    audio.currentTime = 0;
    return;
  }

  loadSong(nextIndex);
  play();
}

function playPrev() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  loadSong(getPrevIndex());
  play();
}

/**
 * Update progress bar as audio plays
 */
function updateProgress() {
  const { currentTime, duration } = audio;
  const percent = (currentTime / duration) * 100 || 0;

  progressFill.style.width = `${percent}%`;
  progressThumb.style.left = `${percent}%`;
  currentTimeEl.textContent = formatTime(currentTime);

  if (duration) {
    totalDurationEl.textContent = formatTime(duration);
  }
}

/**
 * Seek to position on progress bar click/drag
 */
function seek(e) {
  const rect = progressBar.getBoundingClientRect();
  const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  audio.currentTime = percent * audio.duration;
}

/**
 * Set volume from slider
 */
function setVolume(e) {
  const rect = volumeSlider.getBoundingClientRect();
  const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  audio.volume = percent;
  savedVolume = percent;
  isMuted = percent === 0;
  updateVolumeUI(percent);
}

function updateVolumeUI(percent) {
  volumeFill.style.width = `${percent * 100}%`;
  volumeThumb.style.left = `${percent * 100}%`;

  if (percent === 0 || isMuted) {
    volumeIcon.className = 'fas fa-volume-xmark';
  } else if (percent < 0.5) {
    volumeIcon.className = 'fas fa-volume-low';
  } else {
    volumeIcon.className = 'fas fa-volume-high';
  }
}

function toggleMute() {
  if (isMuted) {
    audio.volume = savedVolume || 0.8;
    isMuted = false;
    updateVolumeUI(audio.volume);
  } else {
    savedVolume = audio.volume;
    audio.volume = 0;
    isMuted = true;
    updateVolumeUI(0);
  }
}

function toggleShuffle() {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
}

function toggleRepeat() {
  repeatMode = (repeatMode + 1) % 3;
  repeatBtn.classList.toggle('active', repeatMode > 0);

  const icon = repeatBtn.querySelector('i');
  icon.className = repeatMode === 2 ? 'fas fa-repeat fa-stack-1x' : 'fas fa-repeat';

  if (repeatMode === 2) {
    repeatBtn.innerHTML = '<i class="fas fa-repeat"></i><span style="font-size:0.5rem;position:absolute;bottom:2px;right:2px">1</span>';
    repeatBtn.style.position = 'relative';
  } else {
    repeatBtn.innerHTML = '<i class="fas fa-repeat"></i>';
  }
}

function togglePlaylist() {
  playlistPanel.classList.toggle('open');
}

// ===== Event Listeners =====
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', playPrev);
nextBtn.addEventListener('click', playNext);
shuffleBtn.addEventListener('click', toggleShuffle);
repeatBtn.addEventListener('click', toggleRepeat);
muteBtn.addEventListener('click', toggleMute);
playlistToggle.addEventListener('click', togglePlaylist);

audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', playNext);

progressBar.addEventListener('click', seek);
volumeSlider.addEventListener('click', setVolume);

// Drag support for progress bar
let isDraggingProgress = false;
progressBar.addEventListener('mousedown', (e) => { isDraggingProgress = true; seek(e); });
document.addEventListener('mousemove', (e) => { if (isDraggingProgress) seek(e); });
document.addEventListener('mouseup', () => { isDraggingProgress = false; });

// Drag support for volume slider
let isDraggingVolume = false;
volumeSlider.addEventListener('mousedown', (e) => { isDraggingVolume = true; setVolume(e); });
document.addEventListener('mousemove', (e) => { if (isDraggingVolume) setVolume(e); });
document.addEventListener('mouseup', () => { isDraggingVolume = false; });

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  switch (e.key) {
    case ' ':
      e.preventDefault();
      togglePlay();
      break;
    case 'ArrowRight':
      playNext();
      break;
    case 'ArrowLeft':
      playPrev();
      break;
    case 'm':
    case 'M':
      toggleMute();
      break;
    case 's':
    case 'S':
      toggleShuffle();
      break;
    case 'r':
    case 'R':
      toggleRepeat();
      break;
    case 'ArrowUp':
      e.preventDefault();
      audio.volume = Math.min(1, audio.volume + 0.1);
      updateVolumeUI(audio.volume);
      break;
    case 'ArrowDown':
      e.preventDefault();
      audio.volume = Math.max(0, audio.volume - 0.1);
      updateVolumeUI(audio.volume);
      break;
  }
});

// ===== Initialize =====
audio.volume = savedVolume;
updateVolumeUI(savedVolume);
renderPlaylist();
loadSong(0);

// Autoplay on load (may be blocked by browser policy)
audio.addEventListener('canplay', () => {
  play();
}, { once: true });
