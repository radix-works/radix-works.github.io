import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs'; import path from 'path';
const [,, srcDir, outDir, longest='6000'] = process.argv;
fs.mkdirSync(outDir,{recursive:true});
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:100,height:100}});
for (const f of fs.readdirSync(srcDir).filter(f=>f.endsWith('.svg')).sort()) {
  const s = fs.readFileSync(path.join(srcDir,f),'utf8'); const vb = s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const k=(+longest)/Math.max(vb[2],vb[3]); const W=Math.round(vb[2]*k), H=Math.round(vb[3]*k);
  await p.setViewportSize({width:W,height:H});
  await p.setContent(`<html><head><style>html,body{margin:0;background:transparent}svg{display:block;width:${W}px;height:${H}px}</style></head><body>${s}</body></html>`);
  await p.screenshot({path:path.join(outDir,f.replace('.svg','.png')), omitBackground:true});
}
await b.close();
