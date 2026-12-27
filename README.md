# Bilregistret – GIK339 grupp 7

En Single Page Application för att lägga till, visa, ändra och ta bort bilar (CRUD).

- **Backend:** Node.js, Express och SQLite (better-sqlite3)
- **Frontend:** HTML, JavaScript (utan ramverk) och Bootstrap 5

## Starta projektet

```bash
cd server
npm install
npm run dev
```

Öppna sedan <http://localhost:3000> (servern visar även frontend) eller öppna `client/index.html` med Live Server.

Databasen `server/cars.db` skapas automatiskt med några exempelbilar första gången servern startar.

## API

| Metod  | Endpoint    | Beskrivning                          | Svar vid lyckat anrop |
| ------ | ----------- | ------------------------------------ | --------------------- |
| GET    | `/cars`     | Hämtar alla bilar                    | 200 + lista           |
| GET    | `/cars/:id` | Hämtar en bil                        | 200 + bil             |
| POST   | `/cars`     | Skapar en bil (JSON i body, utan id) | 201 + meddelande      |
| PUT    | `/cars`     | Uppdaterar en bil (id i body)        | 200 + meddelande      |
| DELETE | `/cars/:id` | Tar bort en bil                      | 200 + meddelande      |

Fel besvaras med `400` (ogiltig data), `404` (bilen finns inte) eller `500` (serverfel), alltid med ett meddelande i JSON.

## Struktur

```
server/
  server.js       API-endpoints
  db.js           databasanslutning, tabell och exempeldata
  validation.js   kontroll av inskickad data
client/
  index.html      den enda HTML-sidan
  css/style.css   egen styling ovanpå Bootstrap
  js/main.js      sidans tillstånd och händelser (formulär, knappar)
  js/api.js       alla fetch-anrop mot backend
  js/ui.js        skapar HTML för listan och meddelanden
  js/logos.js     hämtar märkesloggor
```

Kolumnen `color` styr designen: varje rad får en färgmarkering och en färgprick i bilens färg.

Märkesloggor hämtas från [car-logos-dataset](https://github.com/filippofilip95/car-logos-dataset).
