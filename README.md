# Gaming Hub

## Project description

Gaming Hub is a web-based game catalogue and player backlog. Players can search and filter games, view game details, track games in a backlog, leave comments, and rate games from 1 to 5. Administrators can add and edit game information, remove games, comments, and ratings, and delete player accounts.

## Third-party packages

The backend uses `bcrypt` for password hashing, `cookie-parser` for cookies, `dotenv` for configuration, `express` for the server and API, `jsonwebtoken` for login tokens, and `mysql2` to connect to MySQL. The frontend uses plain HTML, CSS, and JavaScript and has no third-party packages.

## Steps to run

1. Start MySQL and create a database named `gaming_hub`.
2. Copy `backend/.env.example` to `backend/.env`. Set `DB_USER`, `DB_PASSWORD`, and `DB_NAME=gaming_hub`, and replace `JWT_SECRET` with a private value.
3. For HTTPS, place the local certificate files at `backend/certs/localhost-key.pem` and `backend/certs/localhost-cert.pem`. If they are missing, the backend starts using HTTP on port 5000.
4. In PowerShell, open the `backend` folder and run:

   ```powershell
   npm.cmd install
   npm.cmd start
   ```

   The backend creates the required tables and the preloaded administrator account. Keep the terminal open. The backend also serves the frontend, so a separate frontend server is not needed.
5. Open `https://localhost:5443` in a browser. A local certificate may show a browser warning. If HTTPS certificates are not set up, open `http://localhost:5000`.
