# Lead Management System (backend, part 1)
Needs PHP 8.1+ (intl, mbstring, mysqli), Composer, MySQL 8.
1. `composer create-project codeigniter4/appstarter api`
2. Copy `backend/app` over `api/app`.
3. In `api/app/Config/Filters.php`, add to `$aliases`: `'auth' => \App\Filters\AuthFilter::class,`
4. Import: `mysql -u root -p < database/schema.sql`
5. Copy `env` to `.env` and set:
       CI_ENVIRONMENT = development
       database.default.hostname = localhost
       database.default.database = lms
       database.default.username = root
       database.default.password = your_password
       database.default.DBDriver = MySQLi
6. `php spark serve` (http://localhost:8080)

Test logins: admin@test.com / Admin@123, user@test.com / User@123
