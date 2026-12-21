import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const base='http://127.0.0.1:8799/api/analytics/';
const origin='https://freshman-sustc.github.io';
async function read(){let r=await fetch(base+'summary',{headers:{origin}});assert.equal(r.status,200);return (await r.json()).data}
async function send(visitor_id,legacy=false,site=origin){let r=await fetch(base+'collect',{method:'POST',headers:{origin:site},body:JSON.stringify({visitor_id,legacy,event:'pageview'})});return r.status}
let init=await read(),a=randomUUID(),b=randomUUID();console.log(init);
assert.equal(await send(a),200);assert.equal(await send(a),200);
assert.equal(await send(b,true),200);
await Promise.all(Array.from({length:7},async()=>assert.equal(await send(a),200)));
assert.equal(await send('bad'),400);assert.equal(await send(b,false,'https://example.org'),403);
let last=await read();console.log(last);assert.equal(last.pv,init.pv+10);assert.equal(last.uv,init.uv+1);
console.log('passed')
