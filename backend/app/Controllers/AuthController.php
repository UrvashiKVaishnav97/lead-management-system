<?php
namespace App\Controllers;

class AuthController extends BaseController
{
    public function login()
    {
        $in = $this->request->getJSON(true) ?? [];
        $db = db_connect();
        $user = $db->table('users')->where('email', (string) ($in['email'] ?? ''))->get()->getRowArray();

        if (! $user || ! $user['is_active'] || ! password_verify((string) ($in['password'] ?? ''), $user['password'])) {
            return $this->response->setStatusCode(401)->setJSON(['message' => 'Invalid email or password']);
        }
        $token = bin2hex(random_bytes(32));
        $db->table('users')->where('id', $user['id'])->update([
            'token' => hash('sha256', $token),
            'token_expires' => date('Y-m-d H:i:s', time() + 86400),
        ]);
        return $this->response->setJSON(['token' => $token, 'user' => [
            'id' => $user['id'], 'name' => $user['name'], 'role' => $user['role'],
        ]]);
    }
}
