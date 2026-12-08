<div align="center">

<img src="docs/readme/brand-motion.gif" alt="Eldar Aslanov — Project Request Platform, animated brand banner" width="100%" />

# Eldar Aslanov — Project Request Platform

**Personal Portfolio · Service Catalog · Client Request Management**

Müştərilərin xidmətləri araşdıra, qiymətlərlə tanış ola və fərdi layihə müraciəti göndərə bildiyi üçdilli, responsive və serverless platforma.

[![Live Website](https://img.shields.io/badge/Live_Website-1D4ED8?style=for-the-badge&logo=googlechrome&logoColor=white)](https://eldaraslanov.pages.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/pages/)
[![Google Sheets](https://img.shields.io/badge/Google_Sheets-188038?style=for-the-badge&logo=googlesheets&logoColor=white)](https://developers.google.com/apps-script/)

`26 xidmət` · `AZ / EN / TR` · `Light / Dark` · `40 / 60 ödəniş modeli`

[Canlı sayt](https://eldaraslanov.pages.dev/) · [Arxitektura](#-sistem-arxitekturası) · [Lokal quraşdırma](#-lokal-quraşdırma) · [Deployment](#-production-deployment)

</div>

---

## ◇ Layihə haqqında

**Problem:** Sosial şəbəkələrdən gələn potensial müştərilərlə eyni xidmət, qiymət, müddət və əməkdaşlıq şərtləri barədə təkrar yazışmalar aparmaq lazım olur.

**Həll:** Xidmət kataloqunu, portfolio təqdimatını, dinamik layihə brifini və müraciət qəbulunu bir veb platformada birləşdirmək. Müraciət əvvəlcə saxlanılır, sonra konfiqurasiya edilmiş bildiriş kanallarına ötürülür.

Platforma əlavə domen və VPS almadan Cloudflare və Google xidmətlərinin pulsuz kvotaları daxilində işləmək üçün nəzərdə tutulub. Bu, tam ödəniş sistemi və ya böyük həcmli CRM deyil; ilkin layihə müraciətlərini idarə edən sistemdir.

## ◇ Saytın görünüşü

<!-- README-SCREENSHOTS:START -->
<div align="center">
<h4>Desktop — Light Mode</h4>
<img src="docs/readme/desktop-light.png" alt="Desktop — Light Mode" width="100%" />
<h4>Desktop — Dark Mode</h4>
<img src="docs/readme/desktop-dark.png" alt="Desktop — Dark Mode" width="100%" />
<h4>Xidmət kataloqu</h4>
<img src="docs/readme/services.png" alt="Xidmət kataloqu" width="100%" />
<h4>Portfolio</h4>
<img src="docs/readme/portfolio.png" alt="Portfolio" width="100%" />
<h4>Sifariş forması</h4>
<img src="docs/readme/request.png" alt="Sifariş forması" width="100%" />
<h4>Mobil — 390px</h4>
<img src="docs/readme/mobile.png" alt="Mobil — 390px" width="340" />
<p><sub>Actual browser screenshots; captured without submitting an order.</sub></p>
</div>
<!-- README-SCREENSHOTS:END -->

> Yeni desktop, mobil və dark mode görüntülərini yeniləmək üçün [capture təlimatına](docs/readme/CAPTURE.md) bax. Skript mövcud saytı çəkir; saxta UI yaratmır.

## ◇ Əsas funksiyalar

| Modul | Funksionallıq |
|---|---|
| Service catalog | 26 xidmət, kateqoriya filtrləri, başlanğıc AZN qiymətləri, baza iş həcmi və müddət |
| Portfolio | Real layihələr, problem/həll, texnologiyalar və layihə linkləri |
| Dynamic Project Brief | Xidmətə uyğun funksiyalar, dizayn, auditoriya, dillər, materiallar, hostinq və texniki dəstək tələbləri |
| Client request | Məlumatlar → şərtlər → yekun baxış və göndəriş |
| Localization | Azərbaycan, English, Türkçe |
| Appearance | Light/Dark tema, mobil naviqasiya və responsive UI |
| Notifications | HTML email, istəyə bağlı Telegram və müştəriyə təsdiq məktubu (konfiqurasiyaya bağlı) |
| Order management | Google Sheets arxivi, statuslar, retry və UUID əsaslı təkrar sifariş qoruması |
| Traffic attribution | `utm_source` ilə müraciət mənbəyinin qeyd edilməsi |

## ◇ Müştəri təcrübəsi

<img src="docs/readme/journey-motion.gif" width="100%" alt="Animated customer journey: explore services, describe project, agree terms, review and submit, receive confirmation" />

1. Müştəri xidmət seçir və ya xüsusi layihə tələbini qeyd edir.
2. Dinamik brif vasitəsilə əsas funksional tələblərini və büdcəsini təqdim edir.
3. Əməkdaşlıq şərtlərini oxuyur və təsdiqləyir.
4. Müraciətin xülasəsini yoxlayır, təhlükəsizlik yoxlamasını tamamlayır və göndərir.
5. Saxlanmış müraciət üçün identifikator alır. Developer bildiriş vasitəsilə əlaqə saxlayır.

İlkin müraciət ödənişsizdir. **40% ilkin, 60% yekun ödəniş** yalnız layihə üzrə ayrıca razılaşmadan sonra tətbiq olunur. Sayt avtomatik ödəniş tutmur.

## ◇ Sistem arxitekturası

<img src="docs/readme/architecture-motion.gif" width="100%" alt="Animated architecture: browser to Cloudflare Pages Functions, Turnstile verification, Apps Script, Google Sheets and notification worker" />

Diaqram faktiki texniki komponentlərə əsaslanan konseptual məlumat axınıdır. Bildiriş prosesi sifarişin HTTP cavabından ayrıdır.

```mermaid
flowchart LR
    U[Client browser] --> UI[Cloudflare Pages / TypeScript UI]
    UI -->|GET /api/config| API[Pages Functions]
    UI -->|POST /api/order| API
    API -->|Verify token| T[Cloudflare Turnstile]
    T -->|Verification result| API
    API -->|Validated order + secret| G[Google Apps Script]
    G -->|Validate / lock / deduplicate| S[(Google Sheets)]
    G -->|Stored order ID| API
    API -->|Confirmation| UI
    W[Recurring notification trigger] -->|Read pending orders| S
    W --> E[Owner email]
    W -. Optional .-> TG[Telegram]
    W -. Opt-in / configured .-> C[Customer receipt]
    W -->|Update status / attempts| S
```

### Texnologiyalar və məsuliyyətlər

| Layer | Stack | Məsuliyyət |
|---|---|---|
| Presentation | TypeScript, HTML, CSS | UI, tema, dillər, kataloq, mərhələli form |
| Shared domain | TypeScript | Xidmət kataloqu, brif və sifariş validation qaydaları |
| Edge API | Cloudflare Pages Functions | Sorğu yoxlaması, Turnstile, upstream inteqrasiya |
| Storage gateway | Google Apps Script | Shared secret, UUID, script lock, Sheets-ə yazma |
| Persistence | Google Sheets | Sifariş və notification statuslarının saxlanması |
| Notifications | MailApp, Telegram Bot API | Asinxron bildirişlər və təkrar cəhdlər |
| Build / tooling | Node.js, TypeScript, Wrangler | Kompilyasiya, test və deployment |

## ◇ Sifarişin texniki axını

```mermaid
sequenceDiagram
    participant U as Browser
    participant A as Cloudflare API
    participant T as Turnstile
    participant G as Apps Script
    participant S as Google Sheets
    participant N as Notification worker
    U->>A: POST /api/order (order + token)
    A->>A: Host / origin / body / schema validation
    A->>T: Siteverify
    T-->>A: Token verification
    alt Valid request
        A->>G: POST (validated order + shared secret)
        G->>G: Secret validation + script lock
        G->>S: Find UUID or append new order
        S-->>G: Persisted record
        G-->>A: JSON result + order ID
        A-->>U: Request accepted
        Note over S,N: Separate scheduled execution
        N->>S: Read pending notifications
        N->>N: Send configured notifications
        N->>S: Update status and attempts
    else Invalid request or upstream failure
        A-->>U: Error response
        Note over U,A: Retry with same order UUID where applicable
    end
```

Google ContentService cavab yönləndirməsi backend tərəfindən idarə olunur. Məxfi açarlar brauzerə qaytarılmır. `GET /api/config` yalnız müştəri üçün lazım olan iş rejimini və public site key-i təqdim edir.

## ◇ Mənbə kodunun strukturu

```text
.
├── src/
│   ├── main.ts           # UI, navigation, form və Turnstile lifecycle
│   ├── i18n.ts           # AZ / EN / TR lokalizasiya
│   ├── profile.ts        # Şəxsi brend və əlaqə məlumatları
│   ├── projects.ts       # Portfolio
│   ├── offers.ts         # Baza xidmət həcmi və müddəti
│   └── icons.ts          # SVG ikonlar
├── shared/
│   ├── catalog.ts        # Xidmətlər, qiymətlər və şərtlər
│   ├── brief.ts          # Dinamik layihə brifi
│   └── order.ts          # Sifariş sxemi və validation
├── public/               # HTML, CSS, loqo və statik resurslar
├── functions/
│   ├── api/
│   │   ├── config.ts     # Public runtime configuration
│   │   └── order.ts      # Sifariş endpoint-i
│   └── lib.ts           # Server utilities
├── google-apps-script/
│   └── Code.gs          # Sheets storage + notification worker
├── scripts/              # Build, preview və README capture
├── tests/                # Validation və regression testləri
├── docs/                 # Texniki hesabatlar və vizual resurslar
├── package.json
└── README.md
```

Bu ağac mövcud sənədlər və məlum layihə strukturu əsasında əsas faylları göstərir; son lokal dəyişikliklərə görə əlavə fayllar ola bilər.

## ◇ Təhlükəsizlik və etibarlılıq

| Mexanizm | Məqsəd |
|---|---|
| Server-side Turnstile | Bot və spam müdafiəsi; token, hostname və action yoxlaması |
| Request validation | Same-origin, content type, body limit və strict schema validation |
| Secret isolation | Cloudflare secrets və Apps Script Script Properties |
| UUID idempotency | Eyni müraciətin şəbəkə retry zamanı yenidən yazılmasını azaltmaq |
| Script lock | Paralel sifarişlərin yazılması və bildiriş işində konfliktlərin idarəsi |
| Formula injection protection | Sheets-ə yazılan istifadəçi məlumatlarının təhlükəsizləşdirilməsi |
| Notification retry | Pending/Sent/Failed statusları və cəhd sayının qeyd edilməsi |

Bildirişlər exactly-once zəmanəti vermir: provayderə göndərişdən sonra status yazılmadan xəta baş verərsə, təkrar bildiriş mümkündür. Google Sheets əsaslı saxlama kiçik həcm üçün nəzərdə tutulub; böyük trafikdə database, queue və əlavə rate limiting qiymətləndirilməlidir.

Müştəri məlumatları və real məxfi açarlar GitHub-a daxil edilməməlidir. Sheets paylaşımı **Restricted** qalmalıdır.

## ◇ Lokal quraşdırma

**Tələblər:** Node.js 20+, npm və Git.

```bash
npm install
npm run dev
```

Aç: http://localhost:4173

Lokal demo real Apps Script-ə sifariş göndərmir və email/Telegram bildirişi yaratmır.

```bash
npm test
npm run build
```

Hazır `dist/` mövcuddursa, sadə preview üçün:

```bash
node scripts/preview.mjs
```

### Konfiqurasiyanı dəyişmək

| Fayl | İdarə edilən məlumat |
|---|---|
| `shared/catalog.ts` | Xidmət qiymətləri, 40/60 model, şərtlər versiyası |
| `src/offers.ts` | Baza iş həcmi və müddət |
| `src/i18n.ts` | Mətnlər və lokalizasiya |
| `src/profile.ts` | Şəxsi məlumat və sosial linklər |
| `src/projects.ts` | Portfolio və ekran görüntüləri |
| `public/styles.css` | Dizayn tokenləri və responsive görünüş |

Şərtlər dəyişdirildikdə `termsVersion` frontend və Apps Script validation ilə sinxron saxlanmalıdır. Ödəniş modelindəki dəyişikliklər bütün müvafiq mətn və hesablamalarda əks olunmalıdır.

## ◇ Production deployment

### 1. Google Apps Script

1. Google Sheets-də private spreadsheet yarat.
2. **Extensions → Apps Script** bölməsində `google-apps-script/Code.gs` faylını yerləşdir.
3. Script Properties parametrlərini əlavə et.

| Property | Təyinat |
|---|---|
| `SPREADSHEET_ID` | Sifariş cədvəlinin identifikatoru |
| `SHARED_SECRET` | Minimum 32 simvolluq təsadüfi məxfi açar |
| `OWNER_EMAIL` | Bildirişlərin qəbul edildiyi email |
| `TELEGRAM_BOT_TOKEN` | İstəyə bağlı Telegram token |
| `TELEGRAM_CHAT_ID` | İstəyə bağlı şəxsi chat ID |

Məxfi açar yaratmaq:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

`setup` funksiyasını icra et, icazələri təsdiqlə və web app kimi yayımla: **Execute as Me**, **Who has access: Anyone**. Endpoint `/exec` ilə bitməlidir. Açıq endpoint yalnız shared secret vasitəsilə sifariş qəbul etməlidir. Kod yenilənirsə mövcud deployment üçün yeni version seç.

### 2. Cloudflare Pages

| Variable | Tip | Təyinat |
|---|---|---|
| `TURNSTILE_SITE_KEY` | Text | Public widget key |
| `TURNSTILE_SECRET_KEY` | Secret | Server-side verification key |
| `APPS_SCRIPT_URL` | Text | Apps Script `/exec` URL |
| `APPS_SCRIPT_SECRET` | Secret | `SHARED_SECRET` ilə eyni |
| `ALLOWED_HOSTS` | Text | İcazəli hostname, protokol olmadan |

Turnstile widget üçün Managed rejimi və saytın faktiki hostname-i seçilir. Mövcud Direct Upload layihəsi üçün repo root-dan:

```bash
npm test
npm run build
npx wrangler pages deploy dist --project-name eldaraslanov --branch main
```

Git-integrated Pages layihələrində build command `npm run build`, output directory `dist`, production branch `main` olmalıdır. Direct Upload və Git integration eyni layihədə avtomatik əvəz edilmir; mövcud deployment üsulunu qoru. `functions/` repo root-da qalmalıdır. Təkcə `dist/` qovluğunun dashboard-a drag-and-drop edilməsi Pages Functions-ı yayımlamaq üçün kifayət deyil.

Deployment sonrası `/api/config` endpoint-ində `mode: live` gözlənilir. Bu cavab tam end-to-end uğuru sübut etmir; real sifariş və bildiriş ayrıca yoxlanmalıdır.

### 3. Bildirişlərin idarə edilməsi

Telegram üçün `@BotFather` ilə bot yarat, `/start` göndər, `findTelegramChatId` funksiyası ilə chat ID-ni müəyyən et və müvafiq Script Properties dəyərlərini saxla. `setup` funksiyasını yenidən icra et. Tokenləri paylaşma.

Sifariş statusları:

```mermaid
flowchart LR
    NEW --> QUOTED --> IN_PROGRESS --> COMPLETED
    NEW --> CANCELLED
    QUOTED --> CANCELLED
    IN_PROGRESS --> CANCELLED
```

Bildiriş statusları `PENDING`, `SENT`, `FAILED`, `DISABLED` kimi ayrıca saxlanılır. Trigger Google kvotaları və icra vaxtından asılıdır. Uğursuz bildirişlər üçün səbəbi araşdırmadan kor-koranə retry etmə.

## ◇ Test və texniki sənədlər

```bash
npm test
npm run build
```

- [UI/UX və test hesabatı](docs/UI-UX-REPORT.md)
- [26 xidmət üzrə qiymət araşdırması](docs/PRICING-RESEARCH.md)
- [README vizual resurslarının yenilənməsi](docs/readme/CAPTURE.md)
- [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/)
- [Turnstile server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Apps Script web apps](https://developers.google.com/apps-script/guides/web)
- [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas)
- [Telegram Bot API](https://core.telegram.org/bots/api)

Test və performans göstəriciləri yalnız faktiki ölçmə nəticələrinə əsaslanmalıdır. Pulsuz planlar kvotalıdır və dəyişə bilər. Məxfilik siyasəti və məlumat saxlama müddəti real istifadəyə uyğun müəyyən edilməlidir.

---

<div align="center">

**Eldar Aslanov · Full Stack Developer**

*Built with precision. Driven by freedom.*

[Website](https://eldaraslanov.pages.dev/?utm_source=github) · [GitHub](https://github.com/EldarAslan-dev) · [Instagram](https://www.instagram.com/eldaraslanov.dev/)

</div>
