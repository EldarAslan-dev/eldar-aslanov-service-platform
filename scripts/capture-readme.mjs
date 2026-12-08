// Optional documentation tool. Read-only browser capture; never submits a form.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
const root = process.cwd();
const target = new URL(process.argv[2] ?? 'http://localhost:4173/');
if (!['http:', 'https:'].includes(target.protocol)) throw new Error('Use an HTTP(S) URL.');
const output = resolve(root, 'docs/readme');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({headless:true});
const shots = [];
async function capture(page, file, title) {
  await page.screenshot({ path: resolve(output, file), animations: 'disabled' });
  shots.push({file,title});
}
async function openPage(viewport) {
  const context = await browser.newContext({viewport,deviceScaleFactor:1,colorScheme:'light',reducedMotion:'reduce'});
  const page = await context.newPage();
  // Prevent real mutations, including an accidental order submission.
  await page.route('**/*', async route => {
    if (!['GET','HEAD','OPTIONS'].includes(route.request().method())) return route.abort();
    return route.continue();
  });
  await page.goto(target.href,{waitUntil:'domcontentloaded',timeout:30000});
  await page.locator('h1').first().waitFor({state:'visible',timeout:15000});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  return {context,page};
}
try {
  const {context,page} = await openPage({width:1440,height:900});
  await capture(page,'desktop-light.png','Desktop — Light Mode');
  const theme = page.locator('#theme');
  if (await theme.isVisible()) {
    await theme.click(); await page.waitForTimeout(600);
    if (await page.locator('html').getAttribute('data-theme') === 'dark') {
      await capture(page,'desktop-dark.png','Desktop — Dark Mode');
      await theme.click();
    }
  }
  for (const [selector,file,title] of [['#services','services.png','Xidmət kataloqu'],['#portfolio','portfolio.png','Portfolio'],['#order','request.png','Sifariş forması']]) {
    const section = page.locator(selector);
    if (await section.count()) {
      await section.evaluate(el => el.scrollIntoView({block:'start',behavior:'instant'}));
      await page.waitForTimeout(700);
      await capture(page,file,title);
    }
  }
  await context.close();
  const mobile = await openPage({width:390,height:844});
  await capture(mobile.page,'mobile.png','Mobil — 390px');
  await mobile.context.close();
  const readmePath = resolve(root,'README.md');
  const readme = await readFile(readmePath,'utf8');
  const start = '<!-- README-SCREENSHOTS:START -->';
  const end = '<!-- README-SCREENSHOTS:END -->';
  if (!readme.includes(start) || !readme.includes(end)) throw new Error('README screenshot markers missing. Screenshots are saved; insert them manually.');
  const block = ['<div align="center">', ...shots.flatMap(s=>[`<h4>${s.title}</h4>`,`<img src="docs/readme/${s.file}" alt="${s.title}" width="${s.file==='mobile.png'?'340':'100%'}" />`]),'<p><sub>Actual browser screenshots; captured without submitting an order.</sub></p>','</div>'].join('\n');
  const updated = readme.slice(0,readme.indexOf(start)+start.length)+'\n'+block+'\n'+readme.slice(readme.indexOf(end));
  await writeFile(readmePath,updated,'utf8');
  console.log(`Saved ${shots.length} real screenshots and updated README.md.`);
} finally { await browser.close(); }
