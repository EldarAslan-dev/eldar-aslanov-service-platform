import type { Localized } from "../shared/catalog.js";

// Calendar estimates begin once scope, materials and access are agreed.
export const delivery: Record<string, readonly [number, number]> = {
  landing: [4, 7], portfolio: [5, 10], corporate: [10, 18], ecommerce: [15, 25],
  admin: [7, 14], api: [4, 8], telegram: [3, 6], discord: [3, 6],
  extension: [4, 8], realtime: [5, 10], "3d": [8, 15], payment: [4, 7],
  database: [3, 6], redesign: [5, 10], bugfix: [1, 3], performance: [2, 5],
  deployment: [2, 4],
};

export const scope: Record<string, Localized> = {
  landing: ["1 səhifə, 5 bölməyədək · Mobil dizayn · 1 əlaqə forması", "1 page, up to 5 sections · Mobile layout · 1 contact form", "1 sayfa, en fazla 5 bölüm · Mobil tasarım · 1 iletişim formu"],
  portfolio: ["1 dildə bio və əlaqə · 6 layihəyədək · Sosial keçidlər", "One-language bio and contact · Up to 6 projects · Social links", "Tek dilde biyografi ve iletişim · En fazla 6 proje · Sosyal bağlantılar"],
  corporate: ["1 dildə 5 səhifəyədək · Xidmət təqdimatı · 1 əlaqə forması", "Up to 5 pages in one language · Service pages · 1 contact form", "Tek dilde en fazla 5 sayfa · Hizmet sunumu · 1 iletişim formu"],
  ecommerce: ["20 məhsul üçün kataloq · Səbət və sifariş forması · Sadə idarəetmə paneli", "Catalog for 20 products · Cart and order form · Basic admin panel", "20 ürünlük katalog · Sepet ve sipariş formu · Temel yönetim paneli"],
  admin: ["1 məlumat növünün idarəsi · Sadə rol bölgüsü · 1 xülasə ekranı", "Manage 1 data type · Basic roles · 1 overview screen", "1 veri türünün yönetimi · Temel roller · 1 özet ekranı"],
  api: ["1 məlumat modeli · Əsas REST əməliyyatları · Endpoint sənədləri", "1 data model · Basic REST operations · Endpoint documentation", "1 veri modeli · Temel REST işlemleri · Uç nokta belgeleri"],
  telegram: ["3 komandadək · 1 bildiriş axını · 1 dil", "Up to 3 commands · 1 notification flow · 1 language", "En fazla 3 komut · 1 bildirim akışı · 1 dil"],
  discord: ["1 server · 3 komandadək · 1 sadə avtomatlaşdırma", "1 server · Up to 3 commands · 1 simple automation", "1 sunucu · En fazla 3 komut · 1 basit otomasyon"],
  extension: ["Chrome üçün 1 əməliyyat · Sadə popup · Lokal quraşdırma", "1 Chrome action · Basic popup · Local installation", "Chrome için 1 işlem · Temel açılır pencere · Yerel kurulum"],
  realtime: ["1 söhbət otağı · Mətn mesajları · Mövcud giriş sisteminə qoşulma", "1 chat room · Text messages · Connect to existing sign-in", "1 sohbet odası · Metin mesajları · Mevcut giriş sistemine bağlantı"],
  "3d": ["1 veb səhifə · Hazır model ilə 1 səhnə · Sadə qarşılıqlı əlaqə", "1 web page · 1 scene using a supplied model · Basic interaction", "1 web sayfası · Hazır modelle 1 sahne · Temel etkileşim"],
  payment: ["1 provayder · Mövcud sifariş axını · Sandbox yoxlaması", "1 provider · Existing checkout · Sandbox verification", "1 sağlayıcı · Mevcut sipariş akışı · Sandbox doğrulaması"],
  database: ["Kiçik layihə üçün sxem · Əlaqələr · SQL skripti", "Schema for a small project · Relationships · SQL script", "Küçük proje için şema · İlişkiler · SQL betiği"],
  redesign: ["1 mövcud səhifə · Maket yeniləməsi · Mobil uyğunlaşdırma", "1 existing page · Layout refresh · Responsive adaptation", "1 mevcut sayfa · Düzen yenilemesi · Mobil uyarlama"],
  bugfix: ["1 təkrarlana bilən kiçik xəta · Düzəliş · Yoxlama", "1 reproducible minor issue · Fix · Verification", "1 tekrarlanabilir küçük hata · Düzeltme · Doğrulama"],
  performance: ["1 səhifənin auditi · 1 prioritet düzəliş · Əvvəl və sonra ölçmə", "Audit 1 page · 1 priority fix · Before and after measurement", "1 sayfa denetimi · 1 öncelikli düzeltme · Önce ve sonra ölçüm"],
  deployment: ["1 tətbiq · Docker konfiqurasiyası · 1 mühitə yerləşdirmə", "1 application · Docker configuration · Deploy to 1 environment", "1 uygulama · Docker yapılandırması · 1 ortama yayınlama"],
  maintenance: ["1 sayt · Aylıq texniki yoxlama · 1 kiçik dəyişiklik", "1 site · Monthly technical check · 1 small update", "1 site · Aylık teknik kontrol · 1 küçük değişiklik"],
};

export const featured = ["landing", "corporate", "ecommerce", "portfolio", "telegram", "fullstack"];
