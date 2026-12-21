// Pass a saved, verified legacy summary as the first argument. Never add snapshots together.
import {readFileSync} from 'node:fs';
const {ok,data}=JSON.parse(readFileSync(process.argv[2],'utf8'));
if(!ok || !data || ![data.pv,data.uv].every(Number.isSafeInteger) ||
   data.uv<0 || data.pv<data.uv) throw Error('Invalid summary');
const updated=new Date(data.updated_at).toISOString();
console.log(`INSERT INTO legacy(id,pv,uv,updated_at) VALUES(1,${data.pv},${data.uv},'${updated}')
ON CONFLICT(id) DO UPDATE SET pv=excluded.pv,uv=excluded.uv,updated_at=excluded.updated_at
WHERE excluded.pv>=legacy.pv AND excluded.uv>=legacy.uv AND excluded.updated_at>=legacy.updated_at;`);
