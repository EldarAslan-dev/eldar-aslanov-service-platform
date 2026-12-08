# Eldar Aslanov — Project Request v2.0

Instagram bio üçün 26 xidmətlik kataloq, fərdi layihə müraciəti, AZ/EN/TR, dark/light theme, mərhələli sifariş forması, şərtlər və portfolio. Domen və VPS alınması tələb olunmur.

[UI/UX və test hesabatı](docs/UI-UX-REPORT.md) · [26 xidmət üzrə qiymət araşdırması](docs/PRICING-RESEARCH.md)

## 1. Lokal işə salmaq (Windows / VS Code)

Node.js 20+ quraşdır. Qovluğu VS Code-da aç və terminalda:

```powershell
npm install
npm run dev
```

`http://localhost:4173` ünvanını aç. Bu lokal demo rejimidir: form işləyir, lakin heç bir real bildiriş göndərilmir. `npm test` — validation testləri; `npm run build` — frontend və Pages Functions TypeScript yoxlaması. Node və TypeScript istisna olmaqla frontend dependency tələb etmir. Hazır `dist/` faylları da arxivdə var; TypeScript quraşdırılmadan demo üçün `node scripts/preview.mjs` istifadə etmək olar.

## 2. Öz məlumatlarını və qiymətləri dəyiş

- `shared/catalog.ts`: 26 xidmət, başlanğıc AZN qiymətləri, təklif olunan 40/60 ödəniş bölgüsü, 2 düzəliş və 14 günlük zəmanət. Bunları yayımdan əvvəl təsdiqlə. Şərtlər dəyişərsə `termsVersion` dəyərini və Apps Script-də eyni versiyanı yenilə. Ödəniş nisbətini dəyişsən `payment()` (`src/main.ts`) və şərt mətnini də yenilə.
- `src/i18n.ts`: AZ, EN, TR mətnləri.
- `src/profile.ts` şəxsi brend, texnologiyalar və sosial keçidləri, `src/projects.ts` layihələri və opsional ekran görüntülərini, `src/offers.ts` xidmətin baza həcmini və müddətini saxlayır. `public/styles.css` dizayn tokenlərini idarə edir. Sayt sistem şriftindən istifadə edir.
- Formda ödəniş sistemi yoxdur: müraciət pulsuzdur; müştəri ilə əlaqədən sonra qiymət və ödəniş ayrıca razılaşdırılır.
- Valyuta AZN-dir. USD qiymətləri avtomatik göstərilmir, çünki məzənnə və kommersiya qiymətləri ayrıca razılaşdırılmalıdır.

## 3. Google Sheets və email

1. Google Sheets-də boş spreadsheet yarat. URL-də `/d/` və `/edit` arasındakı ID-ni kopyala. Sheet paylaşımını **Restricted** saxla.
2. Extensions → Apps Script. `google-apps-script/Code.gs` məzmununu yerləşdir.
3. Project Settings → Script Properties → Add script property:

| Property | Dəyər |
|---|---|
| SPREADSHEET_ID | 1-ci addımdakı ID |
| SHARED_SECRET | təsadüfi ən az 32 simvol (aşağıdakı komanda) |
| OWNER_EMAIL | öz email ünvanın |
| TELEGRAM_BOT_TOKEN | istəyə görə, aşağıda |
| TELEGRAM_CHAT_ID | istəyə görə, aşağıda |

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

4. `setup` funksiyasını seç və Run bas; Google icazələrini ver. Orders sheet və hər dəqiqə işləyən notification trigger yaranır. Öz hesabında icazə ekranını yoxla. `setup`-ı təkrar işə salmaq əvvəlki həmin trigger-i əvəz edir.
5. Deploy → New deployment → Web app. Execute as **Me**, Who has access **Anyone**. Deploy və `/exec` ilə bitən URL-i kopyala. Bu endpoint açıqdır, ancaq yüksək entropiyalı shared secret olmadan sifariş qəbul etmir. Workspace administratoru public web app-i bloklayırsa şəxsi Gmail hesabından istifadə et.
6. Kodu dəyişdikdə Deploy → Manage deployments → Edit → New version. Köhnə URL-i saxlamaq mümkündür.

## 4. Telegram (istəyə görə, email ilə paralel)

1. Telegram-da rəsmi `@BotFather` → `/newbot` → ad və username seç. Token-i yalnız Apps Script Script Properties-də `TELEGRAM_BOT_TOKEN` olaraq saxla.
2. Botu aç, `/start` göndər. Apps Script-də `findTelegramChatId` funksiyasını işə sal. Execution log-dan öz şəxsi chat ID-ni götür və `TELEGRAM_CHAT_ID` property olaraq saxla. Bot tokenini URL-də brauzerə və GitHub-a yazma. Log bir neçə ID göstərirsə yalnız öz şəxsi chat ID-ni seç.
3. `setup` funksiyasını yenidən işə sal. Yeni sifarişlər həm email, həm Telegram vasitəsilə bildiriləcək. Əvvəl DISABLED statuslu köhnə bildirişlər üçün uyğun statusu PENDING və attempts sütununu 0 edə bilərsən.

## 5. Cloudflare Pages — pulsuz yayımlama

