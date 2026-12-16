// Read only, never send email, user data or authenticated credentials.
const assert = require('node:assert/strict');
const client={};new Function('window',require('fs').readFileSync('docs/config.js','utf8'))(client);
const {url,key} = client.OWL_CLOUD;
assert(/^sb_publishable_/.test(key));
assert.equal(url,'https://jogzveepjubprdmwvgiv.supabase.co');
(async()=>{
 const opts={headers:{apikey:key,'Content-Type':'application/json'},redirect:'error'};
 const auth=await fetch(url+'/auth/v1/settings',opts);
 assert.equal(auth.status,200);
 const cfg=await auth.json(); assert.equal(cfg.external.email,true);
 const poll=await fetch(url+'/rest/v1/rpc/owl_poll',{...opts,method:'POST',body:'{}'});
 console.log('Auth settings',auth.status,'Anonymous poll status',poll.status);
 assert([401,403].includes(poll.status));
})().catch(e=>{console.error(e);process.exitCode=1});