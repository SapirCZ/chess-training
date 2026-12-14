// Task-owned, reproducible output only. Defaults to a non-mutating preview.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
const apply=process.argv.includes('--apply');
const allowlist=['generated/site','generated/site-previous','generated/test-results/artifacts'];
const stop=message=>{throw new Error('Cleanup refused: '+message)};
for(const p of ['assets/lab.js','assets/rabbit.js','assets/original-artwork.json','package-lock.json','scripts/build.mjs','sw.js'])if(!fs.existsSync(path.join(root,p)))stop('retained input missing: '+p);
const lock=path.join(root,'generated/test-job.json');
if(fs.existsSync(lock)){const {pid}=JSON.parse(fs.readFileSync(lock));try{process.kill(pid,0);stop('test job is active')}catch(e){if(e.code!=='ESRCH')throw e}}
const report=JSON.parse(fs.readFileSync(path.join(root,process.env.PLAYWRIGHT_REPORT_PATH||'generated/test-results/results.json')));
if(!report.stats||report.errors?.length||report.stats.unexpected||report.stats.interrupted||!report.stats.expected)stop('successful validation report required; failure evidence is protected');
const stamp=JSON.parse(fs.readFileSync(path.join(root,'generated/build-stamp.json')));
const hash=createHash('sha256');for(const p of stamp.files.filter(p=>p!=='sw.js'))hash.update(p).update(fs.readFileSync(path.join(root,p)));
if(hash.digest('hex').slice(0,16)!==stamp.version)stop('public sources changed since build');
function checkTree(p){const stat=fs.lstatSync(p);if(stat.isSymbolicLink())stop('symlink in cleanup tree');if(stat.isDirectory())for(const f of fs.readdirSync(p))checkTree(path.join(p,f))}
for(const relative of allowlist){const target=path.join(root,relative);if(!fs.existsSync(target))continue;checkTree(target);
  try{const opened=execFileSync('lsof',['-t','+D',target],{stdio:['ignore','pipe','ignore'],encoding:'utf8'}).trim();if(opened)stop('open files under '+relative)}catch(e){if(e.status!==1)throw e}
}
const space=()=>{const s=fs.statfsSync(root);return s.bavail*s.bsize};const before=space();
for(const relative of allowlist){const target=path.join(root,relative);if(!fs.existsSync(target))continue;console.log((apply?'REMOVE ':'WOULD REMOVE ')+relative);if(apply)fs.rmSync(target,{recursive:true})}
console.log(JSON.stringify({mode:apply?'applied':'dry-run',freeBytesBefore:before,freeBytesAfter:space(),retained:'sources, lockfile, test summary, build stamp, dependencies, all Git history'}));
