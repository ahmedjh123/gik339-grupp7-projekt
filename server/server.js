const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const { validateCar } = require('./validation');

const server = express();
const PORT = 3000;

server.use(cors());
server.use(express.json());

// Serverar även frontend, så att sidan kan öppnas på http://localhost:3000
// (Live Server fungerar också, eftersom API:et tillåter CORS)
server.use(express.static(path.join(__dirname, '..', 'client')));

/* ---------- GET /cars – hämta alla bilar ---------- */
server.get('/cars', (req, res) => {
  try {
    const cars = db.prepare('SELECT * FROM cars ORDER BY brand, model').all();
    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Kunde inte hämta bilarna.' });
  }
});

/* ---------- GET /cars/:id – hämta en bil ---------- */
server.get('/cars/:id', (req, res) => {
  try {
    const car = db.prepare('SELECT * FROM cars WHERE id = ?').get(req.params.id);

    if (!car) {
      return res.status(404).json({ message: 'Bilen hittades inte.' });
    }
    res.status(200).json(car);
  } catch (error) {
    res.status(500).json({ message: 'Kunde inte hämta bilen.' });
  }
});

/* ---------- POST /cars – skapa ny bil ---------- */
server.post('/cars', (req, res) => {
  const error = validateCar(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const { brand, model, year, price, fuel, color } = req.body;

    // id skickas inte med – det sätts av databasen (AUTOINCREMENT)
    const result = db
      .prepare(
        'INSERT INTO cars (brand, model, year, price, fuel, color) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(brand.trim(), model.trim(), year, price, fuel, color);

    res.status(201).json({
      message: `${brand} ${model} har lagts till.`,
      id: result.lastInsertRowid
    });
  } catch (error) {
    res.status(500).json({ message: 'Kunde inte spara bilen.' });
  }
});

/* ---------- PUT /cars – uppdatera bil (id i body) ---------- */
server.put('/cars', (req, res) => {
  const { id } = req.body;
  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: 'Ett giltigt id saknas.' });
  }

  const error = validateCar(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const { brand, model, year, price, fuel, color } = req.body;
    const result = db
      .prepare(
        'UPDATE cars SET brand = ?, model = ?, year = ?, price = ?, fuel = ?, color = ? WHERE id = ?'
      )
      .run(brand.trim(), model.trim(), year, price, fuel, color, id);

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Bilen som skulle uppdateras finns inte.' });
    }
    res.status(200).json({ message: `${brand} ${model} har uppdaterats.` });
  } catch (error) {
    res.status(500).json({ message: 'Kunde inte uppdatera bilen.' });
  }
});

/* ---------- DELETE /cars/:id – ta bort bil ---------- */
server.delete('/cars/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM cars WHERE id = ?').run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Bilen som skulle tas bort finns inte.' });
    }
    res.status(200).json({ message: 'Bilen har tagits bort.' });
  } catch (error) {
    res.status(500).json({ message: 'Kunde inte ta bort bilen.' });
  }
});

/* ---------- Felhantering ---------- */
// Okänd endpoint → 404 i JSON-format
server.use((req, res) => {
  res.status(404).json({ message: 'Endpointen finns inte.' });
});

// Fel som inte fångats ovan (t.ex. trasig JSON i body) → JSON-svar
server.use((error, req, res, next) => {
  const status = error.status || 500;
  const message = status === 400 ? 'Förfrågan innehåller ogiltig JSON.' : 'Ett oväntat fel uppstod.';
  res.status(status).json({ message });
});

server.listen(PORT, () => {
  console.log(`Servern körs på http://localhost:${PORT}`);
});


f
