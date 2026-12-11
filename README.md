# Gaming Hub

Gaming Hub is a game catalogue and player backlog website. Players can create an account, browse and search games, filter by genre, open game details, add games to a backlog, update their play status, leave comments, and give a rating from one to five. Admin tools support adding, editing, and removing games, and removing comments, ratings, and player accounts.

## Project folders

- `backend/` contains the Node.js and Express API, MySQL setup, and Postman collection.
- `frontend/` contains the website pages, styles, game artwork, and browser JavaScript. The backend serves these files, so a separate frontend server is not needed.

## Third-party packages

The backend uses these packages listed in `backend/package.json`:

- `bcrypt` hashes and checks passwords.
- `cookie-parser` reads request cookies.
- `dotenv` loads local configuration from `.env`.
- `express` provides the web server and API routes.
- `jsonwebtoken` creates and verifies login tokens.
- `mysql2` connects to the MySQL database.

The frontend uses plain HTML, CSS, and JavaScript; it has no separate third-party packages.

## Run locally

You need Node.js with npm and a running MySQL server.

1. Start MySQL and create a database, for example `gaming_hub`.
2. Copy `backend/.env.example` to `backend/.env`. Set the database user, password, and matching database name, plus a private `JWT_SECRET`. Keep `.env` private; Git ignores it.
3. Generate a local HTTPS certificate in PowerShell from the repository folder:

   ```powershell
   New-Item -ItemType Directory -Force .\backend\certs | Out-Null
   $rsa = [System.Security.Cryptography.RSA]::Create(2048)
   $request = [System.Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=localhost', $rsa, [System.Security.Cryptography.HashAlgorithmName]::SHA256, [System.Security.Cryptography.RSASignaturePadding]::Pkcs1)
   $names = [System.Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new()
   $names.AddDnsName('localhost') | Out-Null
   $request.CertificateExtensions.Add($names.Build()) | Out-Null
   $certificate = $request.CreateSelfSigned([DateTimeOffset]::UtcNow.AddMinutes(-5), [DateTimeOffset]::UtcNow.AddDays(365))
   [System.IO.File]::WriteAllText('.\backend\certs\localhost-cert.pem', "-----BEGIN CERTIFICATE-----`n$([Convert]::ToBase64String($certificate.RawData, [System.Base64FormattingOptions]::InsertLineBreaks))`n-----END CERTIFICATE-----`n")
   [System.IO.File]::WriteAllText('.\backend\certs\localhost-key.pem', "-----BEGIN PRIVATE KEY-----`n$([Convert]::ToBase64String($rsa.ExportPkcs8PrivateKey(), [System.Base64FormattingOptions]::InsertLineBreaks))`n-----END PRIVATE KEY-----`n")
   $certificate.Dispose(); $rsa.Dispose()
   ```

4. In PowerShell, run `cd backend`, then `npm.cmd install` and `npm.cmd start`.
5. Open `https://localhost:5443`. The local self-signed certificate causes a browser warning. `http://localhost:5000` redirects to HTTPS. The certificate and private key are for local coursework use and are ignored by Git.

The Postman collection is `backend/Gaming Hub.postman_collection.json`.
