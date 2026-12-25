<?php
namespace App\Controllers;

use App\Libraries\Auth;

class UserController extends BaseController
{
    private function json($data, int $code = 200)
    {
        return $this->response->setStatusCode($code)->setJSON($data);
    }

    private function isAdmin(): bool
    {
        return Auth::$user['role'] === 'admin';
    }

    public function logout()
    {
        db_connect()->table('users')->where('id', Auth::$user['id'])->update(['token' => null, 'token_expires' => null]);
        return $this->json(['message' => 'Logged out']);
    }

    public function index()
    {
        if (! $this->isAdmin()) {
            return $this->json(['message' => 'Admins only'], 403);
        }
        return $this->json(db_connect()->table('users')->select('id, name, email, role, is_active')->get()->getResultArray());
    }

    public function create()
    {
        return $this->save();
    }

    public function update($id)
    {
        return $this->save((int) $id);
    }

    private function save(?int $id = null)
    {
        if (! $this->isAdmin()) {
            return $this->json(['message' => 'Admins only'], 403);
        }
        $db = db_connect();
        $old = $id ? $db->table('users')->where('id', $id)->get()->getRowArray() : null;
        if ($id && ! $old) {
            return $this->json(['message' => 'User not found'], 404);
        }
        $in = $this->request->getJSON(true) ?? [];
        $data = [];
        foreach (['name', 'email', 'role', 'is_active', 'password'] as $f) {
            $default = $f === 'password' ? '' : ($old[$f] ?? ($f === 'is_active' ? '1' : ''));
            $data[$f] = (string) ($in[$f] ?? $default);
        }
        $ok = $this->validateData($data, [
            'name' => 'required|max_length[100]',
            'email' => 'required|valid_email|max_length[150]',
            'role' => 'required|in_list[admin,user]',
            'is_active' => 'required|in_list[0,1]',
            'password' => ($id ? 'permit_empty' : 'required') . '|min_length[8]|max_length[72]',
        ]);
        if (! $ok) {
            return $this->json(['errors' => $this->validator->getErrors()], 422);
        }
        $same = $db->table('users')->where('email', $data['email']);
        if ($id) {
            $same->where('id !=', $id);
        }
        if ($same->countAllResults()) {
            return $this->json(['errors' => ['email' => 'This email already exists']], 422);
        }
        // Stops the admin from locking themselves out
        if ($id === (int) Auth::$user['id'] && ($data['role'] !== 'admin' || $data['is_active'] !== '1')) {
            return $this->json(['message' => 'You cannot demote or deactivate yourself'], 422);
        }

        if ($data['password'] === '') {
            unset($data['password']);
        } else {
            $data['password'] = password_hash($data['password'], PASSWORD_DEFAULT);
        }
        if ($id) {
            if (isset($data['password']) || $data['is_active'] === '0') {
                $data['token'] = null; // force a new login
            }
            $db->table('users')->where('id', $id)->update($data);
            return $this->json(['message' => 'User updated']);
        }
        $db->table('users')->insert($data);
        return $this->json(['message' => 'User created', 'id' => $db->insertID()], 201);
    }
}