1. GitHub-da private repository yarat, kodları push et. `.dev.vars`, real token, shared secret, sifariş məlumatları və `node_modules` push edilməməlidir.
2. Cloudflare hesabı → Workers & Pages → Create application → Pages → Connect to Git → repo seç. Build command `npm run build`, Build output directory `dist`, root directory boş (repo root). Branch `main`. Node 20 və ya 22 seç (`NODE_VERSION` build environment variable). GitHub inteqrasiyasında Pages Functions repo root-dakı `functions/` qovluğundan build olunur. Sadəcə `dist` fayllarını dashboard drag-and-drop ilə yükləmək API-ni yayımlamır.
3. Cloudflare verdiyi `project-name.pages.dev` ünvanını kopyala. Turnstile → Add widget → Managed → həmin hostname-i əlavə et. Public site key və private secret key al.
4. Pages project → Settings → Variables and Secrets (Production) altında:

| Ad | Tip | Dəyər |
|---|---|---|
| TURNSTILE_SITE_KEY | Text | public site key |
| TURNSTILE_SECRET_KEY | Secret | private key |
| APPS_SCRIPT_URL | Text | Apps Script `/exec` URL |
| APPS_SCRIPT_SECRET | Secret | 3-cü bölmədəki SHARED_SECRET ilə eyni |
| ALLOWED_HOSTS | Text | `project-name.pages.dev` (https:// olmadan) |

5. Production yayımlaması ayrıca təsdiqdən sonra edilir. Yayımlanmış saytda `https://project-name.pages.dev/api/config` endpoint-i `mode: live` göstərməlidir. Canlı sınaq müraciəti ayrıca icazə ilə edilir. Lokal axın və mock Turnstile testi üçün [UI/UX və test hesabatına](docs/UI-UX-REPORT.md) bax.
6. Instagram bio linki: `https://project-name.pages.dev/?utm_source=instagram`. LinkedIn və digər platformalar üçün `utm_source` dəyiş.

Alternativ CLI: `npm run deploy` Wrangler-i npx ilə işlədir və Pages layihəsi ilə bağlı login istəyir. Git-integrated layihələr üçün Git deployment üstünlükdür. Cloudflare dashboard build-də internet bağlantısı lazımdır. Lokal demo heç vaxt real Apps Script-ə sorğu etmir.

## 6. İdarəetmə və təhlükəsizlik

Orders sheet CRM kimi işləyir. Status sütununda NEW / QUOTED / IN_PROGRESS / COMPLETED / CANCELLED istifadə et. Notification sütunları PENDING / SENT / FAILED / DISABLED. Trigger hər dəqiqə işə düşmək üçün konfiqurasiya edilir; Google vaxtı və kvotaları səbəbilə gecikə bilər. Hər kanala 10 cəhd; FAILED olarsa səbəbi yoxla, həmin kanalın attempts sütununu 0 və statusu PENDING et. Uğurlu API cavabı yalnız Sheets-də saxlanandan sonra qaytarılır. Şəbəkə kəsilərsə eyni formdakı retry eyni UUID-dən istifadə edir. Bildirişlər exactly-once deyil: provayder göndərdikdən sonra status yazılmadan qəza olarsa dublikat ola bilər. UUID ilə fərqləndir.

Turnstile server-side verification, hostname/action, same-origin, body limit, strict validation, formula injection qoruması, server-side secrets və idempotency mövcuddur. Google Apps Script qəbul və bildiriş funksiyaları kiçik həcm üçün uyğundur; böyük trafikdə D1/queue və daha güclü rate limit tələb oluna bilər. Hər dəfə notification worker bütün Orders sətirlərini oxuyur; böyük arxivi müntəzəm ayrıca qovluğa köçür. Google Sheets, Gmail və Telegram üçüncü tərəf xidmətləridir; real məxfilik siyasətini, saxlanma müddətini, hüquqi tələbləri və ləğv şərtlərini yayımdan əvvəl dəqiqləşdir. Kart və şifrə məlumatları toplama. Admin 2FA aktiv et, sheet-i publik etmə, şəxsi məlumatları log-a yazma. Lokal demo real məlumatla test olunmamalıdır.

## 7. Rəsmi sənədlər

- https://developers.cloudflare.com/pages/functions/bindings/
- https://developers.cloudflare.com/pages/functions/pricing/
- https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/guides/services/quotas
- https://core.telegram.org/bots/api

Pulsuz planlar kvotalıdır; tariflər dəyişə bilər. Google/Cloudflare/Telegram hesablarına giriş və secret-lər olmadan real production inteqrasiyasını sınaqdan keçirmək mümkün deyil.

## 8. v2.0 dəyişiklikləri

- Neytral açıq tema (default), neytral tünd tema; seçim localStorage-də saxlanır. Tünd temada oxunaqlılıq üçün daha açıq mavi vurğu istifadə olunur.
- Sifariş forması modal deyil, səhifənin daxilindədir. Üç mərhələ, əvvəlki payload və şərtlər qorunur.
- Mobil menyu, xidmət filtrləri, xidmət daxilolmaları, real layihələrin problem/həll kartları, şəxsi profil, texnologiyalar, altı mərhələli iş prosesi.
- Real şəkillər təqdim edilmədiyindən kartlar mətn əsaslıdır; şəkil əlavə etmə qaydası `public/images/README.md`-dədir.
- `functions/`, `google-apps-script/`, `shared/catalog.ts`, `shared/order.ts` dəyişdirilməyib.
- `npm test` ilə kompilyasiya, validation, dizayn rənglərinin kontrastı və kataloq/profil data testləri işə düşür. Real bildirişlər konfiqurasiyadan asılıdır.
- Bu mühit Chromium-un localhost girişini blokladığı üçün brauzerdə end-to-end test tamamlanmayıb. Yayımdan əvvəl 320/390/768/1440px ölçülərdə, hər iki temada, bütün dillərdə və real sifarişlə sınaq apar.
