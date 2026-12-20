import { discoveryFiles } from './discovery.mjs';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, relative, join, extname } from 'node:path';
import { createHash } from 'node:crypto';
const baseUrl = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:4173';
const root=resolve('dist');
const types={'.vtt':'text/vtt','.json':'application/json','.md':'text/markdown','.mp4':'video/mp4','.csv':'text/csv','.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.svg':'image/svg+xml','.css':'text/css','.js':'javascript','.txt':'text/plain','.xml':'application/xml'};
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())files.push(...await walk(p));else files.push(p);}return files;}
const errors=[];
const assets=(await walk(root)).filter(f=>types[extname(f)]);
const generated = await discoveryFiles(resolve('.'));
for (const name of generated.keys()) {
  if (!assets.includes(join(root, name))) errors.push(name + ': missing generated document');
}
const hash=b=>createHash('sha256').update(b).digest('hex');
for(const file of assets){
  const path='/'+relative(root,file);
  const response=await fetch(baseUrl+path,{redirect:'manual'});
  if(response.status!==200) errors.push(`${path}: HTTP ${response.status}`);
  if(!(response.headers.get('content-type')||'').includes(types[extname(file)])) errors.push(`${path}: incorrect MIME type`);
  const served=Buffer.from(await response.arrayBuffer());
  const built = await readFile(file);
  const source = generated.get(relative(root, file)) ?? await readFile(resolve('.'+path));
  if(!served.length||hash(served)!==hash(built)||hash(built)!==hash(source)) errors.push(`${path}: source/build/served byte mismatch`);
}
for (const [route, markdown] of [
  ['/observa/install', '/observa/install.md'],
  ['/observa/compatibility', '/observa/compatibility.md'],
  ['/getting-started', '/observa/community.md']
]) {
  const response = await fetch(baseUrl + route, { method: 'HEAD', redirect: 'manual' });
  const link = response.headers.get('link') || '';
  if (response.status !== 200 || !link.includes(`<${markdown}>; rel="alternate"; type="text/markdown"`) || !link.includes('</llms.txt>; rel="describedby"')) {
    errors.push(`${route}: missing Markdown or catalog discovery header`);
  }
  if (route === '/getting-started' && !link.includes('</observa/community.json>; rel="alternate"; type="application/json"')) {
    errors.push(`${route}: missing JSON discovery header`);
  }
}
if(errors.length){console.error('Public-asset audit failed:\n'+errors.join('\n'));process.exit(1);}
console.log(`Public-asset audit passed: ${assets.length} assets returned 200, correct MIME types and identical source/build/served SHA-256 digests.`);
