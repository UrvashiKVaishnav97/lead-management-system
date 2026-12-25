# Lead Management System
React (Vite), Bootstrap, Axios, CodeIgniter 4 REST API, MySQL.

## Prerequisites
PHP 8.2+ (intl, mbstring, mysqli, zip), Composer, MySQL or MariaDB, Node.js 22+, Git.

## Setup
1. Import `database/schema.sql` (it creates the `lms` database).
2. Backend:

       cd api
       composer install
       copy env .env

   Add to `.env` (change the port and password to match your MySQL):

       CI_ENVIRONMENT = development
       database.default.hostname = 127.0.0.1
       database.default.port = 3306
       database.default.database = lms
       database.default.username = root
       database.default.password =
       database.default.DBDriver = MySQLi

   Run `php spark serve` (http://localhost:8080).
3. Frontend, in a second terminal:

       cd frontend
       npm install
       npm run dev

   Open http://localhost:5173. Vite forwards `/api` to the backend.

## Sample logins (local testing only)
- Admin: admin@test.com / Admin@123
- User: user@test.com / User@123

## Notes
- Ownership is enforced in the API. Another user's lead returns 404.
- Phone numbers are stored as digits, unique together with the country code.
- CSV import columns: `name,country_code,phone,status`.
- Optional status management is not implemented.
