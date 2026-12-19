<?php
declare(strict_types=1);

require_once __DIR__ . '/../src/config.php';
require_once __DIR__ . '/../src/db.php';

$memberId = trim((string) ($_GET['id'] ?? ''));
$member = null;

if (preg_match('/^AGT-\d{6,}$/', $memberId) === 1) {
    $stmt = db()->prepare(
        'SELECT name, member_id, created_at
         FROM users
         WHERE member_id = ? AND role = \'user\'
         LIMIT 1'
    );
    $stmt->execute([$memberId]);
    $member = $stmt->fetch() ?: null;
}

if ($member === null) {
    http_response_code(404);
}

$name = $member ? htmlspecialchars((string) $member['name'], ENT_QUOTES, 'UTF-8') : '';
$id = $member ? htmlspecialchars((string) $member['member_id'], ENT_QUOTES, 'UTF-8') : '';
$since = $member ? date('d/m/Y', strtotime((string) $member['created_at'])) : '';
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Verifikasi Kartu Anggota - Perpustakaan ATEKU</title>
  <style>
    :root {
      color-scheme: light;
      --paper: #f4ecdc;
      --paper-2: #e8dec6;
      --ink: #1f1c12;
      --accent: #6e371b;
      --rule: rgba(31, 28, 18, 0.15);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: var(--paper);
      color: var(--ink);
      font-family: "EB Garamond", Georgia, "Times New Roman", serif;
    }
    main {
      width: min(100%, 540px);
      border: 1px solid var(--accent);
      border-radius: 14px;
      background: #fbf6eb;
      padding: 30px;
    }
    .brand {
      margin: 0 0 26px;
      color: var(--accent);
      font-family: "IBM Plex Sans", system-ui, sans-serif;
      font-size: 10px;
      letter-spacing: 2.4px;
      text-transform: uppercase;
    }
    .kicker {
      margin: 0;
      color: var(--accent);
      font-family: "IBM Plex Sans", system-ui, sans-serif;
      font-size: 9px;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    h1 {
      margin: 6px 0 24px;
      font-size: clamp(30px, 8vw, 42px);
      font-weight: 400;
      line-height: 1.05;
      letter-spacing: -0.4px;
    }
    .name { font-style: italic; color: var(--accent); }
    dl {
      display: grid;
      grid-template-columns: 1fr 1.4fr;
      gap: 0;
      margin: 0;
      border-top: 1px solid var(--rule);
    }
    dt, dd {
      margin: 0;
      padding: 13px 0;
      border-bottom: 1px solid var(--rule);
    }
    dt {
      font-family: "IBM Plex Sans", system-ui, sans-serif;
      font-size: 9px;
      letter-spacing: 1.7px;
      text-transform: uppercase;
      opacity: 0.55;
    }
    dd { text-align: right; font-size: 18px; }
    .status {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      border: 1px solid var(--accent);
      border-radius: 999px;
      padding: 2px 10px;
      color: var(--accent);
      font-family: "IBM Plex Sans", system-ui, sans-serif;
      font-size: 10px;
      letter-spacing: 1.4px;
      text-transform: uppercase;
    }
    .status::before {
      content: "";
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
    }
    .note {
      margin: 24px 0 0;
      font-size: 15px;
      line-height: 1.5;
      opacity: 0.75;
    }
    .note.error { color: var(--accent); opacity: 1; }
    footer {
      margin-top: 30px;
      padding-top: 16px;
      border-top: 1px solid var(--rule);
      color: var(--accent);
      font-family: "IBM Plex Sans", system-ui, sans-serif;
      font-size: 8px;
      letter-spacing: 1.8px;
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  <main>
    <p class="brand">Perpustakaan ATEKU</p>

    <?php if ($member): ?>
      <p class="kicker">Keanggotaan terverifikasi</p>
      <h1>Kartu <span class="name">anggota</span>.</h1>
      <dl>
        <dt>Nama</dt>
        <dd><?= $name ?></dd>
        <dt>Nomor anggota</dt>
        <dd><?= $id ?></dd>
        <dt>Status</dt>
        <dd><span class="status">Aktif</span></dd>
        <dt>Terdaftar</dt>
        <dd><?= htmlspecialchars($since, ENT_QUOTES, 'UTF-8') ?></dd>
      </dl>
      <p class="note">Data ini berasal dari kartu anggota digital Perpustakaan ATEKU.</p>
    <?php else: ?>
      <p class="kicker">Verifikasi kartu</p>
      <h1>Kartu tidak <span class="name">ditemukan</span>.</h1>
      <p class="note error">QR ini tidak cocok dengan data anggota aktif. Hubungi pengelola perpustakaan bila kartu masih berlaku.</p>
    <?php endif; ?>

    <footer>Sistem Informasi Perpustakaan · Kelompok ATEKU</footer>
  </main>
</body>
</html>