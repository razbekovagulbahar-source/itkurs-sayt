# ITKurs — maktab o'quvchilari uchun IT kursi sayti (Shanazarov Qiyas bilan)

Statik sayt + kichik Node.js server. Arizalar `t.me/ITkurs2` Telegram kanaliga yuboriladi.
Hech qanday qo'shimcha paket talab qilmaydi (faqat Node.js 18+).

## 1. Telegram botini tayyorlash

1. Telegramda **@BotFather** ga yozib, `/newbot` buyrug'i bilan bot yaratang va tokenni oling.
2. Botni `ITkurs2` kanaliga qo'shing va unga **admin** qilib, xabar yuborish huquqini bering.
   Aks holda bot kanalga yozolmaydi.
3. Tokenni hech qaerga yozmang (kodga, faylga yoki saytga). Faqat muhit o'zgaruvchisi sifatida bering.

## 2. Serverni ishga tushirish

PowerShell (Windows):

```powershell
cd sayt
$env:TELEGRAM_BOT_TOKEN=" BotFatherga bergan tokeningiz "
npm start
```

Doimiy saqlash uchun:

```powershell
[Environment]::SetEnvironmentVariable("TELEGRAM_BOT_TOKEN", "TOKEN", "User")
```

Linux / macOS:

```bash
cd sayt
TELEGRAM_BOT_TOKEN="TOKEN" npm start
```

Keyin brauzerda **http://localhost:3000** ni oching.

## 3. Sozlamalar

| O'zgaruvchi | Tavsif | Standart |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | @BotFather tokeni (majburiy) | — |
| `TELEGRAM_CHAT_ID` | Kanal ID'si | `@ITkurs2` |
| `PORT` | Server porti | `3000` |

Agar kanal username'i o'zgarsa, `TELEGRAM_CHAT_ID` ni yangisiga o'rnating. Kanalning
`@ITkurs2` ko'rinishidagi username'i ham, `-100...` ko'rinishidagi ID'si ham ishlaydi.

## 4. Qanday ishlaydi

- Forma brauzerda tekshiriladi, keyin `POST /api/ariza` ga JSON yuboradi.
- `server.js` ma'lumotlarni yana bir bor tekshiradi, so'ng Telegram Bot API orqali kanalga yuboradi.
- Kanalga keladigan xabar:

```text
🆕 Yangi ariza — IT kursi
👨‍🏫 Shanazarov Qiyas bilan

👤 Ism: Alisher
📞 Telefon: +998 90 123 45 67
🏫 Maktab: 12-maktab
🎓 Sinf: 7-sinf
💬 Xabar: ...
🕒 Vaqt: ...
```

- Bitta IP dan 1 daqiqada eng ko'pi bilan 5 ta ariza qabul qilinadi.

## 5. Internetga joylashtirish

GitHub repo: https://github.com/razbekovagulbahar-source/itkurs-sayt

Sayt allaqachon ishga tushirilgan: **https://itkurs-sayt.onrender.com**
Telegram yetkazib berish ham ishlaydi: Render Environment'da token qo'yilgan, bot `@ITkurs2`
kanaliga admin qilib qo'shildi va sinov arizasi kanalga keldi.
GitHub, Render va `itkurs.uz` domenining hozirgi holati va qolgan qadamlar: `DEPLOY.md`.

`sayt` papkasini Render, Railway, Fly.io yoki oddiy VPS ga yuklab, `npm start` ni ishga
tushiring va `TELEGRAM_BOT_TOKEN` ni hosting boshqaruv panelidagi environment variable sifatida
kiriting. Statik faylni to'g'ridan-to'g'ri ochish (`index.html` ni ikki marta bosish) yetarli
emas: `/api/ariza` ishlashi uchun server kerak.

## Fayllar

- `index.html` — matn va bo'limlar
- `styles.css` — dizayn va moslashuvchanlik
- `script.js` — menyu, animatsiya, forma yuborish
- `server.js` — statik fayllar + Telegram yuborish
- `package.json` — `npm start` buyrugi
- `img/logo it.jpg` — siz bergan asl logotip (2048×2048)
- `img/logo-it-160.jpg` — header/footer va favicon uchun uning kichraytirilgan nusxasi (160×160)
- `img/logo-it-512.jpg` — bo'limlar fonidagi deyarli ko'rinmaydigan watermark (512×512)

## Eslatma

Agar token bo'lmasa, server ishga tushadi, lekin forma xatolik xabarini ko'rsatadi:
`TELEGRAM_BOT_TOKEN o'rnatilmagan...`. Bu xavfsizlik uchun: bot tokeni hech qachon
brauzer kodi yoki HTML ichida saqlanmaydi.
