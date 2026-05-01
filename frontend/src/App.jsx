import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [text, setText] = useState("");
  const [notes, setNotes] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  const fetchNotes = async () => {
    const res = await fetch("http://localhost:5000/notes");
    const data = await res.json();
    setNotes(data);
  };

  const addNote = async () => {
    if (!text.trim()) return;

    await fetch("http://localhost:5000/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text })
    });

    setText("");
    fetchNotes();
  };

  const deleteNote = async (id) => {
    await fetch(`http://localhost:5000/notes/${id}`, {
      method: "DELETE"
    });
    fetchNotes();
  };

  const updateNote = async (id) => {
    if (!editText.trim()) return;

    await fetch(`http://localhost:5000/notes/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: editText })
    });

    setEditId(null);
    setEditText("");
    fetchNotes();
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h1>📝 Notes App</h1>

        {/* Input */}
        <div className="input-box">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write something..."
          />
          <button onClick={addNote} disabled={!text.trim()}>
            Add
          </button>
        </div>

        {/* Notes */}
        <div className="notes">
          {notes.length === 0 && <p className="empty">No notes yet</p>}

          {notes.map((note) => (
            <div className="note" key={note._id}>
              {editId === note._id ? (
                <>
                  <input
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <button onClick={() => updateNote(note._id)}>Save</button>
                </>
              ) : (
                <>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontWeight: "500" }}>{note.text}</span>

                    <small style={{ color: "gray" }}>
                      {note.createdAt
                        ? new Date(note.createdAt).toLocaleString()
                        : "Just now"}
                    </small>
                  </div>

                  <div>
                    <button
                      onClick={() => {
                        setEditId(note._id);
                        setEditText(note.text);
                      }}
                    >
                      ✏️
                    </button>

                    <button onClick={() => deleteNote(note._id)}>✕</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;