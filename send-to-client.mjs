// Usage: TELEGRAM_BOT_TOKEN=... node send-to-client.mjs <chat_id>
const TOKEN = process.env.TELEGRAM_BOT_TOKEN
const CHAT_ID = process.argv[2] || process.env.TELEGRAM_CLIENT_CHAT_ID

if (!TOKEN || !CHAT_ID) {
  console.error('Set TELEGRAM_BOT_TOKEN and pass the client chat id: node send-to-client.mjs <chat_id>')
  process.exit(1)
}
const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: CHAT_ID,
    text: 'Assalomu alaykum! 👋\n\nSiz bilan bog\'lanishni xohlaymiz. Menejerimiz bilan to\'g\'ridan-to\'g\'ri muloqot qilish uchun quyidagi tugmani bosing 👇',
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[
        { text: '💬 Menejer bilan bog\'lanish', url: 'https://t.me/TARJUMAN_EDU' }
      ]]
    }
  })
})

const data = await res.json()
if (data.ok) {
  console.log('✅ Xabar yuborildi!')
} else {
  console.error('❌ Xato:', data.description)
}
