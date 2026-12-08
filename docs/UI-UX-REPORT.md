# Eldar Aslanov — UI/UX və sifariş axını

7 dekabr 2026

## Arxitektura və ilkin vəziyyət

- Frontend statik HTML, CSS və ES modullarına kompilyasiya olunan TypeScript-dən ibarətdir. `src/main.ts` kataloqu, AZ/EN/TR mətnlərini və yaddaşdakı sifariş vəziyyətini birləşdirir. `shared/catalog.ts` xidmət, qiymət və şərtləri, `shared/brief.ts` xidmətə bağlı sualları, `shared/order.ts` isə sifariş müqaviləsini idarə edir.
- Cloudflare Pages `dist/` qovluğunu, Pages Functions isə `/api/config` və `/api/order` ünvanlarını təqdim edir. Sifariş sorğusu `{ order, token }` formatındadır. Server sifarişi yoxlayır, Turnstile təsdiqindən sonra Apps Script-ə ötürür və uğurlu saxlamadan sonra `{ ok, id, demo }` qaytarır.
- Apps Script UUID ilə təkrar müraciətləri süzgəcdən keçirir, Sheets-də sifarişi saxlayır və bildirişləri emal edir. HTML bildiriş şablonu, opt-in müştəri təsdiqi, Telegram, validation, `termsVersion`, 40/60 şərtləri və `utm_source` eyni axınla işləyir. Bu dəyişikliyin əhatəsi frontend, kataloq qiymətləri və lokal yoxlamalardır.
- İlkin dizaynda xidmətin müddəti və baza işi kartda dərhal seçilmirdi. Hero kateqoriya keçidləri eyni filtrə aparırdı. Mobil ziyarətçinin formaya çıxışı scroll zamanı azalırdı. Turnstile üçün əvvəlki 300 px minimum 320 px ekranda formanın daxili sahəsinə sığmırdı. Köhnə test dörd real layihədən ibarət kataloqda üç nəticə gözləyirdi.
- FORM V2 brend təlimatı paketdə `logo/TESTS-AND-USAGE (1).md` adı ilə yerləşən PDF-dir. `logo/FORM-Brand-Guidelines.pdf` faylının məzmunu PNG-dir. SVG-lərdəki iki modullu işarə, açıq və tünd variantlar, orijinal nisbətlər, minimum görünən ölçü və boşluq qaydaları əsas götürülüb. Header və hero təsdiqlənmiş işarəni istifadə edir.

## Dizayn və konversiya

| Sahə | Əvvəl | Hazırkı görünüş və davranış |
|---|---|---|
| Hero | Ümumi xidmət siyahısı və iki eyni vizual ağırlıqlı sütun | İki hissəli başlıq, tünd FORM V2 paneli, kateqoriyaya birbaşa keçid, ödənişsiz müraciət mətni |
| Kataloq | 8 ilkin kart, aşağıda qiymət, filtr və genişləndirmə | 6 seçilmiş xidmət, bütün 25 kateqoriya kartı və ayrıca Xüsusi layihə. Başlanğıc qiyməti, baza həcmi və müddət kartın əsas hissəsindədir |
| Portfolio | Dörd mətn kartı, eyni link etiketi | Dörd real layihə, problem və həll, məlum texnologiyalar, ayrıca GitHub və canlı sayt etiketləri |
| İş prosesi | Altı mərhələ və ödəniş bölməsi | Cari mərhələnin vurğusu, 40/60 bölgüsü və həmin bölmədən qiymət təklifinə keçid |
| Sifariş | Üç mərhələ və Dynamic Project Brief | Cari mərhələ göstəricisi, məcburi sahə izahı, yığılan şərtlər, geri qayıdarkən saxlanan məlumat və razılıq, göndəriş statusu və nömrəli təsdiq |
| Tema və SEO | Açıq/tünd tema, uzaqdan Inter, əsas meta data | Erkən yadda saxlanmış tema, sistem şriftləri, AZ/EN/TR başlıq və təsvir, Open Graph mətni, sosial kart tipi və məzmun üçün semantik elementlər |

[1440 px açıq tema](screenshots/home-1440-light.png) · [390 px tünd tema](screenshots/home-390-dark.png) · [320 px sifariş xülasəsi](screenshots/review-320-dark.png)

## Mobil və animasiya

- Chromium matrisində 320, 360, 375, 390, 414, 430, 768, 1024, 1440 və 1920 px yoxlanıb. Hər ölçüdə üç dil və iki tema daxil olmaqla 60 kombinasiya sınaqdan keçirilib. Loqo görünür, forma nəzarətləri 16 px şriftlə göstərilir və əsas toxunma düymələri 44 px minimuma uyğun ölçülənir.
- `viewport-fit=cover` və CSS `env(safe-area-inset-*)` kənarları nəzərə alır. Mobil CTA hero görünüşdən çıxandan sonra göstərilir və sifariş sahəsi, menyu, form fokuslanması və ya daralmış vizual viewport zamanı gizlənir. Menyu Escape ilə bağlanır və fokus menyu düyməsinə qayıdır.
- Turnstile telefon enində və 300 px-dən dar form panelində kompakt görünür. Daha geniş panel `flexible` rejimindədir. Mövcud tokenin vaxtı, səhv və gecikmə emalı, server action və hostname yoxlaması saxlanıb. Lokal tema və kataloq filtri widget yaratmır, dilin dəyişməsi bütün lokal interfeysin yenilənməsi səbəbilə yoxlamanı təzələyir. [Cloudflare widget ölçüləri](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/)
- Hero, menyu, FAQ və sifariş statusları CSS ilə animasiya olunur. IntersectionObserver görünən xidməti, portfolio və texnologiya kartlarını Web Animations API ilə bir dəfə və kiçik gecikmələrlə göstərir. Scroll göstəricisi requestAnimationFrame üzərindən işləyir. Kontent ilkin HTML renderində görünür və `prefers-reduced-motion` rejimi keçidləri söndürür.

