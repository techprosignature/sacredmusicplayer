class PLAYER {
    constructor() {
        this.currentAlbum = null;
        this.currentTrackIndex = -1;
        this.audioElement = new Audio();
        this.audioElement.volume = 0.5;

        this.shuffle = false;
        this.repeat = "off";

        this.playerArtworkElement = document.getElementById("now-playing-artwork");
        this.playerTitleElement = document.getElementById("now-playing-title");
        this.playerAlbumElement = document.getElementById("now-playing-album");

        this.audioElement.addEventListener("ended", () => this.handleTrackEnd());
    }

    setLibrary(musicLibrary) {
        this.musicLibrary = musicLibrary;
    }

    loadAlbum(album) {
        this.currentAlbum = album;
        this.currentTrackIndex = -1;
        renderTrackList(album);
    }

    playTrack(albumSlug, trackSlug) {
        const album = this.musicLibrary.getAlbum(albumSlug);
        if (!album) {
            console.error("Album not found:", albumSlug);
            return;
        }
        const track = this.musicLibrary.getTrack(albumSlug, trackSlug);
        if (!track) {
            console.error("Track not found:", trackSlug);
            return;
        }

        console.log(album, track);

        let audioData = this.musicLibrary.getTrackVocals(track);
        if (!audioData) {
            console.error("No vocal track available for:", trackSlug);
            return;
        }
        this.audioElement.src = audioData.url;
        this.audioElement.play();

        this.playerArtworkElement.src = album.bookThumbnail.distributionUrl;
        this.playerTitleElement.textContent = track.title;
        this.playerAlbumElement.textContent = album.title;
    }

    playRawTrackByUrl(url) {
        this.audioElement.src = url;
        this.audioElement.play();
    }

    togglePlayPause() {
        if (this.audioElement.paused) this.audioElement.play();
        else this.audioElement.pause();
        updatePlayPauseButton();
    }

    nextTrack() {
        if (this.shuffle) return this.playRandomTrack();

        if (this.currentTrackIndex < this.currentAlbum.tracks.length - 1)
            this.playTrack(this.currentTrackIndex + 1);
        else if (this.repeat === "all")
            this.playTrack(0);
    }

    prevTrack() {
        if (this.currentTrackIndex > 0)
            this.playTrack(this.currentTrackIndex - 1);
    }

    playRandomTrack() {
        const i = Math.floor(Math.random() * this.currentAlbum.tracks.length);
        this.playTrack(i);
    }

    handleTrackEnd() {
        if (this.repeat === "one") return this.playTrack(this.currentTrackIndex);
        this.nextTrack();
    }
}
