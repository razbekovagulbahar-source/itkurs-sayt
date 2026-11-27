# Joylashtirish holati: GitHub → Render → itkurs.uz

## Bajarilgan ishlar ✅

| Bosqich | Holat |
|---|---|
| Git for Windows 2.56.1 | O'rnatildi, PATH ga qo'shildi |
| GitHub repo | https://github.com/razbekovagulbahar-source/itkurs-sayt (public) |
| Kod | `main` branch'ga commit qilinib push qilindi |
| Render hisobi | GitHub orqali yaratildi va tasdiqlandi |
| Web Service | `itkurs-sayt` — Node 22, Frankfurt (EU Central), Free plan |
| Build / Start | `npm install` / `npm start` |
| Deploy | Muvaffaqiyatli — **https://itkurs-sayt.onrender.com** |
| Domenlar | `itkurs.uz` va `www.itkurs.uz` Render'ga qo'shildi (DNS tasdiqi kutilmoqda) |
| Environment | `NODE_VERSION=22`, `TELEGRAM_CHAT_ID=@ITkurs2`, `TELEGRAM_BOT_TOKEN` — Render'da qo'yildi, qayta deploy qilindi |
| Telegram | Bot `@ITkurs22_bot` kanalga admin qilib qo'shildi; test ariza kanalga keldi |

---

## Bot tayyor ✅

- Bot: `@ITkurs22_bot`; token faqat Render Environment'da (kodda/GitHub'da yo'q).
- Bot `@ITkurs2` kanaliga admin sifatida qo'shildi, **Публикация сообщений** huquqi berildi.
- Sinov: `POST /api/ariza` → `200 OK`, xabar `IT kurs` kanalida ko'rinadi.

## Qolgan yagona qadam: `itkurs.uz` domenini olish va DNS sozlash

Domen hali sotib olinmagan. **UZNIC akkreditatsiyalangan registrator** orqali oling:
`ahost.uz`, `registrars.uz` ro'yxatidagilar, `airnet.uz` va boshqalar.
Pasport/tashkilot ma'lumotlari va to'lov talab qilinadi (taxminan 27 000 so'm/yildan boshlanadi).

Domen olgach, DNS provayderingizda (registrator yoki Cloudflare) **Render ko'rsatgan aniq yozuvlarni** qo'ying:

| Hostname | Turi | Qiymat |
|---|---|---|
| `@` (root, `itkurs.uz`) | `CNAME` | `itkurs-sayt.onrender.com` |
| `www` | `CNAME` | `itkurs-sayt.onrender.com` |

> Eslatma: Render dashboard'ning o'zi shu ikki CNAME yozuvini ko'rsatadi (eski `A 216.24.57.1` ko'rsatmasi o'rniga).
> Cloudflare ishlatsangiz CNAME avtomatik flatten qilinadi. `AAAA` yozuvlarini o'chiring.
> Eski parking/yo'naltirish qoidalarini ham olib tashlang.

Keyin:
1. Render → `itkurs-sayt` → **Settings** → **Custom Domains**.
2. `itkurs.uz` va `www.itkurs.uz` yonidagi **Verify** tugmasini bosing.
3. Render TLS sertifikatini avtomatik oladi va HTTP → HTTPS qiladi.

Natija:
- **https://itkurs.uz** — asosiy manzil
- **https://www.itkurs.uz** → `itkurs.uz` ga yo'naltiriladi
- **https://itkurs-sayt.onrender.com** — ham ishlayveradi

DNS tarqalishi bir necha daqiqadan 24 soatgacha cho'zilishi mumkin.

---

## Qo'shimcha

- Free planda server 15 daqiqa ishlatilmasa uxlab qoladi; birinchi so'rov 30–60 s kutishi normal.
- Xatolik bo'lsa: Render → `itkurs-sayt` → **Logs**.
- Kodni o'zgartirib push qilsangiz, Render avtomatik qayta deploy qiladi:
  ```powershell
  cd "C:\Users\Qiyas\Documents\Проект по умолчанию\sayt"
  git add .
  git commit -m "O'zgartirish tavsifi"
  git push
  ```
- GitHub Pages faqat statik fayllar uchun; forma `/api/ariza` va `server.js` talab qilgani uchun Render kerak.
- Bot tokeni kodda yo'q — faqat Render Environment Variable sifatida. `.gitignore` `.env` ni istisno qiladi.
