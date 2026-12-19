# Garage — Full-Stack Sprint (Cars)

React (Vite) · Express · Sequelize · MySQL

A brand has many cars. A car belongs to one brand.

## Run

1. Copy `server/.env.example` to `server/.env` (and `client/.env.example` to `client/.env`), put your MySQL password in `server/.env` (`DB_PASSWORD=`) and create the database:
   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS garage;"
   ```
2. Terminal 1: `cd server` then `npm run dev`. Check http://localhost:5000/api/cars, which should show `[]`.
3. Terminal 2: `cd client` then `npm run dev`. Open http://localhost:5173.

## API

The site has an **API** page (http://localhost:5173/api) that documents these routes and lets you try each one live.

| Method | URL | Action |
| --- | --- | --- |
| GET | /api/cars | All cars, with their brand |
| GET | /api/cars/:id | One car |
| POST | /api/cars | Create `{ model, year?, price?, color?, brandId? }` |
| PUT | /api/cars/:id | Update `{ model, year?, price?, color?, brandId? }` |
| DELETE | /api/cars/:id | Delete |
| GET | /api/brands | All brands |
| GET | /api/brands/:id | One brand, with its cars |
| POST | /api/brands | Create `{ name, country? }` |
| PUT | /api/brands/:id | Update `{ name, country? }` |
| DELETE | /api/brands/:id | Delete (its cars are kept, without a brand) |
| GET | /api/contacts | All contact messages, newest first |
| POST | /api/contacts | Send `{ name, email, message, phone?, subject? }` |
| DELETE | /api/contacts/:id | Delete a message |
| POST | /api/upload | Upload an image (multipart field `image`), returns `{ url }` |

## Shape

```text
client/  .env · src/App.jsx · src/pages/CarsPage.jsx · src/components/CarCard.jsx
server/  .env · server.js · config/db.js · models/{Brand,Car,index}.js
         controller/{brand,car}Controller.js · routes/{brand,car}Routes.js
```
