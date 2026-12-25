<?php
namespace App\Controllers;

use App\Libraries\Auth;

class TransferController extends BaseController
{
    private function json($data, int $code = 200)
    {
        return $this->response->setStatusCode($code)->setJSON($data);
    }

    public function import()
    {
        if (Auth::$user['role'] !== 'admin') {
            return $this->json(['message' => 'Admins only'], 403);
        }
        $file = $this->request->getFile('file');
        if (! $file || ! $file->isValid() || strtolower($file->getClientExtension()) !== 'csv' || $file->getSize() > 2097152) {
            return $this->json(['message' => 'Upload a CSV file of up to 2 MB'], 422);
        }
        $handle = fopen($file->getTempName(), 'r');
        $header = array_map(
            static fn ($h) => strtolower(trim((string) $h, " \t\xEF\xBB\xBF")),
            fgetcsv($handle, null, ',', '"', '') ?: []
        );
        if ($missing = array_diff(['name', 'country_code', 'phone', 'status'], $header)) {
            return $this->json(['message' => 'Missing columns: ' . implode(', ', $missing)], 422);
        }

        $db = db_connect();
        $statuses = [];
        foreach ($db->table('statuses')->where('is_active', 1)->get()->getResultArray() as $s) {
            $statuses[strtolower($s['name'])] = $s['id'];
        }

        $line = 1;
        $success = 0;
        $errors = [];
        while (($row = fgetcsv($handle, null, ',', '"', '')) !== false) {
            $line++;
            if ($row === [null]) {
                continue; // blank line
            }
            if (count($row) !== count($header)) {
                $errors[] = ['row' => $line, 'errors' => ['Wrong number of columns']];
                continue;
            }
            $r = array_map('trim', array_combine($header, $row));
            $code = '+' . ltrim($r['country_code'], '+'); // Excel often drops the +
            $status = $statuses[strtolower($r['status'])] ?? null;

            $bad = [];
            if ($r['name'] === '' || mb_strlen($r['name']) > 100) {
                $bad[] = 'Name is required (max 100 characters)';
            }
            if (! preg_match('/^\+[1-9][0-9]{0,3}$/', $code)) {
                $bad[] = 'Invalid country code';
            }
            if (! preg_match('/^[0-9]{6,15}$/', $r['phone'])) {
                $bad[] = 'Phone must be 6 to 15 digits';
            }
            if (! $status) {
                $bad[] = 'Unknown status';
            }
            if (! $bad && $db->table('leads')->where('country_code', $code)->where('phone', $r['phone'])->countAllResults()) {
                $bad[] = 'Duplicate phone number';
            }
            if ($bad) {
                $errors[] = ['row' => $line, 'errors' => $bad];
                continue;
            }
            $db->table('leads')->insert([
                'name' => $r['name'], 'country_code' => $code, 'phone' => $r['phone'],
                'status_id' => $status, 'created_by' => Auth::$user['id'],
            ]);
            $success++;
        }
        fclose($handle);
        return $this->json(['success' => $success, 'failed' => count($errors), 'errors' => $errors]);
    }

    public function export()
    {
        if (Auth::$user['role'] !== 'admin') {
            return $this->json(['message' => 'Admins only'], 403);
        }
        $q = db_connect()->table('leads l')
            ->select('l.name, l.country_code, l.phone, s.name AS status, u.name AS creator, l.created_at')
            ->join('statuses s', 's.id = l.status_id')->join('users u', 'u.id = l.created_by');
        $search = trim((string) $this->request->getGet('search'));
        if ($search !== '') {
            $q->groupStart()->like('l.name', $search)->orLike('l.phone', $search)->groupEnd();
        }
        if ($status = (int) $this->request->getGet('status_id')) {
            $q->where('l.status_id', $status);
        }

        $out = fopen('php://temp', 'r+');
        fputcsv($out, ['name', 'country_code', 'phone', 'status', 'creator', 'created_at'], ',', '"', '');
        foreach ($q->orderBy('l.id', 'DESC')->get()->getResultArray() as $row) {
            foreach (['name', 'creator'] as $f) {
                // Stops spreadsheet apps from running a name as a formula
                if (preg_match('/^[=+\-@]/', $row[$f])) {
                    $row[$f] = "'" . $row[$f];
                }
            }
            fputcsv($out, $row, ',', '"', '');
        }
        rewind($out);
        return $this->response->setHeader('Content-Type', 'text/csv; charset=UTF-8')
            ->setHeader('Content-Disposition', 'attachment; filename="leads.csv"')
            ->setBody(stream_get_contents($out));
    }
}
