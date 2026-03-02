import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { userId, subscription } = req.body;
  const id = `${userId}_${subscription.endpoint.slice(-20)}`;
  const { error } = await supabase.from('push_subscriptions').upsert({ id, user_id: userId, subscription });
  if (error) return res.status(500).json({ error: error.message });
  res.status(200).json({ ok: true });
}
