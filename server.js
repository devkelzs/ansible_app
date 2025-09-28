// server.js - TaskMaster (very small)
const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'data.json');

// Ensure data file exists
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({ tasks: [] }));

function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE));
}
function writeData(obj) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(obj, null, 2));
}

// GET all tasks
app.get('/tasks', (req, res) => {
  const data = readData();
  res.json(data.tasks);
});

// POST create
app.post('/tasks', (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const data = readData();
  const id = Date.now().toString();
  const task = { id, title, done: false };
  data.tasks.push(task);
  writeData(data);
  res.status(201).json(task);
});

// PUT update
app.put('/tasks/:id', (req, res) => {
  const id = req.params.id;
  const data = readData();
  const t = data.tasks.find(x => x.id === id);
  if (!t) return res.status(404).json({ error: 'not found' });
  Object.assign(t, req.body);
  writeData(data);
  res.json(t);
});

// DELETE
app.delete('/tasks/:id', (req, res) => {
  const id = req.params.id;
  const data = readData();
  data.tasks = data.tasks.filter(x => x.id !== id);
  writeData(data);
  res.status(204).end();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`TaskMaster running on ${PORT}`));
