const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let me=JSON.parse(localStorage.getItem('me')||'null');
async function api(url,body){
 const r=await fetch('/api'+url,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(me?.token||'')},body:body&&JSON.stringify(body)});
 const d=await r.json();if(!r.ok){if(r.status===401&&me){localStorage.removeItem('me');me=null}alert(d.error);throw Error(d.error)}return d}
function account(){
 $('#account').innerHTML=me?`${esc(me.name)} <button id="out">Sign out</button>`:`<form id="auth"><input name="name" placeholder="Username" required><input name="password" type="password" placeholder="Password" required><button value="login">Sign in</button><button value="register">Register</button></form>`;
 if(me)$('#out').onclick=()=>{localStorage.removeItem('me');location.reload()};
 else $('#auth').onsubmit=async e=>{e.preventDefault();me=await api('/'+e.submitter.value,Object.fromEntries(new FormData(e.target)));localStorage.setItem('me',JSON.stringify(me));location.reload()}}
