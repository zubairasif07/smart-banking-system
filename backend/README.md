Smart Banking Backend (Laravel)

This folder contains scaffolding and ready-to-copy Laravel backend files for the "Smart Banking Management System".

Goal
- Provide a Laravel-based REST API connected to MySQL (database: `smart-bank` on XAMPP).

Quick start (recommended)
1. Ensure XAMPP is running (MySQL and Apache/PHP enabled). Create database `smart-bank` in phpMyAdmin.
2. Install Composer (https://getcomposer.org) and PHP (built into XAMPP).
3. From this workspace open a terminal and run:

```bash
cd backend
composer create-project laravel/laravel smartbank-backend
cd smartbank-backend
```

4. Copy files from `../stubs` into your new Laravel project (see mapping below). You can also copy `../sql/schema.sql` and import it into `smart-bank` if you prefer raw SQL.

5. Configure `.env` in `smartbank-backend` (DB settings):

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=smart-bank
DB_USERNAME=root
DB_PASSWORD=
```

6. Install dependencies, migrate and seed (if you used Laravel migrations/seeders provided):

```bash
php artisan migrate
php artisan db:seed
php artisan serve
```

7. The API will be available at `http://127.0.0.1:8000` (or use Apache virtual host pointing to `public/`).

Mapping (copy these stubs into the Laravel project):
- `stubs/routes_api.php` -> `routes/api.php`
- `stubs/Controllers/AuthController.php` -> `app/Http/Controllers/AuthController.php`
- `stubs/Controllers/UserController.php` -> `app/Http/Controllers/UserController.php`
- `stubs/Controllers/TransactionController.php` -> `app/Http/Controllers/TransactionController.php`
- `stubs/Models/User.php` -> `app/Models/User.php` (merge with default User model)
- `stubs/Models/Transaction.php` -> `app/Models/Transaction.php`
- `stubs/migrations/*.sql` -> run via `php artisan migrate` or import SQL
- `sql/schema.sql` -> optional: raw SQL schema to import

Notes
- These are implementation stubs to speed integration. After creating the Laravel project, copy files and run composer/npm installs as needed.
- If you want, I can attempt to run `composer create-project` here, but that requires Composer in the environment. I can instead generate full Laravel files inside this `backend` folder; tell me which you prefer.

Frontend integration (Sanctum / SPA)
- Configure the frontend dev server origin in `.env` with `VITE_API_URL` (example: `http://127.0.0.1:8000`).
- The SPA auth flow uses Laravel Sanctum cookie-based sessions. From the frontend, before calling the login endpoint call the CSRF endpoint and send credentials with cookies:

```bash
# from the frontend app (example using axios)
axios.get('http://127.0.0.1:8000/sanctum/csrf-cookie', { withCredentials: true })
axios.post('http://127.0.0.1:8000/login', { email, password }, { withCredentials: true })
axios.get('http://127.0.0.1:8000/api/user', { withCredentials: true })
```

- Ensure `SANCTUM_STATEFUL_DOMAINS` in the backend `.env` includes the frontend host (for dev: `localhost:5173`).
- CORS is configured to allow `http://localhost:5173` and supports credentials.

If you want, I can update the frontend auth flow to call the CSRF endpoint automatically (I already updated `frontend/src/services/api.ts` to include `initCsrf()`), and modify `AuthContext` to use the backend for login/register (with a local fallback).
