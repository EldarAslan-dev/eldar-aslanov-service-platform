import {validateBrief,type ProjectBrief} from './brief.js';
import {services,langs,termsVersion,type Lang} from './catalog.js';
export interface Order {id:string;service:string;name:string;channel:'email'|'whatsapp'|'telegram';contact:string;description:string;budget:string;deadline:string;source:boolean;accepted:true;termsVersion:string;lang:Lang;utm:string;brief?:ProjectBrief;}
export const budgets=['unknown','100-300','300-500','500-1000','1000-2000','2000+'];
export const deadlines=['flexible','urgent','week','month'];
export function validateOrder(value:unknown):Order|null {
 if(!value||typeof value!=='object')return null;
 const x=value as Record<string,unknown>; const str=(k:string,min:number,max:number)=>typeof x[k]==='string'&&(x[k] as string).trim().length>=min&&(x[k] as string).length<=max;
 if(!str('id',36,36)||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(x.id))||!services.some(s=>s.id===x.service)||!str('name',2,100)||!str('description',15,2000)||!str('contact',3,160)||!['email','whatsapp','telegram'].includes(String(x.channel))||!budgets.includes(String(x.budget))||!deadlines.includes(String(x.deadline))||typeof x.source!=='boolean'||x.accepted!==true||x.termsVersion!==termsVersion||!langs.includes(x.lang as Lang)||!str('utm',0,200))return null;
 const contact=String(x.contact).trim();
 if(x.channel==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))return null;
 if(x.channel==='whatsapp'&&(!/^\+?[\d ()-]{7,25}$/.test(contact)||contact.replace(/\D/g,'').length<7||contact.replace(/\D/g,'').length>15))return null;
 if(x.channel==='telegram'&&!/^@?[a-zA-Z0-9_]{5,32}$/.test(contact))return null;
 const brief=x.brief===undefined?undefined:validateBrief(x.brief,String(x.service),String(x.channel));
 if(brief===null)return null;
 if(brief?.receipt&&!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(contact))return null;
 const normalized:Order={id:String(x.id),service:String(x.service),name:String(x.name).trim(),channel:x.channel as Order['channel'],contact,description:String(x.description).trim(),budget:String(x.budget),deadline:String(x.deadline),source:x.source,accepted:true,termsVersion,lang:x.lang as Lang,utm:String(x.utm).trim(),...(brief?{brief}:{})};
 // Reserve room for the Turnstile token and request framing in the existing 16KB API limit.
 return new TextEncoder().encode(JSON.stringify(normalized)).length<=12500?normalized:null;
}
