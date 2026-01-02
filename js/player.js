class PLAYER {
    constructor() {
        this.currentAlbum = null;
        this.currentTrackIndex = -1;
        this.audioElement = new Audio();
        this.audioElement.volume = 0.5;

        this.shuffle = false;
        this.repeat = "off";

        this.audioElement.addEventListener("ended", () => this.handleTrackEnd());
    }

    loadAlbum(album) {
        this.currentAlbum = album;
        this.currentTrackIndex = -1;
        renderTrackList(album);
    }

    playTrack(index) {
        this.currentTrackIndex = index;
        const track = this.currentAlbum.tracks[index];

        this.audioElement.src = track.audioUrl;
        this.audioElement.play();

        updateNowPlaying(track);
        highlightActiveTrack(index);
        updatePlayPauseButton();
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
