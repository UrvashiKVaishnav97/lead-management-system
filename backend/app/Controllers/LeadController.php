<?php
namespace App\Controllers;

use App\Libraries\Auth;

class LeadController extends BaseController
{
    // Every lead query starts here, so ownership is enforced in one place
    private function scoped()
    {
        $q = db_connect()->table('leads l')
            ->select('l.*, s.name AS status, u.name AS creator')
            ->join('statuses s', 's.id = l.status_id')
            ->join('users u', 'u.id = l.created_by');
        if (Auth::$user['role'] !== 'admin') {
            $q->where('l.created_by', Auth::$user['id']);
        }
        return $q;
    }

    private function find(int $id): ?array
    {
        return $this->scoped()->where('l.id', $id)->get()->getRowArray();
    }

    private function json($data, int $code = 200)
    {
        return $this->response->setStatusCode($code)->setJSON($data);
    }

    public function statuses()
    {
        return $this->json(db_connect()->table('statuses')->where('is_active', 1)->get()->getResultArray());
    }

    public function index()
    {
        $page = max(1, (int) $this->request->getGet('page'));
        $per = min(100, max(1, (int) ($this->request->getGet('per_page') ?? 10)));
        $search = trim((string) $this->request->getGet('search'));
        $status = (int) $this->request->getGet('status_id');

        $q = $this->scoped();
        if ($search !== '') {
            $q->groupStart()->like('l.name', $search)->orLike('l.phone', $search)->groupEnd();
        }
        if ($status) {
            $q->where('l.status_id', $status);
        }
        $total = $q->countAllResults(false);
        $rows = $q->orderBy('l.id', 'DESC')->limit($per, ($page - 1) * $per)->get()->getResultArray();

        return $this->json(['data' => $rows, 'meta' => [
            'current_page' => $page, 'per_page' => $per,
            'total' => $total, 'total_pages' => (int) ceil($total / $per),
        ]]);
    }

    public function show($id)
    {
        if (! $lead = $this->find((int) $id)) {
            return $this->json(['message' => 'Lead not found'], 404);
        }
        $lead['history'] = db_connect()->table('lead_updates h')
            ->select('h.*, s.name AS status, u.name AS user')
            ->join('statuses s', 's.id = h.status_id')->join('users u', 'u.id = h.created_by')
            ->where('h.lead_id', $id)->orderBy('h.id', 'DESC')->get()->getResultArray();
        return $this->json($lead);
    }

    private function save(?int $id = null)
    {
        $in = $this->request->getJSON(true) ?? [];
        $data = [];
        foreach (['name', 'country_code', 'phone', 'status_id'] as $f) {
            $data[$f] = trim((string) ($in[$f] ?? ''));
        }
        $ok = $this->validateData($data, [
            'name' => 'required|max_length[100]',
            'country_code' => 'required|regex_match[/^\+[1-9][0-9]{0,3}$/]',
            'phone' => 'required|regex_match[/^[0-9]{6,15}$/]',
            'status_id' => 'required|is_not_unique[statuses.id,is_active,1]',
        ]);
        if (! $ok) {
            return $this->json(['errors' => $this->validator->getErrors()], 422);
        }

        $db = db_connect();
        $dup = $db->table('leads')->where('country_code', $data['country_code'])->where('phone', $data['phone']);
        if ($id) {
            $dup->where('id !=', $id);
        }
        if ($dup->countAllResults()) {
            return $this->json(['errors' => ['phone' => 'This phone number already exists']], 422);
        }

        if ($id) {
            $db->table('leads')->where('id', $id)->update($data);
            return $this->json($this->find($id));
        }
        $db->table('leads')->insert($data + ['created_by' => Auth::$user['id']]);
        return $this->json($this->find($db->insertID()), 201);
    }

    public function create()
    {
        return $this->save();
    }

    public function update($id)
    {
        return $this->find((int) $id) ? $this->save((int) $id) : $this->json(['message' => 'Lead not found'], 404);
    }

    public function delete($id)
    {
        if (! $this->find((int) $id)) {
            return $this->json(['message' => 'Lead not found'], 404);
        }
        db_connect()->table('leads')->where('id', $id)->delete();
        return $this->json(['message' => 'Lead deleted']);
    }

    public function addUpdate($id)
    {
        if (! $this->find((int) $id)) {
            return $this->json(['message' => 'Lead not found'], 404);
        }
        $in = $this->request->getJSON(true) ?? [];
        $data = [];
        foreach (['status_id', 'message', 'next_date'] as $f) {
            $data[$f] = trim((string) ($in[$f] ?? ''));
        }
        $ok = $this->validateData($data, [
            'status_id' => 'required|is_not_unique[statuses.id,is_active,1]',
            'message' => 'required|max_length[2000]',
            'next_date' => 'permit_empty|valid_date[Y-m-d]',
        ]);
        if (! $ok) {
            return $this->json(['errors' => $this->validator->getErrors()], 422);
        }
        $data['next_date'] = $data['next_date'] ?: null;

        $db = db_connect();
        $db->transStart();
        $db->table('lead_updates')->insert($data + ['lead_id' => $id, 'created_by' => Auth::$user['id']]);
        $db->table('leads')->where('id', $id)->update(['status_id' => $data['status_id']]);
        $db->transComplete();
        return $this->json(['message' => 'Update saved'], 201);
    }

    public function dashboard()
    {
        $q = db_connect()->table('leads l')->select('s.name AS status, COUNT(*) AS total', false)
            ->join('statuses s', 's.id = l.status_id');
        if (Auth::$user['role'] !== 'admin') {
            $q->where('l.created_by', Auth::$user['id']);
        }
        $counts = $q->groupBy('s.name')->get()->getResultArray();
        $byStatus = [];
        foreach ($counts as $row) {
            $byStatus[$row['status']] = (int) $row['total'];
        }
        // Only each lead's latest history entry counts as its pending follow-up
        $upcoming = $this->scoped()
            ->select('h.next_date')
            ->join('lead_updates h', 'h.lead_id = l.id AND h.id = (SELECT MAX(id) FROM lead_updates WHERE lead_id = l.id)')
            ->where('h.next_date >=', date('Y-m-d'))
            ->orderBy('h.next_date')->limit(5)->get()->getResultArray();

        return $this->json([
            'total' => array_sum($byStatus),
            'by_status' => $byStatus,
            'upcoming' => $upcoming,
            'recent' => $this->scoped()->orderBy('l.updated_at', 'DESC')->limit(5)->get()->getResultArray(),
        ]);
    }
}
