const musicLibrary = new MusicAPI("https://techprosignature.github.io/musicapi/sacredmusic");

const player = new PLAYER();

async function main() {

    let albums = await musicLibrary.refreshData();

    player.setLibrary(musicLibrary);

    console.log(albums);

    await loadAlbums(albums);

    console.log("Loaded albums:", Object.keys(albums).length);
}

async function loadAlbums(albums) {
    const albumContainer = document.getElementById('album-list');
    albumContainer.innerHTML = '';

    albums.forEach(album => {
        const albumElement = document.createElement('div');
        albumElement.className = 'album';
        try {

            albumElement.innerHTML = `
            <img src="${album.bookThumbnail.distributionUrl}" alt="${album.title}" loading="lazy"/>
            <p>${album.title}</p>
        `;
            albumElement.addEventListener('click', () => playSongTest(album.slug));
        } catch (e) {
            console.error("Error loading album:", album, e);
        }
        albumContainer.appendChild(albumElement);
    });
}

async function playSongTest(albumSlug) {
    const album = musicLibrary.getAlbum(albumSlug);
    if (!album) {
        console.error("Album not found:", albumSlug);
        return;
    }
    player.playTrack(albumSlug, album.data[0].slug);
}

main();