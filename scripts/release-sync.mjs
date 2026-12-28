// Private build input only. Never load a browser override or expose a raw catalog.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
export function projection(release, file, digest){
 if(file===undefined&&digest===undefined)return new Map();
 assert.ok(file&&/^[0-9a-f]{64}$/.test(digest),'independent public approval missing');
 const bytes=readFileSync(file);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),digest);
 const input=JSON.parse(bytes);
 const rows=new Map();
 const packages=new Set();
 for(const view of Array.isArray(input)?input:[input]){
 assert.ok(!packages.has(view.package));packages.add(view.package);
 assert.equal(view.schema,'observa.availability.public/1');
 assert.equal(view.authority,false);
 const pkg=Object.values(release.npm).find(p=>p.name===view.package);
 assert.ok(pkg&&view.interfaces.length);
 for(const row of view.interfaces){
  assert.ok(Array.isArray(row.pairing)&&row.pairing.length===0,'separate pairing approval required');
  assert.ok(!rows.has(row.runtime)&&row.publishedVersion===pkg.publishedVersion,'publication drift');
  assert.deepEqual(row.offers.map(t=>t.tier),['basic','design_pass','standard']);
  for(const [i,t] of row.offers.entries()){
   assert.equal(t.entitlement,['predefined','one_design','ongoing_revisions'][i],'commercial terms drift');
   assert.equal(t.cents,[0,999,1499][i]);
   assert.equal(t.interval,['free','once','month'][i]);
   assert.ok(t.eligibleVersion===null||t.eligibleVersion===row.publishedVersion);
   assert.equal(t.selection,i&&t.eligibleVersion?'https://app.mcphersonai.com/beta/plan':null);
   assert.ok(Array.isArray(t.operations)&&new Set(t.operations).size===t.operations.length);
   assert.ok(t.operations.every(v=>typeof v==='string'&&/^[a-z][a-z0-9_.\/-]*$/.test(v)));
   if(!t.eligibleVersion)assert.equal(t.operations.length,0);
   if(i)assert.equal(t.eligibleVersion,null,'new paid scope requires matching public terms and CTA');
   assert.ok(!t.eligibleVersion||!i||t.operations.length);
  }
  assert.equal(row.setup,row.offers[0].eligibleVersion);
  if(!row.setup)assert.deepEqual([row.installation,row.install,row.update],[null,null,null]);
  rows.set(row.runtime,{...row,package:view.package});
 }
 }
 assert.ok(rows.size);
 return rows;
}
export function validate(view,baseline){
 assert.equal(view.package,baseline.package);
 assert.equal(view.product,baseline.product.toLowerCase());
 assert.equal(view.publishedVersion,baseline.publishedVersion);
 assert.deepEqual(view.offers.map(t=>t.servicing),[baseline.product==='Lite'?baseline.publishedVersion:baseline.version,
    baseline.passVersion??null,baseline.standardVersion]);
 assert.equal(view.setup,null,'setup requires a reviewed command and destination mapping');
 assert.equal(view.recovery,'https://mcphersonai.com/observa/install#rollback-and-recovery');
}

// Private preview only. A demonstration cannot authorize setup, pairing or payment.
export function previewSelection(file,digest,{runtime,operation,kind,packageName,version}){
 const bytes=readFileSync(file);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),digest);
 const sample=JSON.parse(bytes);
 assert.equal(sample.private,true);
 assert.equal(sample.authority,false);
 assert.equal(sample.package,packageName);
 assert.equal(sample.version,version);
 assert.equal(createHash('sha256').update(sample.readme).digest('hex'),sample.readmeHash,'guide digest mismatch');
 if(sample.report!==undefined){
  const report=sample.report;
  assert.equal(report.name,packageName);
  assert.equal(report.version,version);
  assert.equal(report.readme,sample.readmeHash);
  assert.deepEqual(report.interfaces,sample.selections.map(s=>s.runtime));
  assert.deepEqual(report.issues,[]);
 }
 const matches=sample.selections.filter(s=>s.runtime===runtime && s.operation===operation && s.kind===kind);
 assert.equal(matches.length,1,'missing or ambiguous preview');
 const item=matches[0];
 if(kind==='demonstration')assert.ok(item.operations.includes(operation));
 else assert.ok(kind==='readiness' && operation==='verify');
 assert.ok(Array.isArray(item.commands) && item.commands.length===3);
 for(const command of item.commands)assert.ok(typeof command==='string' && command.trim() && !/[\r\n\0]/.test(command));
 assert.ok(item.commands[0].split(/[\s)]/).includes(packageName+'@'+version));
 const lines=sample.readme.split('\n');
 const [install,setup,test]=item.commands.map(command=>lines.indexOf(command));
 assert.ok(install>=0 && install<setup && setup<test,'guide command missing or out of order');
 assert.equal(item.versionCheck!=null,item.checkpoint!==undefined,'version check and checkpoint must agree');
 if(item.versionCheck!=null){
  assert.ok(item.checkpoint?.includes(item.versionCheck) && item.checkpoint.includes(version),'missing version checkpoint');
  const at=lines.indexOf(item.versionCheck);
  assert.ok(at>install && at<setup,'version check must precede setup');
 }
 assert.ok(typeof item.expected==='string' && item.expected.trim());
 if(item.checkpoint!==undefined)assert.ok(typeof item.checkpoint==='string' && item.checkpoint.trim());
 return {commands:item.commands,expected:item.expected,checkpoint:item.checkpoint};
}
