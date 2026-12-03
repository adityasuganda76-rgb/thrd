export async function onRequestGet(context) {
  const { params, env } = context;
  const id = params.id;

  // Abaikan jika mengakses file statis (.html, .css, .js) atau halaman v, admin, add
  if (id === 'v' || id === 'admin' || id === 'add' || id.includes('.')) {
    return context.next();
  }

  const SUPABASE_URL = env.SUPABASE_URL;
  const SUPABASE_KEY = env.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return new Response("Konfigurasi Supabase belum diisi di Cloudflare.", { status: 500 });
  }

  const headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": `Bearer ${SUPABASE_KEY}`
  };

  // Cek bersamaan di tabel videos1 dan videos2
  const [res1, res2] = await Promise.all([
    fetch(`${SUPABASE_URL}/rest/v1/videos1?videy_id=eq.${encodeURIComponent(id)}&select=videy_id&limit=1`, { headers }),
    fetch(`${SUPABASE_URL}/rest/v1/videos2?videy_id=eq.${encodeURIComponent(id)}&select=videy_id&limit=1`, { headers })
  ]);

  const data1 = res1.ok ? await res1.json() : [];
  const data2 = res2.ok ? await res2.json() : [];

  // Jika tidak ada di kedua tabel, tampilkan 404
  if (data1.length === 0 && data2.length === 0) {
    return new Response("404 - Video tidak ditemukan", { status: 404 });
  }

  // Jika ada di salah satu tabel, render Halaman Jembatan (Tombol Biru)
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
