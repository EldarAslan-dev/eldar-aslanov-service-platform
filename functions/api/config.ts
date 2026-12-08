import {isConfigured,type Env} from '../lib.js';
export const onRequestGet=({env}: {env:Env})=>Response.json(isConfigured(env)?{mode:'live',siteKey:env.TURNSTILE_SITE_KEY}:{mode:'disabled'},{headers:{'Cache-Control':'no-store'}});
