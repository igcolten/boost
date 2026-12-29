// Draws the home screen icon, install file and "get this icon" page for every color in index.html.
// Run again after adding a color: node make-icons.js (needs Playwright)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),PAL=new Function('return '+src.match(/const PAL=(\{[\s\S]*?\});/)[1])(),out=path.join(__dirname,'icons');
// two shapes on a flat color: a gauge and its needle
const P=(d,r)=>{const a=(d-90)*Math.PI/180;return`${(256+r*Math.cos(a)).toFixed(1)} ${(293+r*Math.sin(a)).toFixed(1)}`};
const svg=([,sun,deep])=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${sun}"/><g fill="none" stroke="${deep}" stroke-linecap="round"><path d="M${P(-120,148)}A148 148 0 1 1 ${P(120,148)}" stroke-width="54"/><path d="M${P(0,0)}L${P(42,76)}" stroke-width="46"/></g></svg>`;
// raise this when the drawing changes, so phones fetch the new one
const V='?v=2';
const esc=s=>s.replace(/&/g,'&amp;');
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch(),p=await b.newPage();
for(const[k,c]of Object.entries(PAL)){
  for(const n of[180,192,512]){await p.setViewportSize({width:n,height:n});await p.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg(c)}`);await p.screenshot({path:`${out}/${k}-${n}.png`})}
  const I=(n,x={})=>({src:`${k}-${n}.png${V}`,sizes:`${n}x${n}`,type:'image/png',...x});
  fs.writeFileSync(`${out}/${k}.json`,JSON.stringify({name:'Boost',short_name:'Boost',description:'Know what you can spend today, and get to your goals sooner.',id:'../',start_url:`../?c=${k}`,scope:'../',display:'standalone',background_color:c[1],theme_color:c[1],icons:[I(192),I(512),I(512,{purpose:'maskable'})]}));
  fs.writeFileSync(`${out}/${k}.html`,`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Boost</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-title" content="Boost"><meta name="application-name" content="Boost"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="${c[1]}">
<link rel="apple-touch-icon" href="${k}-180.png${V}"><link rel="icon" href="${k}-192.png${V}"><link rel="manifest" href="${k}.json${V}">
<style>@font-face{font-family:Figtree;font-weight:400 700;src:url(../fonts/figtree.woff2) format('woff2')}@font-face{font-family:Gabarito;font-weight:600 700;src:url(../fonts/gabarito.woff2) format('woff2')}
body{margin:0;min-height:100vh;box-sizing:border-box;padding:calc(40px + env(safe-area-inset-top)) 24px 40px;background:${c[1]};color:${c[3]};font:500 17px/1.45 Figtree,system-ui,sans-serif;text-align:center}main{max-width:400px;margin:auto}img{width:140px;height:140px;border-radius:32px;box-shadow:0 14px 30px -12px ${c[3]}}h1{font:700 32px/1.1 Gabarito,system-ui,sans-serif;margin:26px 0 20px}ol{text-align:left;background:#fff;border-radius:24px;padding:20px 20px 20px 42px;margin:0 0 20px}li+li{margin-top:10px}a{color:inherit;display:inline-block;padding:12px}</style></head>
<body><main><img src="${k}-512.png${V}" alt="Boost icon in ${esc(c[0])}"><h1>Your ${esc(c[0])} icon</h1>
<ol><li><b>iPhone, in Safari:</b> tap Share, then Add to Home Screen.</li><li><b>Samsung, in Chrome:</b> tap the three-dot menu, then Add to Home screen.</li><li>Open Boost from the new icon. If it starts empty, tap <b>Restore a backup</b>.</li><li>Keep the old icon until your budget shows up in the new one.</li></ol><a href="../?c=${k}">Open Boost here instead</a></main>
<script>if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)location.replace('../?c=${k}')</script></body></html>
`)}
for(const n of[180,192,512])fs.copyFileSync(`${out}/sun-${n}.png`,path.join(__dirname,`icon-${n}.png`));
await b.close();console.log(Object.keys(PAL).length,'colors')})();
