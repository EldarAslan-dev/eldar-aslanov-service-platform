import type {Localized} from './catalog.js';
// Stable machine IDs; the UI and server use the same allowlist.
export const featureLabels = {
  "contact": [
    "Əlaqə forması",
    "Contact form",
    "İletişim formu"
  ],
  "whatsapp": [
    "WhatsApp əlaqəsi",
    "WhatsApp contact",
    "WhatsApp iletişimi"
  ],
  "seo": [
    "Axtarış sistemləri üçün optimizasiya (SEO)",
    "Search engine optimization (SEO)",
    "Arama motoru optimizasyonu (SEO)"
  ],
  "analytics": [
    "Ziyarətçi analitikası",
    "Visitor analytics",
    "Ziyaretçi analitiği"
  ],
  "motion": [
    "Animasiya və keçidlər",
    "Animations and transitions",
    "Animasyon ve geçişler"
  ],
  "3d": [
    "3D interaktiv elementlər",
    "Interactive 3D elements",
    "İnteraktif 3D öğeler"
  ],
  "gallery": [
    "Şəkil və video qalereyası",
    "Photo and video gallery",
    "Fotoğraf ve video galerisi"
  ],
  "admin": [
    "Məzmun idarəetmə paneli",
    "Content management dashboard",
    "İçerik yönetim paneli"
  ],
  "blog": [
    "Bloq və xəbər bölməsi",
    "Blog and news",
    "Blog ve haberler"
  ],
  "pages": [
    "Çoxsaylı səhifələr",
    "Multiple pages",
    "Çok sayfalı yapı"
  ],
  "catalog": [
    "Məhsul / xidmət kataloqu",
    "Product / service catalog",
    "Ürün / hizmet kataloğu"
  ],
  "cart": [
    "Səbət və sifarişlər",
    "Cart and orders",
    "Sepet ve siparişler"
  ],
  "payment": [
    "Onlayn ödəniş",
    "Online payments",
    "Online ödeme"
  ],
  "accounts": [
    "İstifadəçi hesabları",
    "User accounts",
    "Kullanıcı hesapları"
  ],
  "stock": [
    "Anbar və stok nəzarəti",
    "Inventory and stock control",
    "Depo ve stok kontrolü"
  ],
  "delivery": [
    "Çatdırılma idarəetməsi",
    "Delivery management",
    "Teslimat yönetimi"
  ],
  "discount": [
    "Endirimlər və kuponlar",
    "Discounts and coupons",
    "İndirim ve kuponlar"
  ],
  "roles": [
    "Rol və giriş icazələri",
    "Roles and permissions",
    "Rol ve erişim izinleri"
  ],
  "reports": [
    "Hesabat və statistika",
    "Reports and statistics",
    "Rapor ve istatistikler"
  ],
  "clients": [
    "Müştəri və müraciət idarəetməsi",
    "Client and lead management",
    "Müşteri ve talep yönetimi"
  ],
  "notify": [
    "Avtomatik bildirişlər",
    "Automatic notifications",
    "Otomatik bildirimler"
  ],
  "integrations": [
    "Digər sistemlərlə inteqrasiya",
    "External integrations",
    "Harici entegrasyonlar"
  ],
  "import": [
    "Excel / məlumat idxalı və ixracı",
    "Excel / data import and export",
    "Excel / veri içe ve dışa aktarma"
  ],
  "audit": [
    "Əməliyyat tarixçəsi",
    "Activity history",
    "İşlem geçmişi"
  ],
  "ai": [
    "Süni intellekt funksiyaları",
    "AI features",
    "Yapay zekâ özellikleri"
  ],
  "chat": [
    "Canlı mesajlaşma",
    "Live messaging",
    "Canlı mesajlaşma"
  ],
  "files": [
    "Fayl və media idarəetməsi",
    "File and media management",
    "Dosya ve medya yönetimi"
  ],
  "automation": [
    "Təkrarlanan işlərin avtomatlaşdırılması",
    "Workflow automation",
    "İş akışı otomasyonu"
  ],
  "api": [
    "API hazırlanması / inteqrasiyası",
    "API development / integration",
    "API geliştirme / entegrasyon"
  ],
  "data": [
    "Məlumatların saxlanılması",
    "Data storage",
    "Veri saklama"
  ],
  "docs": [
    "Texniki sənədləşdirmə",
    "Technical documentation",
    "Teknik dokümantasyon"
  ],
  "security": [
    "Təhlükəsizlik təkmilləşdirməsi",
    "Security improvements",
    "Güvenlik iyileştirmeleri"
  ],
  "performance": [
    "Sürət və performans",
    "Speed and performance",
    "Hız ve performans"
  ],
  "backup": [
    "Backup və bərpa",
    "Backup and recovery",
    "Yedekleme ve kurtarma"
  ],
  "deploy": [
    "Yayımlama və konfiqurasiya",
    "Deployment and configuration",
    "Yayınlama ve yapılandırma"
  ],
  "monitor": [
    "Monitorinq və xəta izləmə",
    "Monitoring and error tracking",
    "İzleme ve hata takibi"
  ],
  "responsive": [
    "Mobil uyğunluq",
    "Mobile responsiveness",
    "Mobil uyumluluk"
  ],
  "game": [
    "Oyun mexanikası və səviyyələr",
    "Game mechanics and levels",
    "Oyun mekanikleri ve seviyeler"
  ],
  "scores": [
    "Xal və liderlər cədvəli",
    "Scores and leaderboard",
    "Puan ve liderlik tablosu"
  ],
  "multiplayer": [
    "Çoxoyunçulu rejim",
    "Multiplayer mode",
    "Çok oyunculu mod"
  ],
  "obs": [
    "OBS və yayım inteqrasiyası",
    "OBS and streaming integration",
    "OBS ve yayın entegrasyonu"
  ],
  "gifts": [
    "Hədiyyə və canlı chat hadisələri",
    "Gift and live chat events",
    "Hediye ve canlı sohbet olayları"
  ],
  "browser": [
    "Brauzer əməliyyatları",
    "Browser workflows",
    "Tarayıcı işlemleri"
  ],
  "search": [
    "Axtarış və filtrlər",
    "Search and filters",
    "Arama ve filtreler"
  ],
  "migration": [
    "Mövcud məlumatların köçürülməsi",
    "Existing data migration",
    "Mevcut veri taşıma"
  ],
  "fix": [
    "Mövcud xətaların düzəldilməsi",
    "Fix existing issues",
    "Mevcut hataların giderilmesi"
  ],
  "knowledge": [
    "Məlumat bazasından cavablar",
    "Knowledge-base answers",
    "Bilgi tabanı yanıtları"
  ],
  "handoff": [
    "Operatora yönləndirmə",
    "Human handoff",
    "Temsilciye yönlendirme"
  ]
} satisfies Record<string,Localized>;
export const serviceFeatures: Record<string,readonly string[]> = {
  "landing": [
    "contact",
    "whatsapp",
    "seo",
    "analytics",
    "motion",
    "3d"
  ],
  "portfolio": [
    "gallery",
    "motion",
    "admin",
    "contact",
    "seo",
    "3d"
  ],
  "corporate": [
    "pages",
    "catalog",
    "admin",
    "blog",
    "contact",
    "seo",
    "analytics"
  ],
  "ecommerce": [
    "catalog",
    "cart",
    "payment",
    "accounts",
    "stock",
    "delivery",
    "discount",
    "admin",
    "search"
  ],
  "fullstack": [
    "accounts",
    "roles",
    "reports",
    "data",
    "api",
    "integrations",
    "notify",
    "payment"
  ],
  "admin": [
    "roles",
    "reports",
    "search",
    "import",
    "audit",
    "notify",
    "data"
  ],
  "crm": [
    "clients",
    "roles",
    "reports",
    "notify",
    "import",
    "audit",
    "integrations"
  ],
  "erp": [
    "stock",
    "clients",
    "roles",
    "reports",
    "import",
    "audit",
    "integrations",
    "automation"
  ],
  "api": [
    "accounts",
    "roles",
    "data",
    "integrations",
    "docs",
    "security",
    "deploy"
  ],
  "telegram": [
    "automation",
    "notify",
    "accounts",
    "payment",
    "data",
    "integrations",
    "admin",
    "ai"
  ],
  "discord": [
    "automation",
    "notify",
    "roles",
    "data",
    "integrations",
    "admin"
  ],
  "extension": [
    "browser",
    "automation",
    "accounts",
    "data",
    "integrations",
    "payment"
  ],
  "chatbot": [
    "ai",
    "knowledge",
    "handoff",
    "chat",
    "integrations",
    "analytics"
  ],
  "automation": [
    "automation",
    "integrations",
    "import",
    "notify",
    "reports",
    "data"
  ],
  "realtime": [
    "chat",
    "accounts",
    "notify",
    "files",
    "roles",
    "data"
  ],
  "stream": [
    "obs",
    "gifts",
    "game",
    "scores",
    "multiplayer",
    "admin"
  ],
  "browsergame": [
    "game",
    "scores",
    "multiplayer",
    "accounts",
    "payment",
    "motion"
  ],
  "3d": [
    "3d",
    "motion",
    "gallery",
    "responsive",
    "performance",
    "contact"
  ],
  "payment": [
    "payment",
    "accounts",
    "notify",
    "reports",
    "integrations",
    "security"
  ],
  "database": [
    "data",
    "migration",
    "backup",
    "security",
    "performance",
    "docs"
  ],
  "redesign": [
    "responsive",
    "motion",
    "seo",
    "contact",
    "performance",
    "admin"
  ],
  "bugfix": [
    "fix",
    "security",
    "performance",
    "integrations",
    "docs"
  ],
  "performance": [
    "performance",
    "responsive",
    "monitor",
    "data",
    "seo"
  ],
  "deployment": [
    "deploy",
    "security",
    "backup",
    "monitor",
    "docs",
    "migration"
  ],
  "maintenance": [
    "monitor",
    "backup",
    "security",
    "fix",
    "performance",
    "deploy"
  ],
  "custom": [
    "accounts",
    "admin",
    "api",
    "data",
    "integrations",
    "ai",
    "chat",
    "automation",
    "payment",
    "deploy"
  ]
};
export const briefLabels = {
  "business": [
    "Fəaliyyət sahəsi",
    "Business sector",
    "Faaliyet alanı"
  ],
  "audience": [
    "Hədəf auditoriya",
    "Target audience",
    "Hedef kitle"
  ],
  "features": [
    "Lazım olan funksiyalar",
    "Required features",
    "Gerekli özellikler"
  ],
  "featuresHint": [
    "Yalnız ehtiyacınız olanları seçin. Əmin deyilsinizsə, boş saxlayın.",
    "Select what you need. Leave blank if unsure.",
    "Yalnız gerekenleri seçin. Emin değilseniz boş bırakın."
  ],
  "more": [
    "Əlavə layihə məlumatları (istəyə bağlı)",
    "More project details (optional)",
    "Ek proje bilgileri (isteğe bağlı)"
  ],
  "references": [
    "Nümunə saytlar, Figma və digər materialların linkləri",
    "Reference websites, Figma and other material links",
    "Örnek siteler, Figma ve diğer materyal bağlantıları"
  ],
  "design": [
    "Dizaynın vəziyyəti",
    "Design status",
    "Tasarım durumu"
  ],
  "assets": [
    "Loqo, şəkil və mətnlər",
    "Logo, images and copy",
    "Logo, görsel ve metinler"
  ],
  "languages": [
    "Layihənin dilləri",
    "Project languages",
    "Proje dilleri"
  ],
  "hosting": [
    "Domen, hostinq və yayımlama",
    "Domain, hosting and launch",
    "Alan adı, hosting ve yayınlama"
  ],
  "support": [
    "Təhvildən sonra dəstək",
    "Post-delivery support",
    "Teslim sonrası destek"
  ],
  "extra": [
    "Əlavə funksiyalar və qeydlər",
    "Other features and notes",
    "Ek özellikler ve notlar"
  ],
  "receipt": [
    "Bu email ünvanına müraciət təsdiqi göndərilsin (istəyə bağlı, limit daxilində).",
    "Send a request confirmation to this email (optional, subject to limits).",
    "Bu e-posta adresine talep onayı gönderilsin (isteğe bağlı, limit dahilinde)."
  ],
  "unknown": [
    "Müzakirə olunacaq",
    "To be discussed",
    "Görüşülecek"
  ],
  "goal": [
    "Layihənin məqsədi və tələbləri",
    "Project goals and requirements",
    "Projenin amacı ve ihtiyaçları"
  ]
} satisfies Record<string,Localized>;
export const briefOptions = {
  "design": {
    "unknown": [
      "Müzakirə olunacaq",
      "To be discussed",
      "Görüşülecek"
    ],
    "developer": [
      "Fərdi dizayn hazırlansın",
      "Create a custom design",
      "Özel tasarım hazırlansın"
    ],
    "ready": [
      "Hazır dizayn var",
      "Design is ready",
      "Hazır tasarım var"
    ],
    "redesign": [
      "Mövcud dizayn yenilənsin",
      "Redesign existing product",
      "Mevcut tasarım yenilensin"
    ]
  },
  "assets": {
    "unknown": [
      "Müzakirə olunacaq",
      "To be discussed",
      "Görüşülecek"
    ],
    "ready": [
      "Hamısı hazırdır",
      "All ready",
      "Hepsi hazır"
    ],
    "partial": [
      "Bir hissəsi hazırdır",
      "Partially ready",
      "Kısmen hazır"
    ],
    "none": [
      "Hazır deyil",
      "Not ready",
      "Hazır değil"
    ]
  },
  "hosting": {
    "unknown": [
      "Müzakirə olunacaq",
      "To be discussed",
      "Görüşülecek"
    ],
    "ready": [
      "Mövcuddur",
      "Already available",
      "Mevcut"
    ],
    "need": [
      "Alınması və quraşdırılması lazımdır",
      "Need setup and hosting",
      "Satın alma ve kurulum gerekli"
    ],
    "code": [
      "Yalnız mənbə kodları",
      "Source code only",
      "Yalnız kaynak kodu"
    ]
  },
  "support": {
    "unknown": [
      "Müzakirə olunacaq",
      "To be discussed",
      "Görüşülecek"
    ],
    "monthly": [
      "Aylıq texniki dəstək",
      "Monthly maintenance",
      "Aylık teknik destek"
    ],
    "none": [
      "Davamlı dəstək lazım deyil",
      "No ongoing support",
      "Sürekli destek gerekmiyor"
    ]
  },
  "languages": {
    "az": [
      "Azərbaycan dili",
      "Azerbaijani",
      "Azerbaycan Türkçesi"
    ],
    "en": [
      "İngilis dili",
      "English",
      "İngilizce"
    ],
    "tr": [
      "Türk dili",
      "Turkish",
      "Türkçe"
    ],
    "ru": [
      "Rus dili",
      "Russian",
      "Rusça"
    ],
    "other": [
      "Digər",
      "Other",
      "Diğer"
    ]
  }
} satisfies Record<string,Record<string,Localized>>;
export interface ProjectBrief {
 business:string; audience:string; features:string[]; references:string; extra:string;
 design:string; assets:string; languages:string[]; hosting:string; support:string; receipt:boolean;
}
export const emptyBrief=():ProjectBrief=>({business:'',audience:'',features:[],references:'',extra:'',design:'unknown',assets:'unknown',languages:[],hosting:'unknown',support:'unknown',receipt:false});
export function validateBrief(value:unknown,service:string,channel:string):ProjectBrief|null {
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const v=value as Record<string,unknown>;
 const out=emptyBrief();
 const limits={business:120,audience:120,references:400,extra:400} as const;
 for(const key of Object.keys(limits) as (keyof typeof limits)[]){const x=v[key];if(typeof x!=='string'||x.length>limits[key])return null;out[key]=x.trim();}
 for(const key of ['design','assets','hosting','support'] as const){const x=v[key];if(typeof x!=='string'||!Object.hasOwn(briefOptions[key],x))return null;out[key]=x;}
 const list=(x:unknown,allowed:readonly string[]):string[]|null=>Array.isArray(x)&&x.length<=allowed.length&&x.every(y=>typeof y==='string'&&allowed.includes(y))&&new Set(x).size===x.length?[...x]:null;
 const features=list(v.features,serviceFeatures[service]??[]),languages=list(v.languages,Object.keys(briefOptions.languages));
 if(!features||!languages||typeof v.receipt!=='boolean'||(v.receipt&&channel!=='email'))return null;
 out.features=features;out.languages=languages;out.receipt=v.receipt;
 if(new TextEncoder().encode(JSON.stringify(out)).length>4200)return null;
 return out;
}
