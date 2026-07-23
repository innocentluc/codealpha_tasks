// ===== PLAYLIST DATA =====
const playlist = [
  {
    title: 'Summer Vibes',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&h=200&fit=crop',
    duration: '5:06'
  },
  {
    title: 'Ocean Drive',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&h=200&fit=crop',
    duration: '7:32'
  },
  {
    title: 'Midnight Jazz',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&h=200&fit=crop',
    duration: '4:17'
  },
  {
    title: 'Electric Dreams',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop',
    duration: '6:41'
  },
  {
    title: 'Sunset Boulevard',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    cover: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=200&h=200&fit=crop',
    duration: '5:23'
  },
  {
    title: 'Cosmic Journey',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    cover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=200&h=200&fit=crop',
    duration: '3:58'
  },
  {
    title: 'Urban Flow',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    cover: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=200&h=200&fit=crop',
    duration: '6:15'
  },
  {
    title: 'Chill Waves',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    cover: 'https://images.unsplash.com/photo-1496293455970-f8581aae0e3c?w=200&h=200&fit=crop',
    duration: '4:49'
  }
];

// ===== STATE =====
let currentIndex = 0;
let isPlaying = false;
let isShuffled = false;
let repeatMode = 'none'; // 'none', 'one', 'all'
let isMuted = false;
let previousVolume = 70;

// ===== DOM REFS =====
const audio = document.getElementById('audioPlayer');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const muteBtn = document.getElementById('muteBtn');
const volumeRange = document.getElementById('volumeRange');
const volumeFill = document.getElementById('volumeFill');
const volumePercent = document.getElementById('volumePercent');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const progressThumb = document.getElementById('progressThumb');
const currentTimeEl = document.getElementById('currentTime');
const totalDurationEl = document.getElementById('totalDuration');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const albumCover = document.getElementById('albumCover');
const playlistEl = document.getElementById('playlist');
const songCount = document.getElementById('songCount');

// ===== UTILITY FUNCTIONS =====
function formatTime(seconds) {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ===== LOAD & PLAY TRACKS =====
function loadTrack(index, autoplay = false) {
  const track = playlist[index];
  if (!track) return;

  currentIndex = index;

  // Update audio source
  audio.src = track.src;
  audio.load();

  // Update UI
  songTitle.textContent = track.title;
  songArtist.textContent = track.artist;
  albumCover.src = track.cover;
  totalDurationEl.textContent = track.duration;

  // Reset progress
  progressFill.style.width = '0%';
  progressThumb.style.left = '0%';
  currentTimeEl.textContent = '0:00';

  // Update playlist highlight
  updatePlaylistHighlight();

  // Update document title
  document.title = `${track.title} - ${track.artist}`;

  if (autoplay) {
    audio.play().then(() => {
      isPlaying = true;
      updatePlayButton();
    }).catch(err => {
      console.warn('Autoplay prevented:', err);
      isPlaying = false;
      updatePlayButton();
    });
  }
}

function playTrack() {
  if (audio.src) {
    audio.play().then(() => {
      isPlaying = true;
      updatePlayButton();
    }).catch(err => {
      console.warn('Playback failed:', err);
      isPlaying = false;
      updatePlayButton();
    });
  } else {
    loadTrack(currentIndex, true);
  }
}

function pauseTrack() {
  audio.pause();
  isPlaying = false;
  updatePlayButton();
}

function togglePlay() {
  if (isPlaying) {
    pauseTrack();
  } else {
    playTrack();
  }
}

function nextTrack() {
  let nextIndex;
  if (isShuffled) {
    do {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } while (nextIndex === currentIndex && playlist.length > 1);
  } else {
    nextIndex = (currentIndex + 1) % playlist.length;
  }
  loadTrack(nextIndex, true);
}

function prevTrack() {
  // If more than 3 seconds in, restart current track
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }

  let prevIndex;
  if (isShuffled) {
    do {
      prevIndex = Math.floor(Math.random() * playlist.length);
    } while (prevIndex === currentIndex && playlist.length > 1);
  } else {
    prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
  }
  loadTrack(prevIndex, true);
}

// ===== UPDATE UI =====
function updatePlayButton() {
  const icon = playBtn.querySelector('i');
  if (isPlaying) {
    icon.className = 'fas fa-pause';
    playBtn.title = 'Pause';
  } else {
    icon.className = 'fas fa-play';
    playBtn.title = 'Play';
  }
}

function updatePlaylistHighlight() {
  const items = playlistEl.querySelectorAll('.playlist-item');
  items.forEach((item, index) => {
    item.classList.toggle('active', index === currentIndex);
    item.classList.toggle('playing', index === currentIndex && isPlaying);
  });
}

function updateVolumeUI() {
  const value = parseInt(volumeRange.value);
  volumeFill.style.width = value + '%';
  volumePercent.textContent = value + '%';

  const icon = muteBtn.querySelector('i');
  if (isMuted || value === 0) {
    icon.className = 'fas fa-volume-xmark';
  } else if (value < 30) {
    icon.className = 'fas fa-volume-low';
  } else if (value < 70) {
    icon.className = 'fas fa-volume';
  } else {
    icon.className = 'fas fa-volume-high';
  }
}

// ===== SHUFFLE & REPEAT =====
function toggleShuffle() {
  isShuffled = !isShuffled;
  shuffleBtn.classList.toggle('active', isShuffled);
}

