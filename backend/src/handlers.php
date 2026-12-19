<?php
declare(strict_types=1);

function normalize_book(array $row): array
{
    return [
        'isbn' => (string) $row['isbn'],
        'title' => (string) $row['title'],
        'author' => (string) $row['author'],
        'publisher' => (string) $row['publisher'],
        'year' => (int) $row['year'],
        'stock' => (int) $row['stock'],
        'category_id' => (int) $row['category_id'],
        'category_name' => (string) ($row['category_name'] ?? ''),
        'cover_url' => ($row['cover_url'] ?? null) !== null && $row['cover_url'] !== ''
            ? (string) $row['cover_url']
            : null,
        'created_at' => (string) ($row['created_at'] ?? ''),
        'updated_at' => (string) ($row['updated_at'] ?? ''),
    ];
}

function normalize_borrowing(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'user_id' => (int) $row['user_id'],
        'user_name' => (string) ($row['user_name'] ?? ''),
        'user_email' => (string) ($row['user_email'] ?? ''),
        'isbn' => (string) $row['isbn'],
        'title' => (string) ($row['title'] ?? ''),
        'author' => (string) ($row['author'] ?? ''),
        'cover_url' => ($row['cover_url'] ?? null) !== null && $row['cover_url'] !== ''
            ? (string) $row['cover_url']
            : null,
        'borrow_date' => (string) $row['borrow_date'],
        'due_date' => (string) $row['due_date'],
        'return_date' => ($row['return_date'] ?? null) !== null ? (string) $row['return_date'] : null,
        'status' => (string) $row['status'],
        'created_at' => (string) ($row['created_at'] ?? ''),
    ];
}

function find_book(string $isbn): ?array
{
    $stmt = db()->prepare(
        'SELECT b.*, c.category_name
         FROM books b
         JOIN categories c ON c.id = b.category_id
         WHERE b.isbn = ?'
    );
    $stmt->execute([$isbn]);
    $row = $stmt->fetch();

    return $row ? normalize_book($row) : null;
}

function find_borrowing(int $id): ?array
{
    $stmt = db()->prepare(
        "SELECT br.id, br.user_id, u.name AS user_name, u.email AS user_email,
                br.isbn, b.title, b.author, b.cover_url,
                br.borrow_date, br.due_date, br.return_date, br.status, br.created_at
         FROM borrowings br
         JOIN users u ON u.id = br.user_id
         JOIN books b ON b.isbn = br.isbn
         WHERE br.id = ?"
    );
    $stmt->execute([$id]);
    $row = $stmt->fetch();

    return $row ? normalize_borrowing($row) : null;
}

/* ---------------------------------------------------------------- Auth */

function handle_register(): never
{
    $data = body_json();
    $name = str_field($data, 'name');
    $email = strtolower(str_field($data, 'email'));
    $password = is_string($data['password'] ?? null) ? $data['password'] : '';

    $errors = [];
    if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
        $errors['name'] = 'Nama harus 2–100 karakter.';
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
        $errors['email'] = 'Format email tidak valid.';
    }
    if (strlen($password) < 8 || strlen($password) > 72) {
        $errors['password'] = 'Password harus 8–72 karakter.';
    }
    if ($errors) {
        fail('Periksa kembali data registrasi.', 422, $errors);
    }

    $check = db()->prepare('SELECT id FROM users WHERE email = ?');
    $check->execute([$email]);
    if ($check->fetch()) {
        fail('Email sudah terdaftar.', 409, ['email' => 'Email sudah terdaftar.']);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $pdo = db();
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, \'user\')'
        );
        $stmt->execute([$name, $email, $hash]);

        $userId = (int) $pdo->lastInsertId();
        $memberId = member_id_for($userId);
        $update = $pdo->prepare('UPDATE users SET member_id = ? WHERE id = ?');
        $update->execute([$memberId, $userId]);

        $fetch = $pdo->prepare(
            'SELECT id, member_id, name, email, role, created_at FROM users WHERE id = ?'
        );
        $fetch->execute([$userId]);
        $user = $fetch->fetch();
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    ok(public_user($user), 'Registrasi berhasil. Silakan login.', 201);
}

