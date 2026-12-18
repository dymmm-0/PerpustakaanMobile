<?php
declare(strict_types=1);

function json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ok(mixed $data = null, string $message = 'OK', int $status = 200): never
{
    json_response(['success' => true, 'message' => $message, 'data' => $data], $status);
}

function fail(string $message, int $status = 400, ?array $errors = null): never
{
    $payload = ['success' => false, 'message' => $message, 'data' => null];
    if ($errors !== null) {
        $payload['errors'] = $errors;
    }
    json_response($payload, $status);
}

function body_json(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $data = json_decode($raw, true);
    if (!is_array($data)) {
        fail('Body JSON tidak valid.', 400);
    }

    return $data;
}

function str_field(array $data, string $key): string
{
    $value = $data[$key] ?? '';
    return is_scalar($value) ? trim((string) $value) : '';
}

function int_field(array $data, string $key): ?int
{
    if (!array_key_exists($key, $data)) {
        return null;
    }

    $value = $data[$key];
    if (is_int($value)) {
        return $value;
    }
    if (is_string($value) && preg_match('/^-?\d+$/', trim($value)) === 1) {
        return (int) trim($value);
    }

    return null;
}

function rollback_and_fail(PDO $pdo, string $message, int $status, ?array $errors = null): never
{
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    fail($message, $status, $errors);
}