## Fayllar

| Fayl | Dəyişiklik |
|---|---|
| `public/index.html`, `public/theme.js` | Meta məlumatlar, safe area, ilkin tema və JavaScript söndürüləndə əlaqə keçidi |
| `public/styles.css` | Rəng tokenləri, hero, kart, mobil naviqasiya, forma və animasiya |
| `src/main.ts`, `src/motion.ts` | Kataloq, sifariş təqdimatı, widget ölçüsü, naviqasiya və animasiya |
| `src/i18n.ts`, `src/offers.ts` | Lokal mətnlər, seçilmiş xidmətlər, iş həcmi və müddət |
| `src/projects.ts` | Portfolio URL növləri və link təqdimatı |
| `shared/catalog.ts` | Araşdırma əsasında beş rəqəm yenilənib, beş mürəkkəb xidmət fərdi təklifə keçib |
| `package.json`, `scripts/build.mjs` | Brauzer sınağı komandası və TypeScript üçün lokal icra |
| `tests/design.test.mjs`, `tests/browser.mjs` | Kataloq və portfolio reqressiyası, Chromium görünüş və sifariş testləri |
| `README.md`, `docs/PRICING-RESEARCH.md`, `docs/UI-UX-REPORT.md`, `docs/screenshots/` | Təlimatlar, 26 xidmət üzrə cədvəl, hesabat və üç ekran görüntüsü |

## Sınaq və məhdudiyyətlər

- `npm.cmd test` 31 testi keçir. Hər iki TypeScript konfiqurasiyası strict rejimdə kompilyasiya olunur və production `dist/` yaranır.
- Chromium sınağı menyu, sticky CTA, aktiv bölmə, 25 kartın genişlənməsi, qiymətin seçilmiş xidmətə ötürülməsi, Dynamic Project Brief, geri qayıtma, lokal təsdiq, Turnstile maketinin kompakt vəziyyəti, uğursuz göndərişdən sonra eyni UUID və payload, UTM və brauzer yaddaşını yoxlayır. Gözlənilən mock challenge xətası ayrıca yoxlanır.
- Lighthouse lokal paket kimi mövcud deyildi və registry sorğusu `EACCES` qaytardı. 90/95 hədəfləri üzrə Lighthouse balları və real istifadəçi INP ölçülməyib. Lokal Chromium sürət ölçüləri aşağıda təqdim edilir.
- iOS Safari, fiziki mobil klaviatura və Instagram/TikTok daxili brauzerləri bu mühitdə əlçatan deyildi. Canlı Turnstile challenge, Google Sheets saxlanması, real email və Telegram göndərişi ayrıca production icazəsi gözləyir. Satış və dönüşüm təsiri real trafiklə ölçülür.
- Portfolio üçün dörd mövcud keçid saxlanıb. Əlçatan real layihə ekran görüntüləri və təsdiqlənmiş production URL bu paketdə olmadığı üçün portfolio kartları mətn əsaslıdır. Mütləq `canonical`, `og:url` və `og:image` domeni məlum olduqda tamamlanır.

| Lokal Chromium, bir naviqasiya | FCP | LCP | CLS |
|---|---:|---:|---:|
| 390 px mobil emulyasiya | 228 ms | 228 ms | 0 |
| 1440 px masaüstü | 68 ms | 68 ms | 0 |

Bu ölçülər lokal demo serverində gecikmə və CPU məhdudiyyəti tətbiq edilmədən alınıb. Production Core Web Vitals üçün real istifadəçi ölçüləri tələb olunur.

## Lokal işə salma və deployment

```powershell
npm.cmd ci
npm.cmd run dev
```

`http://127.0.0.1:4173` lokal demo ünvanıdır. Yuxarıdakı server işləyərkən ikinci terminalda:

```powershell
npm.cmd test
npm.cmd run test:browser
```

Brauzer testi üçün Node 22+ və Chromium tələb olunur. Yol fərqlidirsə `CHROME_PATH` təyin edilir. Bu Windows mühitində renderer başlaması üçün yalnız lokal brauzer sınağında `CHROME_LOCAL_TEST_NO_SANDBOX=1` istifadə edilib.

Production build `npm.cmd run build` ilə hazırlanır. Cloudflare Pages build əmri `npm run build`, çıxış `dist`, layihə kökü isə bu qovluqdur. Ayrı production təsdiqindən sonra mövcud Git inteqrasiyasından və ya `npm.cmd run deploy` əmrindən istifadə edilir.
