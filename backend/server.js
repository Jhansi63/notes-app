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

// Routes FIRST (important)

// Root route (prevents "Cannot GET /")
app.get("/", (req, res) => {
  res.send("API running 🚀");
});

// GET
app.get("/notes", async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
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

// UPDATE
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

// Connect DB + start server
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");

    const ping = await mongoose.connection.db.admin().ping();
    console.log("DB ping success:", ping);

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => console.log("DB ERROR:", err));