function handle_login(): never
{
    $data = body_json();
    $email = strtolower(str_field($data, 'email'));
    $password = is_string($data['password'] ?? null) ? $data['password'] : '';

    if ($email === '' || $password === '') {
        fail('Email dan password wajib diisi.', 422);
    }

    $stmt = db()->prepare(
        'SELECT id, member_id, name, email, password_hash, role, created_at FROM users WHERE email = ?'
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, (string) $user['password_hash'])) {
        fail('Email atau password salah.', 401);
    }

    if (password_needs_rehash((string) $user['password_hash'], PASSWORD_DEFAULT)) {
        $rehash = db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
        $rehash->execute([password_hash($password, PASSWORD_DEFAULT), (int) $user['id']]);
    }

    $token = issue_token((int) $user['id']);
    ok(
        ['token' => $token, 'user' => public_user($user)],
        'Login berhasil.'
    );
}

function handle_logout(): never
{
    $user = require_auth();
    $stmt = db()->prepare('DELETE FROM auth_tokens WHERE token_hash = ?');
    $stmt->execute([$user['token_hash']]);
    ok(null, 'Logout berhasil.');
}

function handle_me(): never
{
    $user = require_auth();
    ok(public_user($user));
}

function handle_update_profile(): never
{
    $user = require_auth();
    $data = body_json();
    $name = str_field($data, 'name');
    $newPassword = is_string($data['new_password'] ?? null) ? $data['new_password'] : '';
    $currentPassword = is_string($data['current_password'] ?? null) ? $data['current_password'] : '';

    $errors = [];
    if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
        $errors['name'] = 'Nama harus 2–100 karakter.';
    }

    $stmt = db()->prepare('SELECT password_hash FROM users WHERE id = ?');
    $stmt->execute([$user['id']]);
    $row = $stmt->fetch();
    if (!$row) {
        fail('Akun tidak ditemukan.', 404);
    }

    $passwordChanged = false;
    if ($newPassword !== '') {
        if (strlen($newPassword) < 8 || strlen($newPassword) > 72) {
            $errors['new_password'] = 'Password baru harus 8–72 karakter.';
        }
        if ($currentPassword === '' || !password_verify($currentPassword, (string) $row['password_hash'])) {
            $errors['current_password'] = 'Password saat ini salah.';
        }
    }

    if ($errors) {
        fail('Periksa kembali data profil.', 422, $errors);
    }

    if ($newPassword !== '') {
        $passwordChanged = true;
        $update = db()->prepare('UPDATE users SET name = ?, password_hash = ? WHERE id = ?');
        $update->execute([$name, password_hash($newPassword, PASSWORD_DEFAULT), $user['id']]);
    } else {
        $update = db()->prepare('UPDATE users SET name = ? WHERE id = ?');
        $update->execute([$name, $user['id']]);
    }

    if ($passwordChanged) {
        $revoke = db()->prepare('DELETE FROM auth_tokens WHERE user_id = ? AND token_hash <> ?');
        $revoke->execute([$user['id'], $user['token_hash']]);
    }

    $user['name'] = $name;
    ok(public_user($user), 'Profil berhasil diperbarui.');
}

/* ---------------------------------------------------------- Categories */

function handle_list_categories(): never
{
    $rows = db()->query(
        'SELECT c.id, c.category_name, COUNT(b.isbn) AS book_count
         FROM categories c
         LEFT JOIN books b ON b.category_id = c.id
         GROUP BY c.id, c.category_name
         ORDER BY c.category_name ASC'
    )->fetchAll();

    $categories = array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'category_name' => (string) $row['category_name'],
            'book_count' => (int) $row['book_count'],
        ];
    }, $rows);

    ok(['categories' => $categories, 'total' => count($categories)]);
}

function handle_create_category(): never
{
    require_admin();
    $data = body_json();
    $name = str_field($data, 'category_name');

    if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
        fail('Nama kategori harus 2–100 karakter.', 422, ['category_name' => 'Nama kategori harus 2–100 karakter.']);
    }

    $check = db()->prepare('SELECT id FROM categories WHERE LOWER(category_name) = LOWER(?)');
    $check->execute([$name]);
    if ($check->fetch()) {
        fail('Kategori sudah ada.', 409, ['category_name' => 'Kategori sudah ada.']);
    }

    $stmt = db()->prepare('INSERT INTO categories (category_name) VALUES (?)');
    $stmt->execute([$name]);

    ok(
        ['id' => (int) db()->lastInsertId(), 'category_name' => $name, 'book_count' => 0],
        'Kategori berhasil ditambahkan.',
        201
    );
}

