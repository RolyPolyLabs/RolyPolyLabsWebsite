// ===== SONG LIST =====
// Put your song files in the "music" folder, then add a line for each one here.
const songs = [
    { title: "Track 01 (Title Screen)", file: "title-screen.mp3" },
    { title: "8bit-thign", file: "8bit-thign.mp3" },
];

const VOLUME = 0.5; // 0 is silent, 1 is full volume

// ===== BUILD THE PLAYER =====
const icons = {
    previous: '<svg viewBox="0 0 24 24"><path d="M5 4h3v16H5zM20 4v16L9 12z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M6 3v18l15-9z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M16 4h3v16h-3zM4 4v16l11-8z"/></svg>',
};

const player = document.createElement("div");
player.className = "music-player";
player.innerHTML = `
    <div class="dj"></div>
    <p class="song-title"></p>
    <input class="progress" type="range" min="0" max="1" step="0.1" value="0" aria-label="Song position">
    <p class="song-time">0:00 / 0:00</p>
    <button class="previous" aria-label="Previous song">${icons.previous}</button>
    <button class="play" aria-label="Play">${icons.play}</button>
    <button class="next" aria-label="Next song">${icons.next}</button>
`;
document.body.appendChild(player);

const titleText = player.querySelector(".song-title");
const playButton = player.querySelector(".play");
const progressBar = player.querySelector(".progress");
const timeText = player.querySelector(".song-time");

const audio = new Audio();
audio.volume = VOLUME;
audio.preload = "metadata";

let current = 0; // which song we're on (0 is the first one)
let savedTime = 0; // how far into the song you were on the last page

// ===== WHAT IT DOES =====
function loadSong(number) {
    // The % makes it loop: after the last song comes the first one
    current = (number + songs.length) % songs.length;
    titleText.textContent = songs[current].title;
    audio.src = "music/" + encodeURIComponent(songs[current].file);
}

function play() {
    // If the song can't play, the "error" listener below shows a message
    audio.play().catch(() => {});
}

function changeSong(number) {
    const wasPlaying = !audio.paused;
    savedTime = 0; // start the new song from the beginning
    loadSong(number);
    if (wasPlaying) play();
}

playButton.addEventListener("click", () => {
    if (audio.paused) play();
    else audio.pause();
});

player.querySelector(".next").addEventListener("click", () => changeSong(current + 1));
player.querySelector(".previous").addEventListener("click", () => changeSong(current - 1));

// When a song finishes, play the next one
audio.addEventListener("ended", () => {
    loadSong(current + 1);
    play();
});

// Switch the button between play and pause
function updateButton() {
    playButton.innerHTML = audio.paused ? icons.play : icons.pause;
    playButton.setAttribute("aria-label", audio.paused ? "Play" : "Pause");
    // The DJ only dances while the player has the "playing" class
    player.classList.toggle("playing", !audio.paused);
}
audio.addEventListener("play", updateButton);
audio.addEventListener("pause", updateButton);

audio.addEventListener("error", () => {
    titleText.textContent = "Can't play: " + songs[current].file;
    audio.pause();
    updateButton();
});

// ===== PROGRESS BAR =====
let dragging = false; // true while you're holding the bar

// Turns seconds into minutes:seconds, like 83 into 1:23
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const rest = Math.floor(seconds % 60);
    return minutes + ":" + String(rest).padStart(2, "0");
}

function showProgress(time) {
    const length = audio.duration || 0; // 0 until the song has loaded
    progressBar.max = length || 1;
    progressBar.value = time;
    timeText.textContent = formatTime(time) + " / " + formatTime(length);
    // Tells the CSS how much of the bar to color in
    progressBar.style.setProperty("--played", (length ? (time / length) * 100 : 0) + "%");
}

// Move the bar along with the song, unless you're dragging it
function followSong() {
    if (!dragging) showProgress(audio.currentTime);
}
audio.addEventListener("timeupdate", followSong);
audio.addEventListener("durationchange", followSong);
audio.addEventListener("emptied", followSong);

// While dragging, only the bar and the time change
progressBar.addEventListener("input", () => {
    dragging = true;
    showProgress(Number(progressBar.value));
});

// When you let go, the song jumps to that spot
progressBar.addEventListener("change", () => {
    dragging = false;
    audio.currentTime = Number(progressBar.value);
});

// ===== KEEP PLAYING WHEN YOU CLICK A TAB =====
// The player starts paused when you first arrive. If a song is playing and
// you click a link to another page on this site, it carries on there.
let savedSong = 0;
let keepPlaying = false; // was a song playing when the link was clicked?
let clickedLink = false; // are we leaving because of a link on this site?

document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    clickedLink = Boolean(link) && link.target !== "_blank" && link.origin === location.origin;
});

// Leaving the page: write down the song, the time and if it was playing
window.addEventListener("pagehide", () => {
    const loaded = audio.readyState > 0;
    const playing = !audio.paused || (keepPlaying && !loaded);
    try {
        sessionStorage.setItem("song", current);
        sessionStorage.setItem("time", loaded ? audio.currentTime : savedTime);
        sessionStorage.setItem("keepPlaying", clickedLink && playing ? "yes" : "no");
    } catch {}
});

// Arriving on a page: read it back
try {
    savedSong = Number(sessionStorage.getItem("song")) || 0;
    savedTime = Number(sessionStorage.getItem("time")) || 0;
    keepPlaying = sessionStorage.getItem("keepPlaying") === "yes";
    sessionStorage.removeItem("keepPlaying");
} catch {}

if (songs.length > 0) {
    loadSong(savedSong);
    audio.addEventListener("loadedmetadata", () => {
        if (savedTime > 0) audio.currentTime = savedTime;
        if (keepPlaying) play();
    }, { once: true });
} else {
    player.remove();
}
