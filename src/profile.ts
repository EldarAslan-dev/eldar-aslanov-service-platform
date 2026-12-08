import type {Localized} from '../shared/catalog.js';
export const profile = {
 name: 'Eldar Aslanov', role: 'Full Stack Developer',
 github: 'https://github.com/EldarAslan-dev', instagram: 'https://www.instagram.com/eldaraslanov.dev/',
 // Set these only when you are ready to publish your contact details.
 email: '', whatsapp: '',
 bio: ['Veb tətbiqlərin frontend və backend hissələrini, verilənlər bazasını və yayımlama prosesini əhatə edən proqram təminatı hazırlayıram. Layihənin tələblərini birbaşa mənimlə müzakirə edə bilərsiniz.', 'I build software covering frontend, backend, databases and deployment. You can discuss your project requirements directly with me.', 'Frontend, backend, veritabanı ve yayınlama süreçlerini kapsayan yazılımlar geliştiriyorum. Proje ihtiyaçlarınızı doğrudan benimle görüşebilirsiniz.'] as Localized,
 skills: [{name:'Frontend',items:['React','Next.js','TypeScript','Tailwind CSS','Three.js']},{name:'Backend',items:['C#','.NET','ASP.NET Core','EF Core','NestJS','SignalR']},{name:'Database',items:['SQL Server','PostgreSQL','SQLite']},{name:'Infrastructure',items:['Docker','Nginx','RabbitMQ','GitHub']}]
};
