const $=id=>document.getElementById(id);
let widgetId=null;
function notice(t){$('toast').textContent=t;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),6500)}
async function api(route,body){
  const r=await fetch('/api/'+route,{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  const j=await r.json();if(!r.ok)throw new Error(j.error||'Request failed.');return j;
}
async function start(){
  try {
    const conf=await api('config');
    if(!window.turnstile)throw new Error('Security check could not load. Refresh this page.');
    widgetId=window.turnstile.render('#turnstile-box',{sitekey:conf.turnstileSiteKey,theme:'light'});
  }catch(e){notice(e.message);$('generateBtn').disabled=true;}
}
$('buildForm').addEventListener('submit',async e=>{
  e.preventDefault();const btn=$('generateBtn');
  const token=window.turnstile?.getResponse(widgetId);
  if(!token)return notice('Complete the security check before generating your prospectus.');
  btn.disabled=true;btn.textContent='Building your Word prospectus…';$('result').classList.add('hidden');
  try{
    const f=new FormData(e.target);const body=Object.fromEntries(f.entries());
    body.turnstileToken=token;
    const response=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(!response.ok){let message='Unable to generate the prospectus.';try{message=(await response.json()).error||message}catch{}throw new Error(message)}
    const blob=await response.blob();
    const name='Cash-Out-Growth-Prospectus-'+String(body.company||'Business').replace(/[^a-z0-9-_ ]/gi,'').trim().replace(/\s+/g,'-').slice(0,45)+'.docx';
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    $('result').classList.remove('hidden');$('result').textContent='Your growth prospectus has downloaded. Open it in Word and review all assumptions before sharing.';
  }catch(err){notice(err.message)}finally{
    btn.disabled=false;btn.innerHTML='Build my growth prospectus <span>→</span>';
    if(widgetId!==null)window.turnstile?.reset(widgetId);
  }
});
window.addEventListener('load',start);

const modelHints={'Appointments / consultations':'Qualified consultations','E-commerce / online store':'Store sessions','Retail / in-person':'Store visits','B2B / pipeline sales':'Qualified opportunities','Services / local business':'Qualified inquiries','Subscriptions / SaaS':'Qualified trials','Webinar / virtual event':'Registrants','Inbound phone leads':'Inbound inquiries','Outbound prospecting':'Prospects contacted','Other':'Qualified opportunities'};
const picker=$('businessModel');function update(){const label=modelHints[picker.value];$('volumeLabel').textContent='Monthly '+label.toLowerCase();$('modelNote').textContent='Use '+label.toLowerCase()+' and the conversion rate to a paying customer. For recurring models use realized first-year revenue per new customer, adjusted for churn.';}picker.addEventListener('change',update);update();
