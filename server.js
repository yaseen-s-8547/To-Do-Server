const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const DB_FILE = path.join(__dirname, 'db.json');

async function readDB() {
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return { tasks: [] };
    throw err;
  }
}

async function writeDB(data) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

const app = express();
app.use(cors());
app.use(express.json());

// CRUD routes
app.get('/tasks', async (req, res) => {
  const db = await readDB();
  res.json(db.tasks);
});

app.post('/tasks', async (req, res) => {
  const db = await readDB();
  const id = Date.now();
  const task = {
    id,
    title: req.body.title || 'Untitled',
    desc: req.body.desc || '',
    completed: false,
    createdAt: new Date().toISOString()
  };
  db.tasks.push(task);
  await writeDB(db);
  res.status(201).json(task);
});

app.put('/tasks/:id', async (req, res) => {
  const db = await readDB();
  const idx = db.tasks.findIndex(t => String(t.id) === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.tasks[idx] = { ...db.tasks[idx], ...req.body };
  await writeDB(db);
  res.json(db.tasks[idx]);
});

app.delete('/tasks/:id', async (req, res) => {
  const db = await readDB();
  const idx = db.tasks.findIndex(t => String(t.id) === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const deleted = db.tasks.splice(idx, 1);
  await writeDB(db);
  res.json(deleted[0]);
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
