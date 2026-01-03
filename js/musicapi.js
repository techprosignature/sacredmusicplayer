class MusicAPI {
    constructor(baseURL) {
        this.baseURL = baseURL;
        this.albums = [];
    }

    async refreshData() {
        const response = await (await fetch(`${this.baseURL}/main.json`)).json();
        await this.processEntry(response.data.libraryData);

        return this.albums;
    }

    getAlbums() {
        return this.albums;
    }

    getTracksByAlbumSlug(slug) {
        const album = this.albums.find(a => a.slug === slug);
        return album ? album.data : [];
    }

    getTrack(albumSlug, trackSlug) {
        const album = this.albums.find(a => a.slug === albumSlug);
        if (!album) return null;

        const track = album.data.find(t => t.slug === trackSlug);
        return track || null;
    }

    getAlbum(albumSlug) {
        return this.albums.find(a => a.slug === albumSlug) || null;
    }

    getTrackVocalsByTrackSlug(albumSlug, trackSlug) {
        const album = this.albums.find(a => a.slug === albumSlug);
        if (!album) return [];

        const track = album.data.find(t => t.slug === trackSlug);
        if (!track) return [];

        const vocals = track.assets.find(a => a.assetType === "AUDIO_VOCAL");
        return vocals ? vocals.distributionUrl : null;
    }

    getTrackVocals(track) {
        if(!Array.isArray(track.assets) || track.assets.length === 0) return null;

        const priority = [
            "AUDIO_VOCAL",
            "AUDIO_VOCAL_CHILDREN",
            "AUDIO_VOCAL_CONGREGATION",
            "AUDIO_ACCOMPIAMENT"
        ];

        for(const type of priority) {
            const asset = track.assets.find(a => a.assetType === type);
            if(asset) return {type: type, url: asset.distributionUrl};
        }

        console.log(`No vocal asset found for track: ${track.slug}\nAvailable assets:`, track.assets);
        return null;
    }

    // Helper function to recursively process the library and store albums
    async processEntry(entryJson) {
        if (entryJson['$model'] !== 'musicLibraryItem') {
            const promises = [];
            for (const entry of entryJson.entries) {
                promises.push(this.processEntry(entry));
            }
            await Promise.all(promises);
        }
        else {
            const response = await (await globalThis.fetch(`${this.baseURL}/api/${entryJson.slug}.json`)).json();
            // fs.writeFileSync(path.join('sacredmusic', 'api', `${entryJson.slug}.json`), JSON.stringify(response, null, 2), 'utf8');

            let album = response;

            if(!entryJson.bookThumbnail) {
                console.warn("Missing thumbnail for album:", entryJson.slug);
                entryJson.bookThumbnail = {
                    distributionUrl: `https://assets.churchofjesuschrist.org/5a/c1/5ac1d5da4b74ec6e731b8117a3615fe53f347539/2020_go_and_do_youth_album.png`
                };
            }
            album.bookThumbnail = entryJson.bookThumbnail;
            album.title = entryJson.title;
            album.slug = entryJson.slug;
            this.albums.push(album);
        }
    }
}