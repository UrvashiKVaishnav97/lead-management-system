<?php
namespace App\Filters;

use App\Libraries\Auth;
use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $token = str_replace('Bearer ', '', $request->getHeaderLine('Authorization'));
        $user = $token === '' ? null : db_connect()->table('users')
            ->where('token', hash('sha256', $token))
            ->where('token_expires >', date('Y-m-d H:i:s'))
            ->where('is_active', 1)->get()->getRowArray();

        if (! $user) {
            return service('response')->setStatusCode(401)->setJSON(['message' => 'Please log in']);
        }
        Auth::$user = $user;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null) {}
}
