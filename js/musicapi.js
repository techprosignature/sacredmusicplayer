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