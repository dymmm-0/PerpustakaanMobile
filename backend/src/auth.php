<?php
declare(strict_types=1);

function bearer_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? null;

    if ($header === null && function_exists('getallheaders')) {
        $headers = array_change_key_case(getallheaders(), CASE_LOWER);
        $header = $headers['authorization'] ?? null;
    }

    if (!is_string($header) || preg_match('/^Bearer\s+(\S+)$/i', trim($header), $matches) !== 1) {
        return null;
    }

    return $matches[1];
}

function auth_context(): ?array
{
    $token = bearer_token();
    if ($token === null) {
        return null;
    }

    $hash = hash('sha256', $token);
    $stmt = db()->prepare(
        'SELECT u.id, u.member_id, u.name, u.email, u.role, u.created_at, t.expires_at
         FROM auth_tokens t
         JOIN users u ON u.id = t.user_id
         WHERE t.token_hash = ?
         LIMIT 1'
    );
    $stmt->execute([$hash]);
    $row = $stmt->fetch();

    if (!$row) {
        return null;
    }

    if (strtotime((string) $row['expires_at']) <= time()) {
        $delete = db()->prepare('DELETE FROM auth_tokens WHERE token_hash = ?');
        $delete->execute([$hash]);
        return null;
    }

    return [
        'id' => (int) $row['id'],
        'member_id' => ($row['member_id'] ?? null) !== null && $row['member_id'] !== ''
            ? (string) $row['member_id']
            : null,
        'name' => (string) $row['name'],
        'email' => (string) $row['email'],
        'role' => (string) $row['role'],
        'created_at' => (string) ($row['created_at'] ?? ''),
        'token_hash' => $hash,
    ];
}

function require_auth(): array
{
    $user = auth_context();
    if ($user === null) {
        fail('Sesi tidak valid atau sudah berakhir. Silakan login kembali.', 401);
    }
    return $user;
}

function require_admin(): array
{
    $user = require_auth();
    if ($user['role'] !== 'admin') {
        fail('Akses khusus admin.', 403);
    }
    return $user;
}

function public_user(array $user): array
{
    return [
        'id' => (int) $user['id'],
        'member_id' => ($user['member_id'] ?? null) !== null && $user['member_id'] !== ''
            ? (string) $user['member_id']
            : null,
        'name' => (string) $user['name'],
        'email' => (string) $user['email'],
        'role' => (string) $user['role'],
        'created_at' => (string) ($user['created_at'] ?? ''),
    ];
}

function member_id_for(int $userId): string
{
    return sprintf('AGT-%06d', $userId);
}

function issue_token(int $userId): string
{
    $token = bin2hex(random_bytes(32));
    $hash = hash('sha256', $token);
    $expiresAt = date('Y-m-d H:i:s', time() + TOKEN_TTL_DAYS * 86400);

    $stmt = db()->prepare(
        'INSERT INTO auth_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)'
    );
    $stmt->execute([$userId, $hash, $expiresAt]);

    db()->exec('DELETE FROM auth_tokens WHERE expires_at < NOW()');

    return $token;
}
