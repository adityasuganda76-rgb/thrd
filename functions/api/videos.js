export async function onRequestGet(context) {
  const { request, env } = context;
  const pin = request.headers.get("X-Admin-Pin");

  // Validasi PIN dari Environment Variables Cloudflare
  if (!env.ADMIN_PIN || pin !== env.ADMIN_PIN) {
    return Response.json({ error: "PIN salah atau belum diset" }, { status: 401 });
  }

  const SUPABASE_URL = env.SUPABASE_URL;
  const SUPABASE_KEY = env.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return Response.json({ error: "Konfigurasi Supabase belum lengkap" }, { status: 500 });
  }

  const headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": `Bearer ${SUPABASE_KEY}`
  };

  // Ambil hingga 1000 data terbaru dari videos1 dan videos2 secara bersamaan
  const [res1, res2] = await Promise.all([
    fetch(`${SUPABASE_URL}/rest/v1/videos1?select=id,title,videy_id,kategori&order=id.desc&limit=1000`, { headers }),
    fetch(`${SUPABASE_URL}/rest/v1/videos2?select=id,title,videy_id,kategori&order=id.desc&limit=1000`, { headers })
  ]);

  const data1 = res1.ok ? await res1.json() : [];
  const data2 = res2.ok ? await res2.json() : [];

  // Gabungkan hasil dan tandai asal tabelnya
  const combined = [
    ...data1.map(item => ({ ...item, source: 'videos1' })),
    ...data2.map(item => ({ ...item, source: 'videos2' }))
  ];

  return Response.json({ videos: combined });
}
