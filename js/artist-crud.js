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
    });

//eje 1 Examen nuevo

// --- CAJA ROJA ---
let redBoxActualColor = "grey";

function listenOnRedButton() {
    const RED_BOX = document.getElementById("red-box");
    RED_BOX.addEventListener("click", changeRedColor);
}

function changeRedColor() {
    const RED_BOX = document.getElementById("red-box");
    if (redBoxActualColor == "grey") {
        RED_BOX.style.backgroundColor = "red";
        redBoxActualColor = "red";
        console.log("cambio el color a rojo");
        return;
    }

    RED_BOX.style.backgroundColor = "grey";
    redBoxActualColor = "grey";
    console.log("cambio el color a gris");
}
listenOnRedButton();


// --- CAJA AZUL ---
let blueBoxActualColor = "grey";

function listenOnBlueButton() {
    const BLUE_BOX = document.getElementById("blue-box");
    BLUE_BOX.addEventListener("click", changeBlueColor);
}

function changeBlueColor() {
    const BLUE_BOX = document.getElementById("blue-box");
    if (blueBoxActualColor == "grey") {
        BLUE_BOX.style.backgroundColor = "blue";
        blueBoxActualColor = "blue";
        console.log("cambio el color a azul");
        return;
    }

    BLUE_BOX.style.backgroundColor = "grey";
    blueBoxActualColor = "grey";
    console.log("cambio el color a gris");
}
listenOnBlueButton();


// --- CAJA VERDE ---
let greenBoxActualColor = "grey";

function listenOnGreenButton() {
    const GREEN_BOX = document.getElementById("green-box");
    GREEN_BOX.addEventListener("click", changeGreenColor);
}

function changeGreenColor() {
    const GREEN_BOX = document.getElementById("green-box");
    if (greenBoxActualColor == "grey") {
        GREEN_BOX.style.backgroundColor = "green";
        greenBoxActualColor = "green";
        console.log("cambio el color a verde");
        return;
    }

    GREEN_BOX.style.backgroundColor = "grey";
    greenBoxActualColor = "grey";
    console.log("cambio el color a gris");
}
listenOnGreenButton();

//ej2
let books = [
    {
        book: "Don Quijote de La Mancha",
        author:"Miguel de Cervantes"
    },
      {
        book: "Don Quijote de La Mancha",
        author:"Miguel de Cervantes"
    },
      {
        book: "Don Quijote de La Mancha",
        author:"Miguel de Cervantes"
    },
];

for (let i = 0; i < books.length; i++) {
    console.log(books[i].book);
    console.log(books[i].author);
}
for (let i = 0; i< books.length; i++){
    console.log(books[i].book);
}

let allBooks = "";
for(let i=0; i<books.length; i++){
allBooks +=`<p>${books[i].book}<\p>`;

}
containerExerciseTow.innerHTML = allBooks;
function duplicateClickedBookCard(id) {
    books.push(books[id]);
    showBooksCards();
}
function showInfoConsole(id){
    console.log(books[id].book);
}
function showInfoConsole(id){
    console.log(`El libro "${books[id].book}" está escrito por ${books[id].author}.`);
}

function listenOnResetButton() {
    const resetButton = document.getElementById("reset-button");
    resetButton.addEventListener("click", resetBoxes);
}

function resetBoxes() {
    const greyBoxes = document.querySelectorAll("#left-box, #right-box");

    for (let i = 0; i < greyBoxes.length; i++) {
        greyBoxes[i].style.borderRadius = "0";
        greyBoxes[i].style.backgroundColor = "grey";
    }
}

const leftBox = document.getElementById("left-box");
const rightBox = document.getElementById("right-box");

function listenOnBoxes() {
    leftBox.addEventListener("click", changeColorAndFormLeftBox);
    rightBox.addEventListener("click", changeColorAndFormRightBox);
}

function changeColorAndFormLeftBox() {
    leftBox.style.borderRadius = "50%";
    leftBox.style.backgroundColor = "blue";
}

function changeColorAndFormRightBox() {
    rightBox.style.borderRadius = "50%";
    rightBox.style.backgroundColor = "red";
}

listenOnBoxes();
listenOnResetButton();


let books = [
    { book: "Don Quijote de La Mancha", author: "Miguel de Cervantes" },
    { book: "Han cantado bingo", author: "Lana Corujo" },
    { book: "El Aliento de los Dioses", author: "Brandon Sanderson" }
];

function showBooksCards() {
    const containerExerciseTwo = document.getElementById("container-cards-exercise-02");
    let allBooks = "";

    for (let i = 0; i < books.length; i++) {
        allBooks += `
            <div id="cards-exercise-02">
                <p>${books[i].book}</p>
                <p>(${books[i].author})</p>
                <button onclick="duplicateClickedBookCard(${i})">Duplicar</button>
                <button onclick="showInfoBooksConsole(${i})">Información en Consola</button>
            </div>
        `;
    }

    containerExerciseTwo.innerHTML = allBooks;
}

function showInfoBooksConsole(id) {
    console.log(`El libro "${books[id].book}" está escrito por ${books[id].author}.`);
}

function duplicateClickedBookCard(id) {
    books.push(books[id]);
    showBooksCards();
}

showBooksCards();


//ultimo

let books = [
    { book: "Don Quijote de La Mancha", author: "Miguel de Cervantes" },
    { book: "Han cantado bingo", author: "Lana Corujo" },
    { book: "El Aliento de los Dioses", author: "Brandon Sanderson" }
];

// READ: mostrar todos los libros
function showBooksCards() {
    const container = document.getElementById("container-cards-exercise-02");

    let allBooks = "";

    for (let i = 0; i < books.length; i++) {
        allBooks += `
            <div id="cards-exercise-02">
                <p>${books[i].book}</p>
                <p>Autor: ${books[i].author}</p>

                <button onclick="showInfoBooksConsole(${i})">
                    Consultar
                </button>

                <button onclick="updateBook(${i})">
                    Modificar
                </button>

                <button onclick="deleteBook(${i})">
                    Eliminar
                </button>
            </div>
        `;
    }

    container.innerHTML = allBooks;
}

// CREATE: añadir un libro
function addBook() {
    let newBook = prompt("Introduce el nombre del libro:");
    let newAuthor = prompt("Introduce el autor:");

    if (newBook && newAuthor) {
        books.push({
            book: newBook,
            author: newAuthor
        });

        showBooksCards();
    }
}

// READ: consultar información en consola
function showInfoBooksConsole(id) {
    console.log(
        `El libro "${books[id].book}" está escrito por ${books[id].author}.`
    );
}

// UPDATE: modificar un libro
function updateBook(id) {
    let newBook = prompt("Introduce el nuevo nombre:", books[id].book);
    let newAuthor = prompt("Introduce el nuevo autor:", books[id].author);

    if (newBook && newAuthor) {
        books[id].book = newBook;
        books[id].author = newAuthor;

        showBooksCards();
    }
}

// DELETE: eliminar un libro
function deleteBook(id) {
    books.splice(id, 1);

    showBooksCards();
}

// Mostrar los libros al iniciar
showBooksCards();
