<?php
use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->post('api/login', 'AuthController::login');
$routes->group('api', ['filter' => 'auth'], static function ($routes) {
    $routes->post('logout', 'UserController::logout');
    $routes->get('users', 'UserController::index');
    $routes->post('users', 'UserController::create');
    $routes->put('users/(:num)', 'UserController::update/$1');

    $routes->post('leads/import', 'TransferController::import');
    $routes->get('leads/export', 'TransferController::export');

    $routes->get('dashboard', 'LeadController::dashboard');
    $routes->get('statuses', 'LeadController::statuses');
    $routes->get('leads', 'LeadController::index');
    $routes->post('leads', 'LeadController::create');
    $routes->get('leads/(:num)', 'LeadController::show/$1');
    $routes->put('leads/(:num)', 'LeadController::update/$1');
    $routes->delete('leads/(:num)', 'LeadController::delete/$1');
    $routes->post('leads/(:num)/updates', 'LeadController::addUpdate/$1');
});
