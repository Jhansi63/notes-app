const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.set("bufferCommands", false);

// Schema
const noteSchema = new mongoose.Schema({
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Note = mongoose.model("Note", noteSchema);

// Connect DB
mongoose.connect("mongodb+srv://test:test123@cluster0.akmvamr.mongodb.net/notesdb?retryWrites=true&w=majority")
.then(async () => {
  console.log("MongoDB connected");

  const ping = await mongoose.connection.db.admin().ping();
  console.log("DB ping success:", ping);

  app.listen(5000, () => console.log("Server running on port 5000"));
})
.catch(err => console.log("DB ERROR:", err));

// Routes

// GET
app.get("/notes", async (req, res) => {
  try {
    const notes = await Note.find();
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: "Fetch failed" });
  }
});

// POST
app.post("/notes", async (req, res) => {
  try {
    const note = new Note({ text: req.body.text });
    await note.save();
    res.json(note);
  } catch (err) {
    res.status(500).json({ error: "Save failed" });
  }
});

// UPDATE (NEW)
app.put("/notes/:id", async (req, res) => {
  try {
    const updated = await Note.findByIdAndUpdate(
      req.params.id,
      { text: req.body.text },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

// DELETE
app.delete("/notes/:id", async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});