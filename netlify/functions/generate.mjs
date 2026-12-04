import {createHash} from 'node:crypto';
import {getStore} from '@netlify/blobs';
import {json,verifyTurnstile,clientIp} from './_shared.mjs';
import {validate,aiAdvice,createDocument} from './_builder.mjs';

const MAX_IP_DAILY = Math.max(1,Math.min(30,Number(process.env.DAILY_PER_IP_LIMIT)||3));
const MAX_GLOBAL_DAILY = Math.max(1,Math.min(10000,Number(process.env.DAILY_GLOBAL_LIMIT)||200));
// Best-effort daily limits; blob read/modify/write is not an atomic counter.
// These limits mitigate casual abuse, but are not a per-paying-member entitlement system.
export default async request => {
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  try {
    const raw=await request.text();
    if(Buffer.byteLength(raw)>24000)return json({error:"Request is too large."},413);
    const body=JSON.parse(raw);
    if(!body||typeof body!=="object")return json({error:"Invalid request."},400);
    if(!await verifyTurnstile(body.turnstileToken,request)) return json({error:'Please complete the security check and try again.'},403);
    const input=validate(body);
    const store=getStore('growth-generation-limits');
    const today=new Date().toISOString().slice(0,10);
    const ipHash=createHash('sha256').update(clientIp(request)).digest('hex');
    const ipKey=`ip-${today}-${ipHash}`;
    const globalKey=`global-${today}`;
    const [ipCurrent,globalCurrent]=await Promise.all([store.get(ipKey,{type:'json'}),store.get(globalKey,{type:'json'})]);
    if((ipCurrent?.count||0)>=MAX_IP_DAILY || (globalCurrent?.count||0)>=MAX_GLOBAL_DAILY) return json({error:'Daily generation limit reached. Please try again tomorrow or contact support.'},429);
    const advice=await aiAdvice(input);
    const file=createDocument(input,advice);
    await Promise.all([
      store.setJSON(ipKey,{count:(ipCurrent?.count||0)+1}),
      store.setJSON(globalKey,{count:(globalCurrent?.count||0)+1})
    ]).catch(err=>console.error('Limit counter update failed after successful generation',err));
    const safeName=input.company.replace(/[^a-z0-9-_ ]/gi,'').trim().replace(/\s+/g,'-').slice(0,45)||'business';
    return new Response(new Uint8Array(file),{status:200,headers:{
      'Content-Type':'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition':`attachment; filename="Cash-Out-Growth-Prospectus-${safeName}.docx"`,
      'Cache-Control':'no-store',
      'X-Content-Type-Options':'nosniff'
    }});
  } catch (e) {
    console.error('Growth generation failed',e.name);
    return json({error:e.message?.startsWith('Enter ') ? e.message : 'Unable to generate the prospectus. Please try again or contact support.'},e.message?.startsWith('Enter ') ? 400 : 502);
  }
};
