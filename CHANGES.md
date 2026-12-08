# v2.0 — dəyişən fayllar

| Fayl | Dəyişiklik |
|---|---|
| `src/main.ts` | Səhifə strukturu, inline üçmərhələli sifariş, xidmət seçimi, mobil menyu, dil/tema və focus idarəetməsi. |
| `src/i18n.ts` | AZ/EN/TR hero, proses, profil, sifariş və validation mətnləri. |
| `src/icons.ts` | Eyni üslubda inline SVG ikonlar. |
| `src/profile.ts` | Şəxsi brend, texnologiyalar, sosial linklər və opsional publik əlaqə sahələri. |
| `src/projects.ts` | 3 real layihə üçün problem/həll, texnologiyalar, URL və opsional real görüntü. |
| `public/styles.css` | CSS tokenləri, açıq/tünd tema, layout, responsive qaydalar, focus və forma vəziyyətləri. |
| `public/index.html` | Metadata, yeni brend, Inter stylesheet. |
| `public/_headers` | Google Fonts üçün məhdud CSP font/style icazəsi. Digər təhlükəsizlik siyasətləri qorunur. |
| `public/favicon.svg` | Minimal EA favicon. |
| `public/images/README.md` | Real ekran görüntülərinin əlavə edilməsi. |
| `tests/design.test.mjs` | Kontrast, üçdilli məlumat, real layihə data və gradient yoxlamaları. |
| `package.json` | v2.0.0 adı və versiyası. |
| `README.md` | Lokal işə salma, konfiqurasiya, deployment və məhdudiyyətlər. |
| `dist/` | Yenidən kompilyasiya edilmiş frontend. |

`functions/`, `google-apps-script/`, `shared/catalog.ts`, `shared/order.ts` faylları orijinal ilə bayt səviyyəsində eynidir. 26 kataloq elementi (25 xidmət + xüsusi layihə), qiymətlər, şərtlər və payload saxlanılıb.

## Yoxlama
- TypeScript: frontend və serverless kompilyasiyası uğurludur.
- Node testləri: 21/21.
- Lokal demo HTTP API: config, səhifə, doğru və yanlış müraciət testləri.
- Chromium localhost girişini administrator siyasəti bloklayır; real vizual/E2E test tamamlanmayıb.
- Canlı bildirişlər, real şrift yüklənməsi və xarici layihə linklərinin işləkliyi bu mühitdə təsdiqlənməyib.
- Inter xarici Google Fonts stylesheet vasitəsilə istifadə olunur; fallback sistemi var. Lokal şrift faylları paketə daxil edilməyib.
- Tünd temada kontrast üçün daha açıq mavi, input sərhədlərində daha tünd neytral ton istifadə edilib.
- Real layihə şəkilləri və publik email/WhatsApp ayrıca əlavə edilməlidir. Saxta şəkil və məlumat daxil edilməyib.
