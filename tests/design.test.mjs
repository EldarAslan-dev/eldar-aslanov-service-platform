import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {services,langs,terms,local} from '../dist/shared/catalog.js';
import {projects} from '../dist/src/projects.js';
import {profile} from '../dist/src/profile.js';
import {copy} from '../dist/src/i18n.js';
import {delivery, featured, scope} from '../dist/src/offers.js';
const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');
const luminance=h=>{const channels=h.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;};
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
for(const [theme,bg,card,fg,muted,accent,on,input] of [['light','FAFAF9','FFFFFF','18181B','52525B','1D4ED8','FFFFFF','71717A'],['dark','18181B','202024','FAFAF9','C4C4CC','93B4FF','18181B','A1A1AA']]){
 test(`${theme}: WCAG AA token contrast`,()=>{for(const v of [fg,muted,accent])for(const surface of [bg,card])assert.ok(ratio(v,surface)>=4.5,`${v} on ${surface}`);assert.ok(ratio(on,accent)>=4.5);assert.ok(ratio(input,card)>=3);for(const v of [bg,card,fg,muted,accent,on,input])assert.ok(css.toUpperCase().includes('#'+v));});
}
test('all service and UI copy entries have AZ/EN/TR',()=>{for(const l of langs){for(const s of services)for(const v of [s.name,s.description,s.features])assert.ok(local(v,l).trim());for(const v of Object.values(copy))assert.ok(local(v,l).trim());for(const [h,d] of terms){assert.ok(local(h,l));assert.ok(local(d,l));}}});
test('real projects remain listed with correctly labelled HTTPS links', () => {
  assert.equal(profile.name, 'Eldar Aslanov');
  for (const name of ['QuickBite', 'PlayDesk', 'GiftArena', 'Bilgeyis Mirzazada']) {
    assert.ok(projects.some((project) => project.name === name), name);
  }
  for (const project of projects) {
    assert.ok(project.urls.length);
    for (const { kind, url } of project.urls) {
      const link = new URL(url);
      assert.equal(link.protocol, 'https:');
      assert.equal(link.hostname === 'github.com', kind === 'github');
    }
    for (const lang of langs) {
      assert.ok(local(project.problem, lang));
      assert.ok(local(project.solution, lang));
    }
  }
});
test('each priced service has a translated base scope and applicable timeline', () => {
  const ids = new Set(services.map(({id}) => id));
  assert.equal(new Set(featured).size, featured.length);
  assert.ok(featured.every((id) => ids.has(id) && id !== 'custom'));
  for (const {id, price, unit} of services) {
    if (price === null) continue;
    assert.ok(price > 0);
    assert.ok(langs.every((lang) => local(scope[id], lang).trim()));
    if (!unit) {
      const [earliest, latest] = delivery[id];
      assert.ok(earliest > 0 && latest >= earliest);
    }
  }
  for (const id of ['fullstack','crm','erp','chatbot','automation','stream','browsergame','custom']) {
    assert.equal(services.find((service) => service.id === id)?.price, null, id);
  }
});
test('no decorative gradients in CSS',()=>assert.doesNotMatch(css,/gradient\(/i));
