# Joylashtirish: GitHub → Render → itkurs.uz

Tanlanganlar: repo `itkurs-sayt` (public), hosting **Render**, domen **itkurs.uz** (hali olinmagan).

Repo allaqachon yaratildi va kod yuklandi:
**https://github.com/razbekovagulbahar-source/itkurs-sayt**

---

## 1. GitHub'ga yuklash (Git o'rnatilgach)

```powershell
cd "C:\Users\Qiyas\Documents\Проект по умолчанию\sayt"
git init
git add .
git commit -m "IT kursi sayti: arizalar Telegramga, logotip va fon"
git remote add origin "https://github.com/razbekovagulbahar-source/itkurs-sayt.git"
git branch -M main
git push -u origin main
```

GitHub'da repo yaratayotganda `README`, `.gitignore` qo'shishni belgilamang — ular tayyor.
`render.yaml` ham repoga kiradi.

---

## 2. .uz domenini olish

Domenni **UZNIC akkreditatsiyalangan registrator** orqali oling. Misollar:
`ahost.uz`, `registrars.uz` saytidagi registratorlar ro'yxati, `airnet.uz` va boshqalar.

- `itkurs.uz` nomining bo'shligini tekshiring.
- Pasport (yoki tashkilot ma'lumotlari) va to'lov talab qilinadi.
- 2026-yilda .uz ro'yxatga olish narxi registratorga qarab taxminan **27 000 so'm/yildan** boshlanadi.
- Registrator sizdan DNS serverlarini so'rashi mumkin. Ularni keyinroq Render ko'rsatmasi bo'yicha kiriting yoki domen DNS'ini Cloudflare'ga o'tkazing (bepul).

---

## 3. Render'da xizmat yaratish

1. https://dashboard.render.com → **New +** → **Web Service**.
2. GitHub repositoriyangizni ulang → `itkurs-sayt` ni tanlang.
3. Sozlamalar:
   - **Name:** `itkurs-sayt`
   - **Region:** sizga yaqini (masalan, Frankfurt/Europe yoki Singapore/Asia)
   - **Branch:** `main`
   - **Runtime:** Node (render.yaml avtomatik to'ldiradi)
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free (Hobby)
4. **Environment Variables** bo'limiga qo'shing:
   - `TELEGRAM_BOT_TOKEN` = @BotFather bergan token (**hech qaerda yozmang, faqat shu yerga**)
   - `TELEGRAM_CHAT_ID` = `@ITkurs2` (render.yaml da bor, lekin tekshirib qo'ying)
5. **Create Web Service** bosing. Ko'p o'tmay `https://itkurs-sayt.onrender.com` ishga tushadi.

Tekshirish: sayt ochiladi, ariza yuborsangiz kanalga xabar keladi.

Eslatma: Free planda server uzoq vaqt ishlatilmasa uxlab qoladi; birinchi so'rov 30–60 s kutishi mumkin.

---

## 4. Domenni Render'ga ulash

1. Render Dashboard → `itkurs-sayt` → **Settings** → **Custom Domains**.
2. **+ Add Custom Domain** → `itkurs.uz` ni kiriting → **Save**.
   (Render avtomatik ravishda `www.itkurs.uz` ni ham qo'shib, birini ikkinchisiga yo'naltiradi.)
3. Render sizga yozuvlarni ko'rsatadi. DNS provayderingizda (registrator yoki Cloudflare) quyidagilarni qo'ying:

| Turkdosh nomi | Turi | Qiymat |
|---|---|---|
| `itkurs.uz` (root) | `A` | `216.24.57.1` |
| `www` | `CNAME` | `itkurs-sayt.onrender.com` |

Agar DNS provayderingiz `ALIAS`/`ANAME` yoki CNAME flattening ni qo'llab-quvvatlasa, root uchun
`itkurs-sayt.onrender.com` ga `ALIAS`/`ANAME` ham ishlaydi. **Cloudflare** ishlatayotgan bo'lsangiz,
root uchun ham `CNAME` qo'ying (Render shuni talab qiladi).

4. `AAAA` yozuvlarini o'chiring. Eski "parking" yoki domen yo'naltirish qoidalarini ham o'chiring.
5. DNS tarqalgach (bir necha daqiqa), Render'ga qaytib **Verify** bosing.
6. Render TLS sertifikatini avtomatik oladi va HTTP ni HTTPS'ga yo'naltiradi.

Endi sayt **https://itkurs.uz** manzilida ishlaydi.

---

## 5. Muhim eslatmalar

- GitHub Pages faqat statik fayllar uchun; ariza formasi `server.js` talab qilgani uchun Render kerak.
- Bot tokeni kodda yo'q — faqat Render Environment Variable sifatida. `.gitignore` `.env` ni istisno qiladi.
- Xatolik yuz bersa: Render **Logs** bo'limiga qarang. Eng ko'p uchraydigan sabab — token noto'g'ri yoki bot kanalga admin qilinmagan.
- Botni `ITkurs2` kanaliga qo'shib, xabar yuborish huquqini berganingizni tasdiqlang.
- Domenda biron o'zgartirish kiritgandan keyin Render'da **Verify** ni qayta bosing.
