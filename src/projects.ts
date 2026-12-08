import type { Localized } from "../shared/catalog.js";
interface Project {
  name: string;
  type: Localized;
  problem: Localized;
  solution: Localized;
  tech: string[];
  urls: { kind: "github" | "live"; url: string }[];
  image?: string;
  imageAlt?: Localized;
}
export const projects: Project[] = [
  {
    name: "QuickBite",
    type: [
      "Restoran sifariş sistemi",
      "Restaurant ordering system",
      "Restoran sipariş sistemi",
    ],
    problem: [
      "Menyu və sifarişləri vahid sistemdə idarə etmək.",
      "Manage menus and orders in one system.",
      "Menü ve siparişleri tek sistemde yönetmek.",
    ],
    solution: [
      "Müştəri sifariş interfeysi, admin panel və satış hesabatları.",
      "Customer ordering interface, admin panel and sales reports.",
      "Müşteri sipariş arayüzü, yönetim paneli ve satış raporları.",
    ],
    tech: ["ASP.NET Core", "React", "SQL Server"],
    urls: [{ kind: "github", url: "https://github.com/EldarAslan-dev/QuickBite-Fast-Food-Ordering-API" }],
  },
  {
    name: "PlayDesk",
    type: [
      "Oyun klubu idarəetməsi",
      "Gaming club management",
      "Oyun kulübü yönetimi",
    ],
    problem: [
      "Oyun masalarını, istifadə müddətini və ödənişləri izləmək.",
      "Track gaming tables, session time and payments.",
      "Oyun masalarını, oturum sürelerini ve ödemeleri takip etmek.",
    ],
    solution: [
      "Real vaxtda yenilənən idarəetmə paneli.",
      "A management dashboard with real-time updates.",
      "Gerçek zamanlı güncellenen yönetim paneli.",
    ],
    tech: ["ASP.NET Core", "SignalR"],
    urls: [{ kind: "github", url: "https://github.com/EldarAslan-dev/PlayDesk" }],
  },
  {
    name: "GiftArena",
    type: [
      "Canlı yayım platforması",
      "Interactive streaming platform",
      "Canlı yayın platformu",
    ],
    problem: [
      "İzləyicilərin canlı yayımlarda interaktiv iştirakını təmin etmək.",
      "Enable interactive audience participation in live streams.",
      "İzleyicilerin canlı yayınlara etkileşimli katılımını sağlamak.",
    ],
    solution: [
      "OBS browser source və interaktiv oyunlar üçün veb platforma.",
      "A web platform for OBS browser sources and interactive games.",
      "OBS browser source ve etkileşimli oyunlar için web platformu.",
    ],
    tech: ["React", "TypeScript", "WebSocket"],
    urls: [{ kind: "live", url: "https://giftarenagame.top/" }],
  },

  {
    name: "Bilgeyis Mirzazada",
    type: [
      "Motion dizayner üçün portfolio və idarəetmə sistemi",
      "Motion designer portfolio and content management system",
      "Motion tasarımcı portfolyosu ve içerik yönetim sistemi",
    ],
    problem: [
      "Dizayn layihələrini professional şəkildə təqdim etmək, potensial müştərilərlə əlaqə qurmaq və saytın məzmununu idarə etmək.",
      "Showcase design projects professionally, connect with potential clients and manage website content.",
      "Tasarım projelerini profesyonel şekilde sergilemek, potansiyel müşterilerle iletişim kurmak ve site içeriklerini yönetmek.",
    ],
    solution: [
      "İnteraktiv animasiyalar, responsive portfolio, layihə kataloqu, əlaqə sistemi və ayrıca admin paneli olan fərdi veb platforma.",
      "A custom web platform featuring interactive animations, a responsive portfolio, project catalog, contact system and dedicated admin dashboard.",
      "İnteraktif animasyonlar, responsive portfolyo, proje kataloğu, iletişim sistemi ve özel yönetim paneli içeren web platformu.",
    ],
    tech: [],
    urls: [{ kind: "live", url: "https://bilgeyismirzazada.com/" }],
  },
];
