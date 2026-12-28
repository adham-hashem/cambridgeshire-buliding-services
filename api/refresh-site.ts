// Called by the dashboard after a project or service changes. Starts a new Vercel build so the
// static pages and sitemap.xml include the change. Set VERCEL_DEPLOY_HOOK_URL to switch it on.

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
  if (!hook || !supabaseUrl || !anonKey) return res.status(200).json({ refreshed: false });

  // Only signed-in dashboard users may start a build.
  const authorization = req.headers.authorization;
  if (!authorization) return res.status(401).json({ message: 'Not signed in' });

  try {
    const user = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: authorization } });
    if (!user.ok) return res.status(401).json({ message: 'Not signed in' });
    const build = await fetch(hook, { method: 'POST' });
    return res.status(build.ok ? 200 : 502).json({ refreshed: build.ok });
  } catch (error: any) {
    console.error('[Refresh site] Error:', error.message || error);
    return res.status(502).json({ refreshed: false });
  }
}
