# Gaming Hub

The project is kept in one repository with separate application folders:

- `backend/` — Node.js and Express API, database setup, and Postman collection.
- `frontend/` — browser interface using plain HTML, CSS, and JavaScript.

## Run the backend

1. Start MySQL and make sure `backend/.env` contains the database and server settings.
2. From this folder, run:

   ```powershell
   cd backend
   npm install
   npm start
   ```

The frontend will use the same server origin so the existing HTTP-only login cookies work without an added CORS package.
