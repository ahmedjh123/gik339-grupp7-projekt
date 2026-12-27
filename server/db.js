const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'cars.db'));

// Tabellen skapas automatiskt om den inte finns, så att varje
// gruppmedlem får en egen databas utan att .db-filen ligger i git.
db.prepare(
  `CREATE TABLE IF NOT EXISTS cars (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    brand TEXT    NOT NULL,
    model TEXT    NOT NULL,
    year  INTEGER NOT NULL,
    price INTEGER NOT NULL,
    fuel  TEXT    NOT NULL,
    color TEXT    NOT NULL
  )`
).run();

// Exempeldata första gången databasen skapas
const { count } = db.prepare('SELECT COUNT(*) AS count FROM cars').get();

if (count === 0) {
  const insert = db.prepare(
    'INSERT INTO cars (brand, model, year, price, fuel, color) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const seed = [
    ['Volvo', 'XC60', 2021, 389000, 'hybrid', '#1e3a8a'],
    ['Tesla', 'Model 3', 2022, 429000, 'el', '#b91c1c'],
    ['Saab', '9-3', 2008, 45000, 'bensin', '#15803d'],
    ['Volkswagen', 'Golf', 2017, 139000, 'diesel', '#9ca3af'],
    ['Porsche', '911', 2019, 1150000, 'bensin', '#111827']
  ];
  seed.forEach((car) => insert.run(...car));
}

module.exports = db;