function toggleRepeat() {
  const modes = ['none', 'one', 'all'];
  const currentIdx = modes.indexOf(repeatMode);
  repeatMode = modes[(currentIdx + 1) % modes.length];

  repeatBtn.classList.remove('active', 'repeat-one');
  const icon = repeatBtn.querySelector('i');

  switch (repeatMode) {
    case 'none':
      icon.className = 'fas fa-repeat';
      repeatBtn.title = 'Repeat: Off';
      break;
    case 'one':
      icon.className = 'fas fa-repeat-1';
      repeatBtn.classList.add('repeat-one');
      repeatBtn.title = 'Repeat: One';
      break;
    case 'all':
      icon.className = 'fas fa-repeat';
      repeatBtn.classList.add('active');
      repeatBtn.title = 'Repeat: All';
      break;
  }
}

// ===== RENDER PLAYLIST =====
function renderPlaylist() {
  playlistEl.innerHTML = '';
  playlist.forEach((track, index) => {
    const li = document.createElement('li');
    li.className = `playlist-item ${index === currentIndex ? 'active' : ''}`;
    li.dataset.index = index;

    li.innerHTML = `
      <span class="pl-index">${index + 1}</span>
      <div class="pl-info">
        <div class="pl-title">${track.title}</div>
        <div class="pl-artist">${track.artist}</div>
      </div>
      <span class="pl-duration">${track.duration}</span>
      <span class="pl-play-icon"><i class="fas fa-play"></i></span>
    `;

    li.addEventListener('click', () => {
      if (index === currentIndex) {
        togglePlay();
      } else {
        loadTrack(index, true);
      }
    });

    playlistEl.appendChild(li);
  });

  songCount.textContent = `${playlist.length} songs`;
}

// ===== EVENT LISTENERS =====
// Play/Pause
playBtn.addEventListener('click', togglePlay);

// Next/Prev
nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);

// Shuffle & Repeat
shuffleBtn.addEventListener('click', toggleShuffle);
repeatBtn.addEventListener('click', toggleRepeat);

// Volume
volumeRange.addEventListener('input', (e) => {
  const value = parseInt(e.target.value);
  audio.volume = value / 100;
  isMuted = false;
  updateVolumeUI();
});

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  if (isMuted) {
    previousVolume = parseInt(volumeRange.value);
    audio.volume = 0;
    volumeRange.value = 0;
  } else {
    audio.volume = previousVolume / 100;
    volumeRange.value = previousVolume;
  }
  updateVolumeUI();
});

// Progress Bar
let isDragging = false;

progressBar.addEventListener('mousedown', (e) => {
  isDragging = true;
  seekTrack(e);
});

document.addEventListener('mousemove', (e) => {
  if (isDragging) {
    seekTrack(e);
  }
});

document.addEventListener('mouseup', () => {
  isDragging = false;
});

// Touch support for progress bar
progressBar.addEventListener('touchstart', (e) => {
  isDragging = true;
  seekTrack(e.touches[0]);
});

document.addEventListener('touchmove', (e) => {
  if (isDragging) {
    seekTrack(e.touches[0]);
  }
});

document.addEventListener('touchend', () => {
  isDragging = false;
});

function seekTrack(e) {
  const rect = progressBar.getBoundingClientRect();
  const offsetX = e.clientX - rect.left;
  const width = rect.width;
  let percent = (offsetX / width) * 100;
  percent = Math.max(0, Math.min(100, percent));

  const duration = audio.duration || 0;
  const seekTime = (percent / 100) * duration;

  audio.currentTime = seekTime;
  progressFill.style.width = percent + '%';
  progressThumb.style.left = percent + '%';
  currentTimeEl.textContent = formatTime(seekTime);
}

// Audio Events
audio.addEventListener('timeupdate', () => {
  if (isDragging) return;

  const duration = audio.duration || 0;
  const currentTime = audio.currentTime || 0;
  const percent = duration > 0 ? (currentTime / duration) * 100 : 0;

  progressFill.style.width = percent + '%';
  progressThumb.style.left = percent + '%';
  currentTimeEl.textContent = formatTime(currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  totalDurationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  switch (repeatMode) {
    case 'one':
      audio.currentTime = 0;
      audio.play().catch(() => {});
      break;
    case 'all':
      nextTrack();
      break;
    default:
      if (currentIndex < playlist.length - 1) {
        nextTrack();
      } else {
        isPlaying = false;
        updatePlayButton();
        updatePlaylistHighlight();
      }
      break;
  }
});

audio.addEventListener('play', () => {
  isPlaying = true;
  updatePlayButton();
  updatePlaylistHighlight();
});

audio.addEventListener('pause', () => {
  isPlaying = false;
  updatePlayButton();
  updatePlaylistHighlight();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ignore if typing in an input
  if (e.target.tagName === 'INPUT') return;

  switch (e.code) {
    case 'Space':
      e.preventDefault();
      togglePlay();
      break;
    case 'ArrowRight':
      nextTrack();
      break;
    case 'ArrowLeft':
      prevTrack();
      break;
    case 'ArrowUp':
      e.preventDefault();
      volumeRange.value = Math.min(100, parseInt(volumeRange.value) + 5);
      audio.volume = parseInt(volumeRange.value) / 100;
      isMuted = false;
      updateVolumeUI();
      break;
    case 'ArrowDown':
      e.preventDefault();
      volumeRange.value = Math.max(0, parseInt(volumeRange.value) - 5);
      audio.volume = parseInt(volumeRange.value) / 100;
      if (parseInt(volumeRange.value) === 0) isMuted = true;
      updateVolumeUI();
      break;
    case 'KeyM':
      muteBtn.click();
      break;
    case 'KeyS':
      shuffleBtn.click();
      break;
    case 'KeyR':
      repeatBtn.click();
      break;
  }
});

// ===== INIT =====
function init() {
  renderPlaylist();
  loadTrack(0, false);
  audio.volume = 70 / 100;
  updateVolumeUI();
  updatePlayButton();
}

init();