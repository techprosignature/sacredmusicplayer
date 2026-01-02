/*main();

var musicLibrary;

async function main() {
    musicLibrary = new MusicAPI("https://techprosignature.github.io/musicapi/sacredmusic");

    let albums = await musicLibrary.refreshData();

    console.log(albums);

    await loadAlbums(albums);

    console.log("Loaded albums:", Object.keys(albums).length);
}

async function loadAlbums(albums) {
    const albumContainer = document.getElementById('music-list');
    albumContainer.innerHTML = '';

    albums.forEach(album => {
        const albumElement = document.createElement('div');
        albumElement.className = 'album';
        try {

            albumElement.innerHTML = `
            <img src="${album.bookThumbnail.distributionUrl}" alt="${album.title}">
            <p>${album.title}</p>
        `;
        } catch (e) {
            console.error("Error loading album:", album, e);
        }
        albumContainer.appendChild(albumElement);
    });
}*/

let player;
let musicLibrary;

async function main() {
    musicLibrary = new MusicAPI("https://techprosignature.github.io/musicapi/sacredmusic");
    const albums = await musicLibrary.refreshData();

    player = new PLAYER(musicLibrary);

    loadAlbums(albums);
    attachUIEvents();
}

/* ============================
   UI Rendering
============================ */

async function loadAlbums(albums) {
    const albumContainer = document.getElementById('music-list');
    albumContainer.innerHTML = '';

    albums.forEach(album => {
        const el = document.createElement('div');
        el.className = 'album';

        el.innerHTML = `
            <img src="${album.bookThumbnail.distributionUrl}">
            <p>${album.title}</p>
        `;

        el.addEventListener("click", () => {
            player.loadAlbum(album);
        });

        albumContainer.appendChild(el);
    });
}

function renderTrackList(album) {
    const sidebar = document.getElementById("sidebar");
    sidebar.innerHTML = `<h2>${album.title}</h2>`;

    album.data.forEach((track, index) => {
        const t = document.createElement("div");
        t.className = "track";
        t.innerHTML = `
            <p style="margin:0;font-weight:600">${track.title}</p>
            <p style="margin:0;font-size:12px;color:#aaa">${track.artist}</p>
        `;

        t.addEventListener("click", () => {
            player.playTrack(index);
        });

        sidebar.appendChild(t);
    });
}

function highlightActiveTrack(index) {
    const tracks = document.querySelectorAll("#sidebar .track");
    tracks.forEach(t => t.classList.remove("active"));
    if (tracks[index]) tracks[index].classList.add("active");
}

function updateNowPlaying(track, album) {
    document.getElementById("now-playing-title").textContent = track.title;
    document.getElementById("now-playing-artist").textContent = track.artist;
    document.getElementById("now-playing-artwork").src = album.bookThumbnail.distributionUrl;
}

function updatePlayPauseButton() {
    const btn = document.getElementById("playPauseBtn");
    btn.textContent = player.audioElement.paused ? "▶️" : "⏸";
}

/* ============================
   UI Controls
============================ */

function attachUIEvents() {
    document.getElementById("playPauseBtn").addEventListener("click", () => {
        player.togglePlayPause();
    });

    document.getElementById("nextBtn").addEventListener("click", () => {
        player.nextTrack();
    });

    document.getElementById("prevBtn").addEventListener("click", () => {
        player.prevTrack();
    });

    document.getElementById("shuffleBtn").addEventListener("click", () => {
        player.shuffle = !player.shuffle;
        document.getElementById("shuffleBtn").style.opacity = player.shuffle ? 1 : 0.4;
    });

    document.getElementById("repeatBtn").addEventListener("click", () => {
        const states = ["off", "one", "all"];
        const idx = states.indexOf(player.repeat);
        player.repeat = states[(idx + 1) % states.length];

        document.getElementById("repeatBtn").textContent =
            player.repeat === "one" ? "🔂" :
            player.repeat === "all" ? "🔁" :
            "🔁";
    });

    document.getElementById("volumeSlider").addEventListener("input", e => {
        player.audioElement.volume = e.target.value;
    });

    document.getElementById("queueBtn").addEventListener("click", () => {
        document.getElementById("queuePanel").classList.toggle("open");
        renderQueue();
    });
}

function renderQueue() {
    const panel = document.getElementById("queuePanel");
    panel.innerHTML = "";

    player.queue.forEach((track, i) => {
        const el = document.createElement("div");
        el.className = "queue-track";
        el.textContent = track.title;

        el.addEventListener("click", () => {
            player.playTrack(i);
        });

        panel.appendChild(el);
    });
}

main();