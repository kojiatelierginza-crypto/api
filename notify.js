import webpush from 'web-push';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

webpush.setVapidDetails(
  'mailto:your@email.com',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { targetUserIds, title, body } = req.body;

  const { data: subs } = await supabase
    .from('push_subscriptions')
    .select('*')
    .in('user_id', targetUserIds);

  if (!subs || subs.length === 0) return res.status(200).json({ ok: true, sent: 0 });

  const results = await Promise.allSettled(
    subs.map((s) =>
      webpush.sendNotification(s.subscription, JSON.stringify({ title, body }))
    )
  );

  const sent = results.filter((r) => r.status === 'fulfilled').length;
  res.status(200).json({ ok: true, sent });
}
