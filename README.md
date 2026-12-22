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

## Demo accounts

On first start the server creates 3 users and shares the existing cars between them.
Each user sees their cars on **Mes voitures** and can only edit or delete their own.
Sami is the **admin**: only an admin can add, edit or delete brands and read contact messages.

| Name | Email | Password |
| --- | --- | --- |
| Sami (admin) | sami@garage.tn | password123 |
| Amira | amira@garage.tn | password123 |
| Youssef | youssef@garage.tn | password123 |

## API

🔒 = needs a login token: send `Authorization: Bearer <token>` (the token comes from register or login).

| Method | URL | Action |
| --- | --- | --- |
| POST | /api/auth/register | Create an account `{ name, email, password }`, returns `{ token, user }` |
| POST | /api/auth/login | Log in `{ email, password }`, returns `{ token, user }` |
| GET | /api/auth/me | 🔒 The logged-in user |
| GET | /api/cars | All cars, with their brand |
| GET | /api/cars/mine | 🔒 The logged-in user's cars |
| GET | /api/cars/:id | One car, with its brand and owner |
| POST | /api/cars | 🔒 Create `{ model, year?, price?, color?, brandId? }` |
| PUT | /api/cars/:id | 🔒 Owner only. Update `{ model, year?, price?, color?, brandId? }` |
| DELETE | /api/cars/:id | 🔒 Owner only. Delete |
| GET | /api/brands | All brands |
| GET | /api/brands/:id | One brand, with its cars |
| POST | /api/brands | 🔒 Admin only. Create `{ name, country? }` |
| PUT | /api/brands/:id | 🔒 Admin only. Update `{ name, country? }` |
| DELETE | /api/brands/:id | 🔒 Admin only. Delete (its cars are kept, without a brand) |
| GET | /api/contacts | 🔒 Admin only. All contact messages, newest first |
| POST | /api/contacts | Send `{ name, email, message, phone?, subject? }` |
| DELETE | /api/contacts/:id | 🔒 Admin only. Delete a message |
| POST | /api/upload | 🔒 Upload an image (multipart field `image`), returns `{ url }` |

## Shape

```text
client/  .env · src/App.jsx · src/pages/CarsPage.jsx · src/components/CarCard.jsx
server/  .env · server.js · config/db.js · models/{Brand,Car,index}.js
         controller/{brand,car}Controller.js · routes/{brand,car}Routes.js
```
