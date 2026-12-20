// Vercel serverless function: saytdagi arizani Telegram botga yuboradi.
// Vercel > Settings > Environment Variables:
//   TELEGRAM_BOT_TOKEN - @BotFather bergan token
//   TELEGRAM_CHAT_ID   - xabar keladigan chat/guruh ID raqami

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').slice(0, 500);
}

module.exports = async function (req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return res.status(500).json({ error: 'Bot sozlanmagan' });

  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }

  if (b.website) return res.status(200).json({ ok: true }); // spam-bot tuzog'i
  if (!b.name || !b.phone) return res.status(400).json({ error: 'Ism va telefon majburiy' });

  const text =
    '🆕 <b>Yangi ariza — BuxHisob</b>\n\n' +
    '👤 <b>Ism:</b> ' + esc(b.name) + '\n' +
    '📞 <b>Telefon:</b> ' + esc(b.phone) + '\n' +
    '🏢 <b>Kompaniya:</b> ' + (esc(b.company) || '—') + '\n' +
    '📦 <b>Tarif:</b> ' + (esc(b.plan) || '—') + '\n' +
    '💬 <b>Izoh:</b> ' + (esc(b.comment) || '—') + '\n\n' +
    '🕒 ' + new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' });

  try {
    const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: 'HTML' })
    });
    const j = await r.json();
    if (!j.ok) return res.status(502).json({ error: 'Telegram xatosi' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ error: 'Telegramga ulanib bo\'lmadi' });
  }
};
