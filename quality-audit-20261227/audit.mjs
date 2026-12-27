// Read-only production evidence for this public site. No form interaction.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
const require = createRequire(import.meta.url);
const sites = JSON.parse(readFileSync(new URL('./portfolio.json', import.meta.url), 'utf8'));
const name = process.argv[2];
if (!Object.hasOwn(sites, name)) throw new Error('Unknown site');
const { origin, paths: allPaths } = sites[name];
const shard = process.env.AUDIT_SHARD;
if (shard && !['1','2'].includes(shard)) throw new Error('Invalid audit shard');
const offset = shard === '2' ? 5 : 0;
const paths = shard ? allPaths.slice(offset, offset + 5) : allPaths;
const out = resolve(process.argv[3] || 'quality-output');
mkdirSync(out, { recursive: true });
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BLOCK = ['*googletagmanager.com*','*google-analytics.com*','*posthog.com*','*submit-form.com*','*formspark.io*','*sentry.io*','*clarity.ms*'];
const analytics = /(^|\.)(googletagmanager\.com|google-analytics\.com|posthog\.com|submit-form\.com|formspark\.io|sentry\.io|clarity\.ms)$/i;
const dimensions = [ {width:390,height:844}, {width:1440,height:1000} ];
const result = { site:name, origin, startedAt:new Date().toISOString(), evidenceVersion:'production-evidence-2', browser:chromium.executablePath(), pages:[] };
const persist = () => writeFileSync(join(out,'evidence.json'), JSON.stringify(result,null,2));
const browser = await chromium.launch({headless:true});
try {
  for (const [index, path] of paths.entries()) {
    const url = new URL(path, origin).href;
    const id = String(index+1+offset).padStart(2,'0');
    const pageEvidence = { path, url, captures:[], lighthouse:[] };
    result.pages.push(pageEvidence);
    for (const viewport of dimensions) {
      const context = await browser.newContext({ viewport, locale:'fr-CH', serviceWorkers:'block', deviceScaleFactor:1 });
      await context.route('**/*', route => {
        const request=route.request();
        const u=new URL(request.url());
        if (!['GET','HEAD'].includes(request.method()) || analytics.test(u.hostname)) return route.abort('blockedbyclient');
        return route.continue();
      });
      const p=await context.newPage();
      const errors=[];
      p.on('pageerror', e => { if(errors.length<10) errors.push(String(e.message).slice(0,200)); });
      const capture={viewport};
      pageEvidence.captures.push(capture);
      try {
        const res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
        if (!res || new URL(p.url()).origin!==origin) throw new Error('Unexpected public origin/response');
        capture.status=res.status();capture.url=p.url();
        capture.responseSha256=createHash('sha256').update(await res.body()).digest('hex');
        await p.waitForLoadState('load',{timeout:12000}).catch(()=>{});
        await p.evaluate(()=>Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,3000))]));
        const info=await p.evaluate(()=>{
          const visible=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0'};
          const main=document.querySelector('main')||document.body;
          const root=document.documentElement;
          const headings=[...document.querySelectorAll(main===document.body?'h1,h2,h3':'h1,main h2,main h3')].map(e=>({level:e.tagName,text:e.innerText.trim(),visible:visible(e)}));
          const links=[...main.querySelectorAll('a[href]')].filter(visible).map(e=>({label:e.innerText.trim().slice(0,180),href:e.getAttribute('href')}));
          const fields=[...main.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(visible).map(e=>({tag:e.tagName,type:e.getAttribute('type'),label:e.labels?[...e.labels].map(l=>l.innerText).join(' '):e.getAttribute('aria-label')}));
          const mainText=main.innerText.trim();
          const images=[...document.images].slice(0,40).map(e=>({src:e.currentSrc||e.src,width:e.naturalWidth,height:e.naturalHeight,renderedWidth:e.getBoundingClientRect().width,complete:e.complete,loading:e.loading}));
          return { title:document.title, lang:root.lang, canonical:document.querySelector('link[rel=canonical]')?.href??null, description:document.querySelector('meta[name=description]')?.content??null, noindex:/noindex/i.test(document.querySelector('meta[name=robots]')?.content||''), images, headingCount:headings.length, headings:headings.slice(0,75), links:links.slice(0,80), visibleFields:fields, text:mainText.slice(0,25000), width:root.clientWidth, scrollWidth:root.scrollWidth, pageHeight:root.scrollHeight, buildId:document.querySelector('#__NEXT_DATA__') ? JSON.parse(document.querySelector('#__NEXT_DATA__').textContent).buildId:null };
        });
        capture.info=info;
        await p.screenshot({path:join(out,id+'-'+viewport.width+'-first.png')});
        // Full page capture (one per width); no scroll-trigger clicks or form actions.
        await p.screenshot({path:join(out,id+'-'+viewport.width+'-full.png'),fullPage:true,timeout:30000}).catch(e=>{capture.fullScreenshotError=String(e.message).slice(0,160)});
        await p.evaluate(axe);
        const a=await p.evaluate(async()=>await window.axe.run(document,{resultTypes:['violations']}));
        capture.axe=a.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
        capture.errors=errors;
        process.stdout.write('CAPTURE '+JSON.stringify({path,width:viewport.width,status:capture.status,title:info.title,lang:info.lang,h1:info.headings.filter(h=>h.level==='H1'),overflow:info.scrollWidth-info.width,violations:capture.axe.map(v=>[v.id,v.nodes.length]),pageErrors:errors.length})+'\n');
      } catch(e) {capture.error=String(e.message).slice(0,300);console.log('CAPTURE_ERROR '+JSON.stringify({path,width:viewport.width,error:capture.error}));}
      finally {await context.close();persist();}
    }
  }
} finally {await browser.close();}
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
for (const [index,page] of result.pages.entries()) {
  if (page.captures.some(c=>c.error||c.status!==200)) continue;
  const id=String(index+1+offset).padStart(2,'0');
  for(const mode of ['mobile','desktop']){
    // Three identical runs per mode, on the actual public URL.
    const runs=[];
    for(let i=1;i<=3;i++){
      const file=join(out,id+'-'+mode+'-'+i+'.json');
      try {
        const args=[page.url,'--quiet','--output=json','--output-path='+file,'--only-categories=performance,accessibility,seo','--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage','--max-wait-for-load=45000',...BLOCK.map(b=>'--blocked-url-patterns='+b),...(mode==='desktop'?['--preset=desktop']:[])];
        const lighthouse = () => execFileSync(resolve('node_modules/.bin/lighthouse'),args,{env:{...process.env,CHROME_PATH:chromium.executablePath()},stdio:'ignore',timeout:90000});
        try { lighthouse(); }
        catch (error) {
          // A NO_NAVSTART trace contains no valid site measurement. Retry it once
          // automatically, without selecting on score, and preserve the failed trace.
          let invalid;
          try { invalid=JSON.parse(readFileSync(file,'utf8')); } catch {}
          if (invalid?.runtimeError?.code !== 'NO_NAVSTART') throw error;
          const original=file.replace(/\.json$/,'.invalid-trace.json');
          writeFileSync(original,JSON.stringify(invalid));
          page.traceRetries??=[];
          page.traceRetries.push({mode,run:i,reason:invalid.runtimeError.code,original});
          console.log('TRACE_RETRY '+JSON.stringify({path:page.path,mode,run:i,reason:invalid.runtimeError.code}));
          persist();lighthouse();
        }
        const r=JSON.parse(readFileSync(file,'utf8'));
        if(r.runtimeError || r.categories?.performance?.score==null) throw new Error('Lighthouse runtime failure');
        runs.push({perf:r.categories.performance.score*100,a11y:r.categories.accessibility.score*100,seo:r.categories.seo.score*100,lcp:r.audits['largest-contentful-paint'].numericValue,cls:r.audits['cumulative-layout-shift'].numericValue,tbt:r.audits['total-blocking-time'].numericValue});
      } catch(e) {runs.push({error:String(e.message).slice(0,160)});}
    }
    const successful=runs.filter(r=>!r.error);
    const med=successful.length===3?Object.fromEntries(Object.keys(successful[0]).map(k=>[k,median(successful.map(r=>r[k]))])):null;
    page.lighthouse.push({mode,runs,median:med});
    console.log('LIGHTHOUSE '+JSON.stringify({path:page.path,mode,successful:successful.length,median:med}));persist();
  }
}
result.finishedAt=new Date().toISOString();persist();
const complete=result.pages.every(p=>p.captures.length===2&&p.captures.every(c=>c.status===200&&!c.error)&&p.lighthouse.length===2&&p.lighthouse.every(l=>l.median));
console.log('EVIDENCE_COMPLETE '+complete+'; '+result.pages.length+' pages. Technical metrics only, no overall grade.');
if(!complete)process.exitCode=1;
