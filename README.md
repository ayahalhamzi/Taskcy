# Taskcy – Student Task Manager (CSSE4103 project)

MERN stack + Redux Toolkit, structured like the PostIT App example:

```
client/src/components   React components (Header = navigation bar + search, Login, Register, Home, Tasks, Places ...)
client/src/features     Redux Toolkit slices (userSlice, taskSlice, categorySlice, placeSlice) with createAsyncThunk + axios
client/src/store        taskcyStore.jsx
server/index.js         connects to MongoDB and starts Express
server/app.js           all routes (/addTask, /allTasks/:email, /nearbyPlaces ...)
server/logic.js         server-side validation + business logic (pure functions, unit tested)
server/models           userModel, taskModel, categoryModel, placeModel
```

## Setup
1. `server/.env` (copy `.env.example`): `PORT`, `DB_USER`, `DB_PASS`, `DB_CLUSTER`, `DB` for MongoDB Atlas.
   (Named `DB_USER`/`DB_PASS` on purpose: `PWD` is already a shell variable on Linux/macOS and would not be read from `.env`.)
2. `cd server && npm install && npm run seed && npm run dev` – seed creates the demo user **sara@gmail.com / Sara@123**,
   5 categories, 8 tasks and 6 study places.
3. `cd client && npm install && npm run dev` (copy `.env.example` to `.env` if the server is not on `localhost:5000`).

## Docker
`docker compose up --build` → app + MongoDB on http://localhost:5000 (run `docker compose exec app node seed.js` once for demo data).

## Tests
`cd client && npm test` (11 Vitest + React Testing Library tests) · `cd server && npm test` (15 node:test tests, no database needed).

## Handbook checklist
| Requirement | Where |
|---|---|
| TextBox, Button, Dropdown, Radio, Checkbox, Date-picker | `TaskForm.jsx` |
| Navigation bar with search | `Header.jsx` (search text lives in `taskSlice`) |
| Redux Toolkit, sync + async | `features/*` (reducers + `createAsyncThunk`, loading/error flags) |
| Express CRUD per collection | `server/app.js` |
| Server-side validation + business logic | `server/logic.js` and the category-limit / archived rules in `app.js` |
| MongoDB ≥3 collections (≥5 docs, Text/Number/Boolean/Date) | TasksTbl, CategoriesTbl, PlacesTbl (+ UsersTbl for login) – `server/models`, `server/seedData.js` |
| Location-Based Service | `features/placeSlice.jsx` (browser Geolocation) + `GET /nearbyPlaces` (haversine distance on the server) |
| ≥4 automated tests | `client/src/test`, `server/test` |
| Docker | `Dockerfile`, `docker-compose.yml` |
| About the Developers | `components/About.jsx`, data in `client/src/data/aboutData.js` |

## Still to do by you
Fill in names/roles/AI-usage in `aboutData.js` and the report; deploy and demo Docker + deployment onsite; push to GitHub with commits from both members; adjust the approximate place coordinates in `seedData.js`.
