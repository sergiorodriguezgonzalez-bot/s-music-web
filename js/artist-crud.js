// Estos nombres indican dónde cargar y guardar la lista de artistas.
const STORAGE_KEY = "s-music-artists";
const ARTISTS_JSON_PATH = "data/artists.json";

// Conecta JavaScript con el formulario, la galería, los campos, los botones y los mensajes.
const artistForm = document.querySelector("#artist-form");
const artistGallery = document.querySelector("#artist-gallery");
const artistIdInput = document.querySelector("#artist-id");
const artistNameInput = document.querySelector("#artist-name");
const artistGenreInput = document.querySelector("#artist-genre");
const artistDescriptionInput = document.querySelector("#artist-description");
const artistImageInput = document.querySelector("#artist-image");
const artistImageAltInput = document.querySelector("#artist-image-alt");
const artistFormTitle = document.querySelector("#artist-form-title");
const artistSubmitButton = document.querySelector("#artist-submit");
const artistCancelButton = document.querySelector("#artist-cancel");
const artistStatus = document.querySelector("#artist-status");

// Esta lista guarda los artistas mientras la página está abierta.
let artists = [];

// Primero carga los artistas guardados; usa el JSON inicial si aún no hay datos.
async function loadArtists() {
    // Busca en el navegador la lista que guardó esta persona.
    const savedArtists = localStorage.getItem(STORAGE_KEY);

    if (savedArtists) {
        try {
            // Convierte el texto JSON guardado en una lista de JavaScript.
            artists = JSON.parse(savedArtists);

            // Comprueba que los datos guardados sean una lista.
            if (!Array.isArray(artists)) {
                throw new Error("Saved data is not an array.");
            }
            return;
        } catch (error) {
            // Si los datos guardados están dañados, los borra para cargar la lista inicial.
            localStorage.removeItem(STORAGE_KEY);
        }
    }

    // Carga los artistas iniciales desde el archivo JSON.
    const response = await fetch(ARTISTS_JSON_PATH);
    if (!response.ok) {
        throw new Error("Could not load artists.json.");
    }

    // Lee el archivo JSON y guarda una copia en el navegador para la próxima visita.
    artists = await response.json();
    saveArtists();
}

// Guarda toda la lista como JSON en este navegador.
function saveArtists() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(artists));
}

// Crea un elemento de texto sin interpretar su contenido como código HTML.
function createTextElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    return element;
}

// Crea una tarjeta con la imagen, los datos y los botones del artista.
function createArtistCard(artist) {
    const card = document.createElement("figure");
    card.className = "artist-card";

    // Muestra la imagen del artista y su descripción accesible.
    const image = document.createElement("img");
    image.src = artist.image;
    image.alt = artist.imageAlt;
    image.loading = "lazy";
    card.append(image);

    const caption = document.createElement("figcaption");
    caption.append(createTextElement("h3", "", artist.name));
    caption.append(createTextElement("p", "artist-genre", artist.genre));
    caption.append(createTextElement("p", "", artist.description));

    // Guarda la acción y el ID en cada botón para encontrar el artista correcto.
    const actions = document.createElement("div");
    actions.className = "artist-actions";

    const editButton = createTextElement("button", "crud-button crud-button-secondary", "Editar");
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.dataset.artistId = artist.id;

    const deleteButton = createTextElement("button", "crud-button crud-button-danger", "Eliminar");
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.artistId = artist.id;

    actions.append(editButton, deleteButton);
    caption.append(actions);
    card.append(caption);
    return card;
}

// Limpia la galería y vuelve a crear una tarjeta por artista.
function renderArtists() {
    artistGallery.replaceChildren();

    // Muestra un mensaje sencillo cuando la lista está vacía.
    if (artists.length === 0) {
        artistGallery.append(createTextElement("p", "empty-gallery", "Todavía no hay artistas. Añade el primero con el formulario."));
        return;
    }

    artists.forEach((artist) => artistGallery.append(createArtistCard(artist)));
}

// Limpia el formulario y vuelve al modo para añadir un artista.
function resetArtistForm() {
    artistForm.reset();
    artistIdInput.value = "";
    artistFormTitle.textContent = "Añadir artista";
    artistSubmitButton.textContent = "Añadir artista";
    artistCancelButton.hidden = true;
    artistStatus.textContent = "";
}

// Busca un artista y copia sus datos actuales en el formulario.
function startEditingArtist(artistId) {
    const artist = artists.find((item) => item.id === artistId);
    if (!artist) return;

    artistIdInput.value = artist.id;
    artistNameInput.value = artist.name;
    artistGenreInput.value = artist.genre;
    artistDescriptionInput.value = artist.description;
    artistImageInput.value = artist.image;
    artistImageAltInput.value = artist.imageAlt;
    artistFormTitle.textContent = "Editar artista";
    artistSubmitButton.textContent = "Guardar cambios";
    artistCancelButton.hidden = false;
    artistStatus.textContent = `Editando a ${artist.name}.`;

    // Desplaza la página hasta el formulario y activa el campo del nombre.
    artistForm.scrollIntoView({ behavior: "smooth", block: "center" });
    artistNameInput.focus({ preventScroll: true });
}

