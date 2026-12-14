import {mkdir,writeFile,unlink} from 'node:fs/promises';
export default async function(){
  await mkdir(new URL('../generated/',import.meta.url),{recursive:true});
  const lock=new URL('../generated/test-job.json',import.meta.url);
  await writeFile(lock,JSON.stringify({pid:process.pid,producer:'Playwright test runner'}));
  return async()=>{await unlink(lock).catch(()=>{})};
}