function handle_update_category(int $id): never
{
    require_admin();
    $data = body_json();
    $name = str_field($data, 'category_name');

    if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
        fail('Nama kategori harus 2–100 karakter.', 422, ['category_name' => 'Nama kategori harus 2–100 karakter.']);
    }

    $exists = db()->prepare('SELECT id FROM categories WHERE id = ?');
    $exists->execute([$id]);
    if (!$exists->fetch()) {
        fail('Kategori tidak ditemukan.', 404);
    }

    $duplicate = db()->prepare('SELECT id FROM categories WHERE LOWER(category_name) = LOWER(?) AND id <> ?');
    $duplicate->execute([$name, $id]);
    if ($duplicate->fetch()) {
        fail('Kategori sudah ada.', 409, ['category_name' => 'Kategori sudah ada.']);
    }

    $stmt = db()->prepare('UPDATE categories SET category_name = ? WHERE id = ?');
    $stmt->execute([$name, $id]);

    ok(['id' => $id, 'category_name' => $name], 'Kategori berhasil diperbarui.');
}

function handle_delete_category(int $id): never
{
    require_admin();
    $exists = db()->prepare('SELECT id FROM categories WHERE id = ?');
    $exists->execute([$id]);
    if (!$exists->fetch()) {
        fail('Kategori tidak ditemukan.', 404);
    }

    $used = db()->prepare('SELECT COUNT(*) FROM books WHERE category_id = ?');
    $used->execute([$id]);
    if ((int) $used->fetchColumn() > 0) {
        fail('Kategori tidak dapat dihapus karena masih dipakai buku.', 409);
    }

    $stmt = db()->prepare('DELETE FROM categories WHERE id = ?');
    $stmt->execute([$id]);
    ok(null, 'Kategori berhasil dihapus.');
}

/* --------------------------------------------------------------- Books */

function handle_list_books(): never
{
    $search = trim((string) ($_GET['search'] ?? ''));
    $categoryId = isset($_GET['category_id']) && $_GET['category_id'] !== ''
        ? (int) $_GET['category_id']
        : null;

    $sql = 'SELECT b.*, c.category_name
            FROM books b
            JOIN categories c ON c.id = b.category_id';
    $where = [];
    $params = [];

    if ($search !== '') {
        $escaped = addcslashes($search, '%_\\');
        $like = '%' . $escaped . '%';
        $where[] = "(b.title LIKE ? ESCAPE '\\\\' OR b.author LIKE ? ESCAPE '\\\\')";
        $params[] = $like;
        $params[] = $like;
    }
    if ($categoryId !== null && $categoryId > 0) {
        $where[] = 'b.category_id = ?';
        $params[] = $categoryId;
    }
    if ($where) {
        $sql .= ' WHERE ' . implode(' AND ', $where);
    }
    $sql .= ' ORDER BY b.created_at DESC, b.title ASC';

    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $books = array_map('normalize_book', $stmt->fetchAll());

    ok(['books' => $books, 'total' => count($books)]);
}

function handle_get_book(string $isbn): never
{
    $book = find_book($isbn);
    if ($book === null) {
        fail('Buku tidak ditemukan.', 404);
    }
    ok($book);
}

