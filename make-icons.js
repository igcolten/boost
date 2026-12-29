// Draws the home screen icon and writes the install file and the "add it" page. Run: node make-icons.js (needs Playwright)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const at=f=>path.join(__dirname,f),PAL=new Function('return '+fs.readFileSync(at('index.html'),'utf8').match(/const PAL=(\{[\s\S]*?\});/)[1])();
// raise this when the drawing changes, so phones fetch the new one. BASE is where the site lives.
const V='?v=3',BASE='/boost/';
// white, a dark gray dial and an orange needle
const P=(d,r)=>{const a=(d-90)*Math.PI/180;return`${(256+r*Math.cos(a)).toFixed(1)} ${(293+r*Math.sin(a)).toFixed(1)}`};
const G=(id,...c)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="70" y1="90" x2="442" y2="430">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join('')}</linearGradient>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>${G('s','#ffffff','#ffffff')}${G('k','#4d525b','#3a3e46')}${G('o','#ff8a1f','#ff5a00')}</defs><rect width="512" height="512" fill="url(#s)"/><g fill="none" stroke-linecap="round"><path d="M${P(-120,148)}A148 148 0 1 1 ${P(120,148)}" stroke="url(#k)" stroke-width="54"/><path d="M${P(0,0)}L${P(42,76)}" stroke="url(#o)" stroke-width="46"/></g></svg>`;
const I=(n,x={})=>({src:`icon-${n}.png${V}`,sizes:`${n}x${n}`,type:'image/png',...x});
(async()=>{const b=await chromium.launch(),p=await b.newPage();
for(const n of[180,192,512]){await p.setViewportSize({width:n,height:n});await p.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`);await p.screenshot({path:at(`icon-${n}.png`)})}
await b.close();
fs.writeFileSync(at('manifest.json'),JSON.stringify({name:'Boost',short_name:'Boost',description:'Know what you can spend today, and get to your goals sooner.',id:'./',start_url:'./?i=3',scope:'./',display:'standalone',background_color:'#e4e7eb',theme_color:'#e4e7eb',icons:[I(192),I(512),I(512,{purpose:'maskable'})]}));
fs.writeFileSync(at('icon.html'),`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Boost</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-title" content="Boost"><meta name="application-name" content="Boost"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#e4e7eb">
<link rel="apple-touch-icon" href="${BASE}icon-180.png${V}"><link rel="icon" href="${BASE}icon-192.png${V}">
<script>
// iPhone starts a new icon at this page's address, so the address becomes Boost itself with the budget after the #.
// Other phones use the install file instead.
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,app='${BASE}?i=3',b=/^#b=[\\w-]+$/.test(location.hash)?location.hash:'';
document.documentElement.className=(ios?'ios':'other')+(b?' has':'');
if(navigator.standalone||matchMedia('(display-mode: standalone)').matches)location.replace(app+b);
else if(ios)history.replaceState(null,'',app+b);
else{const l=document.createElement('link');l.rel='manifest';l.href='${BASE}manifest.json?v=4';document.head.append(l)}
</script>
<style>@font-face{font-family:Figtree;font-weight:400 700;src:url(${BASE}fonts/figtree.woff2) format('woff2')}@font-face{font-family:Gabarito;font-weight:600 700;src:url(${BASE}fonts/gabarito.woff2) format('woff2')}
body{margin:0;min-height:100vh;box-sizing:border-box;padding:calc(32px + env(safe-area-inset-top)) 24px 40px;background:#e4e7eb;color:#3a3e46;font:500 18px/1.4 Figtree,system-ui,sans-serif;text-align:center}main{max-width:400px;margin:auto}img{width:120px;height:120px;border-radius:28px;box-shadow:0 14px 30px -12px #3a3e46}h1{font:700 32px/1.1 Gabarito,system-ui,sans-serif;margin:22px 0 18px}
ol{list-style:none;counter-reset:n;text-align:left;margin:0 0 16px;padding:0;display:grid;gap:10px}li{counter-increment:n;display:grid;grid-template-columns:40px minmax(0,1fr);gap:14px;align-items:center;background:#fff;border-radius:22px;padding:14px 16px}li::before{content:counter(n);display:grid;place-items:center;width:40px;height:40px;border-radius:14px;background:#3a3e46;color:#fff;font:700 20px/1 Gabarito,system-ui,sans-serif}li svg{vertical-align:-5px}li small{display:block;font-size:15px}a{color:inherit;display:inline-block;padding:12px}
.ios .o,.other .i,.has .n,html:not(.has) .h{display:none}</style></head>
<body><main><img src="${BASE}icon-512.png${V}" alt="The Boost icon"><h1>Add Boost to your home screen</h1>
<ol class="i"><li><span>Tap <b>Share</b> <svg width="22" height="24" viewBox="0 0 22 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9H4v12h14V9h-3M11 15V3M7 6.5l4-4 4 4"/></svg><small>Don’t see it? Tap the three dots first.</small></span></li><li><span>Tap <b>Add to Home Screen</b>, then <b>Add</b><small>You may need to scroll down a little.</small></span></li><li><span>Open Boost from the <b>new icon</b><small class="h">Your budget comes with it. Once you see it there, delete the old icon.</small><small class="n">If it’s empty, tap Restore a backup.</small></span></li></ol>
<ol class="o"><li><span>In Chrome, tap the <b>three dots</b></span></li><li><span>Tap <b>Add to Home screen</b></span></li><li><span>Open Boost from the <b>new icon</b><small>If it’s empty, tap Restore a backup.</small></span></li></ol>
<a class="n" href="${BASE}">Open Boost here instead</a></main></body></html>
`);
// icons used to come in every color, and some home screens still open through these addresses
fs.mkdirSync(at('icons'),{recursive:true});
for(const k in PAL)fs.writeFileSync(at(`icons/${k}.html`),`<!DOCTYPE html><meta charset="utf-8"><title>Boost</title><script>location.replace(navigator.standalone||matchMedia('(display-mode: standalone)').matches?'${BASE}?c=${k}':'${BASE}icon.html')</script>\n`);
})();
