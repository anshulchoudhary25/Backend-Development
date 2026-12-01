
const noteInput = document.getElementById("noteInput");
const addNoteBtn = document.getElementById("addNoteBtn");
const notesList = document.getElementById("notesList");

// Get notes from localStorage
function getNotes() {
    try {
        const raw = localStorage.getItem("notes");
        return raw ? JSON.parse(raw) : [];
    } catch (error) {
        return [];
    }
}

// Save notes to localStorage
function saveNotes(notes) {
    localStorage.setItem("notes", JSON.stringify(notes));
}

// Add a new note
function addNote() {
    const text = noteInput.value.trim();

    if (text === "") {
        alert("Please enter a note!");
        return;
    }

    const notes = getNotes();

    const newNote = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: null
    };

    notes.push(newNote);

    saveNotes(notes);
    noteInput.value = "";
    renderNotes();
}

// Display all notes
function renderNotes() {
    const notes = getNotes();

    notesList.innerHTML = "";

    if (notes.length === 0) {
        notesList.innerHTML =
            '<p class="empty-message">No notes yet. Add your first note!</p>';
        return;
    }

    notes.forEach(note => {
        const card = document.createElement("div");
        card.className = "note-card";

        const noteText = document.createElement("p");
        noteText.textContent = note.text;

        const date = document.createElement("small");
        date.textContent = "Created: " +
            new Date(note.createdAt).toLocaleString();

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.onclick = () => editNote(note.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteNote(note.id);

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(noteText);
        card.appendChild(date);
        card.appendChild(actions);

        notesList.appendChild(card);
    });
}

// Edit an existing note
function editNote(id) {
    const notes = getNotes();
    const note = notes.find(n => n.id === id);

    if (!note) return;

    const newText = prompt("Edit your note:", note.text);

    if (newText === null) return;

    if (newText.trim() === "") {
        alert("Note cannot be empty!");
        return;
    }

    note.text = newText.trim();
    note.updatedAt = new Date().toISOString();

    saveNotes(notes);
    renderNotes();
}

// Delete an individual note
function deleteNote(id) {
    const confirmDelete = confirm("Are you sure you want to delete this note?");

    if (!confirmDelete) return;

    const notes = getNotes().filter(n => n.id !== id);

    saveNotes(notes);
    renderNotes();
}

// Button click event
addNoteBtn.addEventListener("click", addNote);

// Display saved notes when page loads
renderNotes();
