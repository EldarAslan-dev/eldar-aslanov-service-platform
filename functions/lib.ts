export interface Env {TURNSTILE_SITE_KEY?:string;TURNSTILE_SECRET_KEY?:string;APPS_SCRIPT_URL?:string;APPS_SCRIPT_SECRET?:string;ALLOWED_HOSTS?:string;}
export function isConfigured(e:Env):boolean{return !!(e.TURNSTILE_SITE_KEY&&e.TURNSTILE_SECRET_KEY&&e.APPS_SCRIPT_URL&&/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(e.APPS_SCRIPT_URL)&&e.APPS_SCRIPT_SECRET&&e.APPS_SCRIPT_SECRET.length>=32&&e.ALLOWED_HOSTS);}
export function json(body:object,status=200){return Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
