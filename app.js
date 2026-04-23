const express = require('express');
const app = express();

const fs = require('fs');
const FILE = '/app/logs/notes.json';

let notes = [];
if (fs.existsSync(FILE)) {
  notes = JSON.parse(fs.readFileSync(FILE));
}


const APP_NAME = process.env.APP_NAME || 'Notes App';
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/notes', (req, res) => res.json(notes));

app.post('/notes', (req, res) => {
  const { note } = req.body;
  if (note) {
    notes.push(note);
    fs.writeFileSync(FILE, JSON.stringify(notes));
  }
  res.sendStatus(201);
});

app.get("/", (req, res) => {
  res.send(`
    <html>
      <head>
        <title>${APP_NAME}</title>
        <style>
          body { font-family: Arial; background: #0f172a; color: white; text-align: center; padding: 40px; }
          h1 { color: #38bdf8; }
          .card { background: #1e293b; padding: 20px; border-radius: 10px; width: 400px; margin: auto; box-shadow: 0 0 10px rgba(0,0,0,0.5); }
          input { padding: 10px; width: 70%; border-radius: 5px; border: none; }
          button { padding: 10px; background: #38bdf8; border: none; border-radius: 5px; cursor: pointer; }
          ul { list-style: none; padding: 0; }
          li { background: #334155; margin: 5px; padding: 8px; border-radius: 5px; }
        </style>
      </head>
      <body>
        <h1>${APP_NAME} 🚀</h1>
        <div class="card">
          <h3>Add Note</h3>
          <input id="noteInput" placeholder="Write something..." />
          <button onclick="addNote()">Add</button>
          <h3>Notes</h3>
          <ul id="notesList"></ul>
        </div>
        <script>
          async function fetchNotes() {
            const res = await fetch('/notes');
            const data = await res.json();
            const list = document.getElementById('notesList');
            list.innerHTML = "";
            data.forEach(n => {
              const li = document.createElement('li');
              li.innerText = n;
              list.appendChild(li);
            });
          }
          async function addNote() {
            const input = document.getElementById('noteInput');
            await fetch('/notes', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ note: input.value })
            });
            input.value = "";
            fetchNotes();
          }
          fetchNotes();
        </script>
      </body>
    </html>
  `);
});



app.get('/health', (req, res) => {
  res.status(200).contentType('text/plain').send('OK');
});

app.get('/ready', (req, res) => res.send('READY'));

app.listen(PORT, () => console.log(`${APP_NAME} running on port ${PORT}`));