function validate_book_fields(array $data): array
{
    $errors = [];
    $title = str_field($data, 'title');
    $author = str_field($data, 'author');
    $publisher = str_field($data, 'publisher');
    $year = int_field($data, 'year');
    $stock = int_field($data, 'stock');
    $categoryId = int_field($data, 'category_id');
    $coverUrl = str_field($data, 'cover_url');

    if ($title === '' || mb_strlen($title) > 255) {
        $errors['title'] = 'Judul wajib diisi, maksimal 255 karakter.';
    }
    if ($author === '' || mb_strlen($author) > 150) {
        $errors['author'] = 'Penulis wajib diisi, maksimal 150 karakter.';
    }
    if ($publisher === '' || mb_strlen($publisher) > 150) {
        $errors['publisher'] = 'Penerbit wajib diisi, maksimal 150 karakter.';
    }
    if ($year === null || $year < 1500 || $year > ((int) date('Y') + 1)) {
        $errors['year'] = 'Tahun terbit tidak valid.';
    }
    if ($stock === null || $stock < 0 || $stock > 100000) {
        $errors['stock'] = 'Stok harus berupa angka 0–100000.';
    }
    if ($categoryId === null || $categoryId < 1) {
        $errors['category_id'] = 'Kategori wajib dipilih.';
    }

    if ($coverUrl !== '') {
        if (strlen($coverUrl) > 500 || filter_var($coverUrl, FILTER_VALIDATE_URL) === false
            || preg_match('#^https?://#i', $coverUrl) !== 1) {
            $errors['cover_url'] = 'URL cover harus diawali http:// atau https://.';
        }
    } else {
        $coverUrl = null;
    }

    if (!$errors && $categoryId !== null) {
        $check = db()->prepare('SELECT id FROM categories WHERE id = ?');
        $check->execute([$categoryId]);
        if (!$check->fetch()) {
            $errors['category_id'] = 'Kategori tidak ditemukan.';
        }
    }

    return [$errors, [
        'title' => $title,
        'author' => $author,
        'publisher' => $publisher,
        'year' => $year,
        'stock' => $stock,
        'category_id' => $categoryId,
        'cover_url' => $coverUrl,
    ]];
}

function handle_create_book(): never
{
    require_admin();
    $data = body_json();
    $isbn = preg_replace('/\s+/', '', str_field($data, 'isbn')) ?? '';

    [$errors, $values] = validate_book_fields($data);
    if (preg_match('/^[0-9A-Za-z-]{5,20}$/', $isbn) !== 1) {
        $errors['isbn'] = 'ISBN harus 5–20 karakter (huruf, angka, atau tanda hubung).';
    }
    if ($errors) {
        fail('Periksa kembali data buku.', 422, $errors);
    }

    $check = db()->prepare('SELECT isbn FROM books WHERE isbn = ?');
    $check->execute([$isbn]);
    if ($check->fetch()) {
        fail('ISBN sudah terdaftar.', 409, ['isbn' => 'ISBN sudah terdaftar.']);
    }

    $stmt = db()->prepare(
        'INSERT INTO books (isbn, title, author, publisher, `year`, stock, category_id, cover_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $isbn,
        $values['title'],
        $values['author'],
        $values['publisher'],
        $values['year'],
        $values['stock'],
        $values['category_id'],
        $values['cover_url'],
    ]);

    ok(find_book($isbn), 'Buku berhasil ditambahkan.', 201);
}

function handle_update_book(string $isbn): never
{
    require_admin();
    if (find_book($isbn) === null) {
        fail('Buku tidak ditemukan.', 404);
    }

    $data = body_json();
    [$errors, $values] = validate_book_fields($data);
    if ($errors) {
        fail('Periksa kembali data buku.', 422, $errors);
    }

    $stmt = db()->prepare(
        'UPDATE books
         SET title = ?, author = ?, publisher = ?, `year` = ?, stock = ?, category_id = ?, cover_url = ?
         WHERE isbn = ?'
    );
    $stmt->execute([
        $values['title'],
        $values['author'],
        $values['publisher'],
        $values['year'],
        $values['stock'],
        $values['category_id'],
        $values['cover_url'],
        $isbn,
    ]);

    ok(find_book($isbn), 'Buku berhasil diperbarui.');
}

function handle_delete_book(string $isbn): never
{
    require_admin();
    if (find_book($isbn) === null) {
        fail('Buku tidak ditemukan.', 404);
    }

    $used = db()->prepare('SELECT COUNT(*) FROM borrowings WHERE isbn = ?');
    $used->execute([$isbn]);
    if ((int) $used->fetchColumn() > 0) {
        fail('Buku tidak dapat dihapus karena memiliki riwayat peminjaman.', 409);
    }

    try {
        $stmt = db()->prepare('DELETE FROM books WHERE isbn = ?');
        $stmt->execute([$isbn]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            fail('Buku tidak dapat dihapus karena masih dipakai data lain.', 409);
        }
        throw $e;
    }

    ok(null, 'Buku berhasil dihapus.');
}

