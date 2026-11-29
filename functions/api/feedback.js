// フィードバック集計（Pages Functions）
// POST /api/feedback {tool, result: "ok"|"ng", detail?} -> KVにカウント
// GET  /api/feedback?token=<STATS_TOKEN> -> 集計JSON（STATS_TOKEN未設定時は404）
// KVバインディング名: FEEDBACK_KV（Pages設定でバインドする。未設定でもサイトは動作し、送信は204で握る）
export async function onRequestPost(context) {
  let body;
  try { body = await context.request.json(); } catch (e) { return new Response('bad request', { status: 400 }); }
  const tool = String(body.tool || '');
  const result = body.result;
  const detail = String(body.detail || '').slice(0, 200);
  if (!/^[a-z0-9][a-z0-9/_-]{0,63}$/.test(tool) || (result !== 'ok' && result !== 'ng')) {
    return new Response('bad request', { status: 400 });
  }
  const kv = context.env.FEEDBACK_KV;
  if (kv) {
    const key = 'count:' + tool + ':' + result;
    const cur = parseInt((await kv.get(key)) || '0', 10) || 0;
    await kv.put(key, String(cur + 1));
    if (result === 'ng' && detail) {
      await kv.put('ng:' + tool + ':' + Date.now(), detail, { expirationTtl: 60 * 60 * 24 * 90 });
    }
  }
  return new Response(null, { status: 204 });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const token = context.env.STATS_TOKEN;
  if (!token || url.searchParams.get('token') !== token) {
    return new Response('not found', { status: 404 });
  }
  const kv = context.env.FEEDBACK_KV;
  if (!kv) return Response.json({ error: 'KV not bound' }, { status: 503 });
  const list = await kv.list({ prefix: 'count:' });
  const counts = {};
  for (const k of list.keys) {
    const parts = k.name.split(':');
    const result = parts.pop();
    const tool = parts.slice(1).join(':');
    counts[tool] = counts[tool] || {};
    counts[tool][result] = parseInt((await kv.get(k.name)) || '0', 10) || 0;
  }
  return Response.json(counts);
}
