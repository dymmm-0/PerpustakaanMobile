<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Jakarta');

require_once __DIR__ . '/../src/config.php';
require_once __DIR__ . '/../src/db.php';
require_once __DIR__ . '/../src/http.php';
require_once __DIR__ . '/../src/auth.php';
require_once __DIR__ . '/../src/handlers.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Max-Age: 86400');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '');
$base = rtrim(dirname($scriptName), '/');

if ($base !== '' && $base !== '/' && strpos($path, $base) === 0) {
    $path = substr($path, strlen($base));
}
$path = trim($path, '/');
$segments = $path === '' ? [] : explode('/', $path);
if (($segments[0] ?? null) === 'api') {
    array_shift($segments);
}
$route = '/' . implode('/', $segments);

try {
    if ($method === 'GET' && $route === '/health') {
        ok(['time' => date('c')], 'API berjalan.');
    }
    if ($method === 'POST' && $route === '/auth/register') {
        handle_register();
    }
    if ($method === 'POST' && $route === '/auth/login') {
        handle_login();
    }
    if ($method === 'POST' && $route === '/auth/logout') {
        handle_logout();
    }
    if ($method === 'GET' && $route === '/auth/me') {
        handle_me();
    }
    if ($method === 'PUT' && $route === '/profile') {
        handle_update_profile();
    }
    if ($method === 'GET' && $route === '/dashboard') {
        handle_dashboard();
    }

    if ($method === 'GET' && $route === '/categories') {
        handle_list_categories();
    }
    if ($method === 'POST' && $route === '/categories') {
        handle_create_category();
    }
    if ($method === 'PUT' && preg_match('#^/categories/(\d+)$#', $route, $m) === 1) {
        handle_update_category((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/categories/(\d+)$#', $route, $m) === 1) {
        handle_delete_category((int) $m[1]);
    }

    if ($method === 'GET' && $route === '/books') {
        handle_list_books();
    }
    if ($method === 'POST' && $route === '/books') {
        handle_create_book();
    }
    if ($method === 'GET' && preg_match('#^/books/([^/]+)$#', $route, $m) === 1) {
        handle_get_book(rawurldecode($m[1]));
    }
    if ($method === 'PUT' && preg_match('#^/books/([^/]+)$#', $route, $m) === 1) {
        handle_update_book(rawurldecode($m[1]));
    }
    if ($method === 'DELETE' && preg_match('#^/books/([^/]+)$#', $route, $m) === 1) {
        handle_delete_book(rawurldecode($m[1]));
    }

    if ($method === 'POST' && $route === '/borrowings') {
        handle_create_borrowing();
    }
    if ($method === 'GET' && $route === '/borrowings') {
        handle_list_borrowings();
    }
    if ($method === 'PUT' && preg_match('#^/borrowings/(\d+)$#', $route, $m) === 1) {
        handle_update_borrowing((int) $m[1]);
    }

    fail('Endpoint tidak ditemukan.', 404);
} catch (PDOException $e) {
    error_log('[perpustakaan] PDOException: ' . $e->getMessage());
    fail('Terjadi kesalahan pada database.', 500);
} catch (Throwable $e) {
    error_log('[perpustakaan] ' . get_class($e) . ': ' . $e->getMessage());
    fail('Terjadi kesalahan pada server.', 500);
}
