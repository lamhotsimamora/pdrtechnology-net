<?php
// Pengaturan form kerja sama. Isi bagian SMTP supaya email tidak masuk spam.
return [
    'to'        => 'admin@pdrtechnology.net',      // penerima
    'from'      => 'admin@pdrtechnology.net',      // harus alamat di domain sendiri
    'from_name' => 'Website PDR Technology',

    // Buat atau lihat di cPanel > Email Accounts > Connect Devices.
    // Selama 'pass' kosong, email dikirim lewat fungsi mail() bawaan hosting.
    'smtp' => [
        'host'   => 'mail.pdrtechnology.net',
        'port'   => 465,                            // 465 = ssl, 587 = tls
        'secure' => 'ssl',
        'user'   => 'admin@pdrtechnology.net',
        'pass'   => '',
    ],

    // CORS: website yang boleh memakai API ini
    'origins' => ['https://www.pdrtechnology.net', 'https://pdrtechnology.net', 'http://localhost', 'http://localhost:8000'],

    'max_per_hour' => 5,                            // batas kiriman per alamat IP
];
