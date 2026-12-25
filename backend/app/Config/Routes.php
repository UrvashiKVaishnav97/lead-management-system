<?php
use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->post('api/login', 'AuthController::login');
$routes->group('api', ['filter' => 'auth'], static function ($routes) {
    $routes->get('dashboard', 'LeadController::dashboard');
    $routes->get('statuses', 'LeadController::statuses');
    $routes->get('leads', 'LeadController::index');
    $routes->post('leads', 'LeadController::create');
    $routes->get('leads/(:num)', 'LeadController::show/$1');
    $routes->put('leads/(:num)', 'LeadController::update/$1');
    $routes->delete('leads/(:num)', 'LeadController::delete/$1');
    $routes->post('leads/(:num)/updates', 'LeadController::addUpdate/$1');
});