/* ---------------------------------------------------------- Borrowings */

function handle_create_borrowing(): never
{
    $user = require_auth();
    if ($user['role'] === 'admin') {
        fail('Akun admin tidak dapat mengajukan peminjaman.', 403);
    }

    $data = body_json();
    $isbn = trim((string) ($data['isbn'] ?? ''));
    if ($isbn === '') {
        fail('ISBN wajib diisi.', 422, ['isbn' => 'ISBN wajib diisi.']);
    }

    $pdo = db();
    try {
        $pdo->beginTransaction();

        $stmt = $pdo->prepare('SELECT isbn, stock FROM books WHERE isbn = ? FOR UPDATE');
        $stmt->execute([$isbn]);
        $book = $stmt->fetch();
        if (!$book) {
            rollback_and_fail($pdo, 'Buku tidak ditemukan.', 404);
        }
        if ((int) $book['stock'] < 1) {
            rollback_and_fail($pdo, 'Stok buku habis.', 409);
        }

        $active = $pdo->prepare(
            "SELECT id FROM borrowings
             WHERE user_id = ? AND isbn = ? AND status IN ('menunggu', 'disetujui')
             LIMIT 1"
        );
        $active->execute([$user['id'], $isbn]);
        if ($active->fetch()) {
            rollback_and_fail($pdo, 'Masih ada peminjaman aktif untuk buku ini.', 409);
        }

        $insert = $pdo->prepare(
            "INSERT INTO borrowings (user_id, isbn, borrow_date, due_date, status)
             VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL " . LOAN_DAYS . " DAY), 'menunggu')"
        );
        $insert->execute([$user['id'], $isbn]);
        $borrowingId = (int) $pdo->lastInsertId();

        $update = $pdo->prepare('UPDATE books SET stock = stock - 1 WHERE isbn = ? AND stock > 0');
        $update->execute([$isbn]);
        if ($update->rowCount() !== 1) {
            rollback_and_fail($pdo, 'Stok buku habis.', 409);
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    ok(find_borrowing($borrowingId), 'Pengajuan peminjaman berhasil.', 201);
}

function handle_list_borrowings(): never
{
    $user = require_auth();

    $sql = "SELECT br.id, br.user_id, u.name AS user_name, u.email AS user_email,
                   br.isbn, b.title, b.author, b.cover_url,
                   br.borrow_date, br.due_date, br.return_date, br.status, br.created_at
            FROM borrowings br
            JOIN users u ON u.id = br.user_id
            JOIN books b ON b.isbn = br.isbn";
    $params = [];

    if ($user['role'] !== 'admin') {
        $sql .= ' WHERE br.user_id = ?';
        $params[] = $user['id'];
    }
    $sql .= ' ORDER BY br.created_at DESC, br.id DESC';

    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $borrowings = array_map('normalize_borrowing', $stmt->fetchAll());

    ok(['borrowings' => $borrowings, 'total' => count($borrowings)]);
}