// Gestiona tanto la creación de artistas como el guardado de cambios.
artistForm.addEventListener("submit", (event) => {
    // IMPORTANTE: Evita que el navegador recargue la página al enviar el formulario.
    event.preventDefault();

    // Lee los campos y quita los espacios sobrantes al principio y al final.
    const formData = new FormData(artistForm);
    const artistData = {
        name: formData.get("name").trim(),
        genre: formData.get("genre").trim(),
        description: formData.get("description").trim(),
        image: formData.get("image").trim(),
        imageAlt: formData.get("imageAlt").trim()
    };

    let statusMessage;

    // Si el ID oculto tiene valor, se edita; si está vacío, se añade.
    if (artistIdInput.value) {
        // Sustituye solo al artista editado y conserva los demás.
        artists = artists.map((artist) => artist.id === artistIdInput.value ? { ...artist, ...artistData } : artist);
        statusMessage = "Se han guardado los cambios del artista.";
    } else {
        // Crea un ID y añade el artista nuevo a la lista.
        const newArtist = {
            id: `artist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            ...artistData
        };
        artists.push(newArtist);
        statusMessage = `Se ha añadido a ${newArtist.name}.`;
    }

    // IMPORTANTE: Guarda el cambio, actualiza las tarjetas y limpia el formulario.
    saveArtists();
    renderArtists();
    resetArtistForm();
    artistStatus.textContent = statusMessage;
});

// Cancela la edición sin guardar los cambios del formulario.
artistCancelButton.addEventListener("click", resetArtistForm);

// Escucha los clics en la galería para gestionar los botones de todas las tarjetas.
artistGallery.addEventListener("click", (event) => {
    // Averigua qué botón se pulsó y a qué artista pertenece.
    const actionButton = event.target.closest("button[data-action]");
    if (!actionButton) return;

    const { action, artistId } = actionButton.dataset;
    const artist = artists.find((item) => item.id === artistId);
    if (!artist) return;

    // Editar rellena el formulario y termina aquí, sin ejecutar el borrado.
    if (action === "edit") {
        startEditingArtist(artistId);
        return;
    }

    // Elimina al artista solo después de pedir confirmación.
    if (action === "delete" && window.confirm(`¿Quieres eliminar a ${artist.name} de la galería?`)) {
        artists = artists.filter((item) => item.id !== artistId);
        saveArtists();
        renderArtists();
        artistStatus.textContent = `Se ha eliminado a ${artist.name}.`;
    }
});

// Al iniciar, carga la lista y dibuja las tarjetas; si falla, muestra un aviso.
loadArtists()
    .then(renderArtists)
    .catch(() => {
        artistGallery.append(createTextElement("p", "empty-gallery", "No se pudo cargar la galería. Abre el proyecto con Live Server y vuelve a intentarlo."));
    });ç

    /**/
    let boxColor = "green";

function listenOnChangeButton() {
    const changeButton = document.getElementById("change-button");
    changeButton.addEventListener("click", changeColors);
}

function changeColors() {
    console.log(`Se pulsó el botón para cambiar el color del fondo a ${boxColor}`);
    const colorBox = document.getElementById("color-box");
    const colorBoxes = document.getElementById("color-boxes");

    if (boxColor == "green") {
        boxColor = "white";
        colorBox.style.backgroundColor = "green";
        colorBoxes.style.backgroundColor = "white"; 
        return;
    }

    boxColor = "green";
    colorBox.style.backgroundColor = "white";
    colorBoxes.style.backgroundColor = "green";
}

listenOnChangeButton();

/**/
// Array inicial de objetos bicicleta 
let teams = [
    { team: "UD Las Palmas", points: 30 },
    { team: "Real Madrid", points: 25 },
    { team: "Barcelona", points: 20 },
];

function listenOnTeamFormSubmit() {
    const teamForm = document.getElementById("team-form");
    teamForm.addEventListener("submit", addTeam);
}

function addTeam(event) {
    event.preventDefault();
    const team = event.target.team.value;
    const points = event.target.points.value;

    if(!team || !points){
        console.log("Faltan datos.");
        return;
    }

    const newTeam = {
        team: team, points: points
    };

    teams.push(newTeam);

    console.log(`Se ha añadido el equipo ${team}`);

    showTeams();
}

function showTeams() {
    const teamListContainer = document.getElementById("team-list-container");

    let allTeams = "";

    for (let i = 0; i < teams.length; i++) {
        allTeams += `
            <div class="team-list-card">
                <p>${teams[i].team}</p>
                <p>(${teams[i].points} puntos)</p>
            </div>
        `;
    }

    teamListContainer.innerHTML = allTeams;
}

showTeams();
listenOnTeamFormSubmit();
