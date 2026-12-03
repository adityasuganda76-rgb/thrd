export async function onRequestGet(context) {
  const { params, env } = context;
  const id = params.id;

  // Abaikan jika mengakses file statis (.html, .css, .js) atau folder /v
  if (id === 'v' || id.includes('.')) {
    return context.next();
  }

  // Ambil kredensial Supabase dari Environment Variables Cloudflare
  const SUPABASE_URL = env.SUPABASE_URL;
  const SUPABASE_KEY = env.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return new Response("Konfigurasi Supabase belum diisi di Cloudflare.", { status: 500 });
  }

  // Cek apakah videy_id ada di tabel videos1 Supabase
  const apiUrl = `${SUPABASE_URL}/rest/v1/videos1?videy_id=eq.${encodeURIComponent(id)}&select=videy_id,title&limit=1`;

  const response = await fetch(apiUrl, {
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`
    }
  });

  if (!response.ok) {
    return new Response("Gagal terhubung ke database.", { status: 500 });
  }

  const data = await response.json();

  // Jika ID tidak ditemukan di Supabase, tampilkan 404
  if (!data || data.length === 0) {
    return new Response("404 - Video tidak ditemukan", { status: 404 });
  }

  // Jika ditemukan, tampilkan Halaman Jembatan (Tombol Biru)
  const html = `
  <!DOCTYPE html>
  <html lang="id">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>Lanjutkan Menonton</title>
    <style>
      body {
        margin: 0;
        background-color: #121212;
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100vh;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        padding: 20px;
        box-sizing: border-box;
      }
      .cta-btn {
        background-color: #0d6efd;
        color: #ffffff;
        text-decoration: none;
        padding: 20px 28px;
        border-radius: 12px;
        font-size: 1.25rem;
        font-weight: 500;
        width: 100%;
        max-width: 480px;
        text-align: left;
        box-shadow: 0 4px 15px rgba(13, 110, 253, 0.3);
        transition: transform 0.15s ease;
        line-height: 1.4;
      }
      .cta-btn:active {
        transform: scale(0.98);
      }
    </style>
  </head>
  <body>
    <a href="/v/?id=${encodeURIComponent(id)}" class="cta-btn">
      Klik untuk melanjutkan nonton video
    </a>
  </body>
  </html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html;charset=UTF-8" }
  });
}