function handle_update_borrowing(int $id): never
{
    require_admin();
    $data = body_json();
    $newStatus = str_field($data, 'status');

    if (!in_array($newStatus, ['disetujui', 'ditolak', 'dikembalikan'], true)) {
        fail('Status tidak valid.', 422, ['status' => 'Status harus disetujui, ditolak, atau dikembalikan.']);
    }

    $pdo = db();
    try {
        $pdo->beginTransaction();

        $find = $pdo->prepare('SELECT id, isbn FROM borrowings WHERE id = ?');
        $find->execute([$id]);
        $row = $find->fetch();
        if (!$row) {
            rollback_and_fail($pdo, 'Peminjaman tidak ditemukan.', 404);
        }

        // Kunci buku dulu agar urutan lock sama dengan pengajuan peminjaman.
        $bookLock = $pdo->prepare('SELECT isbn FROM books WHERE isbn = ? FOR UPDATE');
        $bookLock->execute([$row['isbn']]);
        $bookLock->fetch();

        $lock = $pdo->prepare('SELECT id, isbn, status FROM borrowings WHERE id = ? FOR UPDATE');
        $lock->execute([$id]);
        $borrowing = $lock->fetch();
        if (!$borrowing) {
            rollback_and_fail($pdo, 'Peminjaman tidak ditemukan.', 404);
        }

        $current = (string) $borrowing['status'];
        $allowed = [
            'menunggu' => ['disetujui', 'ditolak'],
            'disetujui' => ['dikembalikan'],
        ];
        if (!isset($allowed[$current]) || !in_array($newStatus, $allowed[$current], true)) {
            rollback_and_fail(
                $pdo,
                'Status tidak dapat diubah dari ' . $current . ' ke ' . $newStatus . '.',
                409
            );
        }

        if ($newStatus === 'dikembalikan') {
            $update = $pdo->prepare(
                "UPDATE borrowings SET status = ?, return_date = CURDATE() WHERE id = ?"
            );
            $update->execute([$newStatus, $id]);
        } else {
            $update = $pdo->prepare('UPDATE borrowings SET status = ? WHERE id = ?');
            $update->execute([$newStatus, $id]);
        }

        if (in_array($newStatus, ['ditolak', 'dikembalikan'], true)) {
            $restore = $pdo->prepare('UPDATE books SET stock = stock + 1 WHERE isbn = ?');
            $restore->execute([$borrowing['isbn']]);
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    ok(find_borrowing($id), 'Status peminjaman berhasil diperbarui.');
}

/* ------------------------------------------------------------ Dashboard */

function handle_dashboard(): never
{
    $user = require_auth();
    $pdo = db();
    $isAdmin = $user['role'] === 'admin';

    $totalTitles = (int) $pdo->query('SELECT COUNT(*) FROM books')->fetchColumn();
    $totalStock = (int) $pdo->query('SELECT COALESCE(SUM(stock), 0) FROM books')->fetchColumn();
    $totalCategories = (int) $pdo->query('SELECT COUNT(*) FROM categories')->fetchColumn();

    if ($isAdmin) {
        $pendingCount = (int) $pdo->query(
            "SELECT COUNT(*) FROM borrowings WHERE status = 'menunggu'"
        )->fetchColumn();
        $approvedCount = (int) $pdo->query(
            "SELECT COUNT(*) FROM borrowings WHERE status = 'disetujui'"
        )->fetchColumn();
        $highlight = $pdo->query(
            "SELECT br.id FROM borrowings br
             WHERE br.status IN ('menunggu', 'disetujui')
             ORDER BY FIELD(br.status, 'menunggu', 'disetujui'), br.created_at DESC, br.id DESC
             LIMIT 1"
        )->fetchColumn();
    } else {
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM borrowings WHERE user_id = ? AND status = ?');
        $stmt->execute([$user['id'], 'menunggu']);
        $pendingCount = (int) $stmt->fetchColumn();
        $stmt->execute([$user['id'], 'disetujui']);
        $approvedCount = (int) $stmt->fetchColumn();

        $stmt = $pdo->prepare(
            "SELECT br.id FROM borrowings br
             WHERE br.user_id = ? AND br.status IN ('menunggu', 'disetujui')
             ORDER BY br.created_at DESC, br.id DESC
             LIMIT 1"
        );
        $stmt->execute([$user['id']]);
        $highlight = $stmt->fetchColumn();
    }

    $latestBooks = array_map('normalize_book', $pdo->query(
        'SELECT b.*, c.category_name
         FROM books b
         JOIN categories c ON c.id = b.category_id
         ORDER BY b.created_at DESC, b.isbn DESC
         LIMIT 6'
    )->fetchAll());

    ok([
        'role' => $user['role'],
        'summary' => [
            'total_titles' => $totalTitles,
            'total_stock' => $totalStock,
            'total_categories' => $totalCategories,
            'pending_count' => $pendingCount,
            'approved_count' => $approvedCount,
        ],
        'highlight_loan' => $highlight ? find_borrowing((int) $highlight) : null,
        'latest_books' => $latestBooks,
    ]);
}
