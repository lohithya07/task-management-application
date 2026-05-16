
document.addEventListener("DOMContentLoaded", () => {
  // all your existing JS code goes here

/* ── storage ── */
const LS={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),del:k=>localStorage.removeItem(k)};
const hash=s=>{let h=0;for(let i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i);h|=0}return h.toString(16)};
const getUsers=()=>LS.get('tf_users')||{};
const saveUsers=u=>LS.set('tf_users',u);
const tkey=uid=>`tf_tasks_${uid}`;
const getTasks=uid=>LS.get(tkey(uid))||[];
const saveTasks=(uid,t)=>LS.set(tkey(uid),t);
 
let user=null, tasks=[], filter='all', editId=null, selAvatar='🦊', profAvatar='🦊';
 
/* ── auth forms ── */
function showLogin(){clrAlert();['loginForm','signupForm','forgotForm'].forEach((id,i)=>document.getElementById(id).style.display=i===0?'':'none')}
function showSignup(){clrAlert();['loginForm','signupForm','forgotForm'].forEach((id,i)=>document.getElementById(id).style.display=i===1?'':'none')}
function showForgot(){clrAlert();['loginForm','signupForm','forgotForm'].forEach((id,i)=>document.getElementById(id).style.display=i===2?'':'none')}
function clrAlert(){const a=document.getElementById('authAlert');a.className='auth-alert';a.textContent=''}
function showAlert(msg,type='err'){const a=document.getElementById('authAlert');a.className='auth-alert '+type;a.textContent=msg}
function clrErrs(){document.querySelectorAll('.field-err').forEach(e=>{e.textContent='';e.className='field-err'});document.querySelectorAll('.field-input').forEach(e=>e.classList.remove('err'))}
function fErr(id,msg){const el=document.getElementById(id);if(el){el.textContent=msg;el.classList.add('show')}}
function selAv(el,rowId){document.querySelectorAll(`#${rowId} .av-opt`).forEach(a=>a.classList.remove('sel'));el.classList.add('sel');if(rowId==='avRow')selAvatar=el.dataset.av;else profAvatar=el.dataset.av;if(rowId==='pAvRow')document.getElementById('pAv').textContent=profAvatar}
function togglePw(id){const i=document.getElementById(id);i.type=i.type==='password'?'text':'password'}
function checkStr(pw){
  const bar=document.getElementById('strBar'),fill=document.getElementById('strFill'),lbl=document.getElementById('strLbl');
  bar.style.display='block';let s=0;
  if(pw.length>=6)s++;if(pw.length>=10)s++;if(/[A-Z]/.test(pw))s++;if(/[0-9]/.test(pw))s++;if(/[^A-Za-z0-9]/.test(pw))s++;
  const lv=[{w:'0%',c:'var(--danger)',l:''},{w:'20%',c:'var(--danger)',l:'Very weak'},{w:'40%',c:'#F59E0B',l:'Weak'},{w:'60%',c:'#F59E0B',l:'Fair'},{w:'80%',c:'#10B981',l:'Strong'},{w:'100%',c:'#10B981',l:'Very strong'}];
  fill.style.width=lv[s].w;fill.style.background=lv[s].c;lbl.textContent=lv[s].l;
}
 
function doLogin(){
  clrErrs();clrAlert();
  const email=(document.getElementById('lEmail').value||'').trim().toLowerCase();
  const pw=document.getElementById('lPw').value||'';
  let ok=true;
  if(!email||!email.includes('@')){fErr('lEmailErr','Please enter a valid email.');ok=false}
  if(!pw){fErr('lPwErr','Password is required.');ok=false}
  if(!ok)return;
  const btn=document.getElementById('loginBtn');btn.textContent='Signing in…';btn.disabled=true;
  setTimeout(()=>{
    const users=getUsers();
    const u=Object.values(users).find(u=>u.email===email);
    if(!u||u.pwHash!==hash(pw)){showAlert('Invalid email or password.');btn.textContent='Sign In';btn.disabled=false;return}
    if(document.getElementById('remember').checked)LS.set('tf_session',u.id);
    loginUser(u);btn.textContent='Sign In';btn.disabled=false;
  },700);
}
 
function doSignup(){
  clrErrs();clrAlert();
  const name=(document.getElementById('sName').value||'').trim();
  const email=(document.getElementById('sEmail').value||'').trim().toLowerCase();
  const pw=document.getElementById('sPw').value||'';
  const pw2=document.getElementById('sPw2').value||'';
  let ok=true;
  if(!name||name.length<2){fErr('sNameErr','Name must be at least 2 characters.');ok=false}
  if(!email||!email.includes('@')){fErr('sEmailErr','Please enter a valid email.');ok=false}
  if(pw.length<6){fErr('sPwErr','Password must be at least 6 characters.');ok=false}
  if(pw!==pw2){fErr('sPw2Err','Passwords do not match.');ok=false}
  if(!ok)return;
  const btn=document.getElementById('signupBtn');btn.textContent='Creating…';btn.disabled=true;
  setTimeout(()=>{
    const users=getUsers();
    if(Object.values(users).find(u=>u.email===email)){showAlert('Account with this email already exists.');btn.textContent='Create Account';btn.disabled=false;return}
    const id='u_'+Date.now();
    const u={id,name,email,avatar:selAvatar,pwHash:hash(pw),joined:new Date().toLocaleDateString()};
    users[id]=u;saveUsers(users);LS.set('tf_session',id);
    loginUser(u);btn.textContent='Create Account';btn.disabled=false;
  },800);
}
 
function doForgot(){
  clrErrs();clrAlert();
  const email=(document.getElementById('fEmail').value||'').trim().toLowerCase();
  if(!email||!email.includes('@')){fErr('fEmailErr','Please enter a valid email.');return}
  setTimeout(()=>{
    const users=getUsers();const u=Object.values(users).find(u=>u.email===email);
    if(u){u.pwHash=hash('Reset123!');users[u.id]=u;saveUsers(users)}
    showAlert('If that email exists, a reset link has been sent.\n(Demo: new password is Reset123!)','ok');
  },600);
}
 
function loginUser(u){
  user=u;tasks=getTasks(u.id);
  document.getElementById('authScreen').classList.remove('active');
  document.getElementById('appScreen').classList.add('active');
  updateHeader();renderHero();renderTasks();updateStats();
  toast(`Welcome, ${u.name.split(' ')[0]}! ✦`);
}
 
function doLogout(){
  closeDD();LS.del('tf_session');user=null;tasks=[];
  document.getElementById('appScreen').classList.remove('active');
  document.getElementById('authScreen').classList.add('active');
  document.getElementById('lEmail').value='';document.getElementById('lPw').value='';
  clrAlert();showLogin();toast('Signed out. See you soon!');
}
 
/* ── header / dropdown ── */
function updateHeader(){
  if(!user)return;
  document.getElementById('uBtn').textContent=user.avatar||user.name[0].toUpperCase();
  document.getElementById('ddName').textContent=user.name;
  document.getElementById('ddEmail').textContent=user.email;
}
function renderHero(){
  if(!user)return;
  const first=user.name.split(' ')[0];
  const h=new Date().getHours();
  const g=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  document.getElementById('heroGreet').innerHTML=`${g}, <span>${first}</span> 👋`;
  const active=tasks.filter(t=>!t.done).length;
  document.getElementById('heroSub').textContent=active===0?"You're all caught up! Add something new.":`You have ${active} active task${active>1?'s':''} to tackle.`;
}
function toggleDD(){document.getElementById('uDrop').classList.toggle('open')}
function closeDD(){document.getElementById('uDrop').classList.remove('open')}
document.addEventListener('click',e=>{if(!e.target.closest('.u-wrap'))closeDD()});
 
/* ── profile modal ── */
function openProfile(){
  closeDD();if(!user)return;
  document.getElementById('pAv').textContent=user.avatar||'🦊';
  document.getElementById('pNameInp').value=user.name;
  document.getElementById('pEmailInp').value=user.email;
  profAvatar=user.avatar||'🦊';
  document.querySelectorAll('#pAvRow .av-opt').forEach(a=>a.classList.toggle('sel',a.dataset.av===profAvatar));
  const t=tasks.length,d=tasks.filter(t=>t.done).length;
  document.getElementById('psT').textContent=t;
  document.getElementById('psD').textContent=d;
  document.getElementById('psP').textContent=t>0?Math.round(d/t*100)+'%':'0%';
  document.getElementById('pOldPw').value='';document.getElementById('pNewPw').value='';
  document.getElementById('profileOverlay').classList.add('open');
}
function closeProf(){document.getElementById('profileOverlay').classList.remove('open')}
function closeProfBg(e){if(e.target===document.getElementById('profileOverlay'))closeProf()}
function saveProf(){
  if(!user)return;
  const name=(document.getElementById('pNameInp').value||'').trim();
  if(!name||name.length<2){toast('Name must be at least 2 characters');return}
  user.name=name;user.avatar=profAvatar;
  const users=getUsers();users[user.id]=user;saveUsers(users);
  updateHeader();renderHero();toast('✦ Profile updated!');closeProf();
}
function changePw(){
  if(!user)return;
  const oldPw=document.getElementById('pOldPw').value||'';
  const newPw=document.getElementById('pNewPw').value||'';
  if(hash(oldPw)!==user.pwHash){toast('Current password is incorrect');return}
  if(newPw.length<6){toast('New password must be at least 6 characters');return}
  user.pwHash=hash(newPw);const users=getUsers();users[user.id]=user;saveUsers(users);
  document.getElementById('pOldPw').value='';document.getElementById('pNewPw').value='';
  toast('🔒 Password updated!');
}
function delAccount(){
  if(!user)return;
  if(!confirm(`Delete "${user.name}"'s account and ALL tasks? This cannot be undone.`))return;
  const users=getUsers();delete users[user.id];saveUsers(users);LS.del(tkey(user.id));LS.del('tf_session');
  closeProf();doLogout();toast('Account deleted.');
}
 
/* ── tasks ── */
const getTime=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const save=()=>{if(user)saveTasks(user.id,tasks)};
 
function addTask(){
  const inp=document.getElementById('taskInput');
  const text=(inp.value||'').trim();
  if(!text){inp.focus();inp.style.borderColor='var(--danger)';inp.style.boxShadow='0 0 0 3px rgba(239,68,68,.15)';setTimeout(()=>{inp.style.borderColor='';inp.style.boxShadow=''},800);return}
  tasks.unshift({id:Date.now(),text,done:false,time:getTime()});
  save();inp.value='';inp.focus();renderTasks();updateStats();renderHero();toast('✦ Task added!');
}
function toggleTask(id){const t=tasks.find(t=>t.id===id);if(!t)return;t.done=!t.done;save();renderTasks();updateStats();renderHero();toast(t.done?'✓ Completed!':'↩ Marked active')}
function deleteTask(id){
  const el=document.querySelector(`[data-id="${id}"]`);
  if(el){el.classList.add('rm');setTimeout(()=>{tasks=tasks.filter(t=>t.id!==id);save();renderTasks();updateStats();renderHero()},280)}
  toast('🗑 Task removed');
}
function startEdit(id){editId=id;renderTasks();const i=document.getElementById('ei-'+id);if(i){i.focus();i.select()}}
function saveEdit(id){const i=document.getElementById('ei-'+id);if(!i)return;const v=(i.value||'').trim();if(!v)return;const t=tasks.find(t=>t.id===id);if(t)t.text=v;editId=null;save();renderTasks();toast('✎ Task updated!')}
function cancelEdit(){editId=null;renderTasks()}
function setFilter(f,btn){filter=f;document.querySelectorAll('.ftab').forEach(b=>b.classList.remove('act'));btn.classList.add('act');const m={all:'All Tasks',active:'Active Tasks',completed:'Completed Tasks'};document.getElementById('secTitle').textContent=m[f];renderTasks()}
function clearDone(){const c=tasks.filter(t=>t.done).length;if(!c){toast('No completed tasks to clear');return}tasks=tasks.filter(t=>!t.done);save();renderTasks();updateStats();renderHero();toast(`🗑 Cleared ${c} task${c>1?'s':''}`)}
 
function ftasks(){if(filter==='active')return tasks.filter(t=>!t.done);if(filter==='completed')return tasks.filter(t=>t.done);return tasks}
 
function renderTasks(){
  const list=document.getElementById('taskList'),empty=document.getElementById('emptyState'),ft=ftasks();
  if(!ft.length){list.innerHTML='';empty.style.display='block';
    const m={all:['No tasks yet','Add your first task above!'],active:['All done! 🎉','You completed everything.'],completed:['Nothing done yet','Time to check tasks off!']};
    document.getElementById('emptyT').textContent=m[filter][0];document.getElementById('emptyS').textContent=m[filter][1];
  }else{
    empty.style.display='none';
    list.innerHTML=ft.map(t=>{
      if(editId===t.id)return`<div class="ti" data-id="${t.id}"><div class="chk ${t.done?'on':''}" onclick="toggleTask(${t.id})">${cSVG()}</div><div class="tb"><input class="edit-inp" id="ei-${t.id}" value="${esc(t.text)}" onkeydown="eKey(event,${t.id})" maxlength="120"/></div><div class="ea"><button class="sb" onclick="saveEdit(${t.id})">Save</button><button class="cb" onclick="cancelEdit()">Cancel</button></div></div>`;
      return`<div class="ti ${t.done?'done':''}" data-id="${t.id}"><div class="chk ${t.done?'on':''}" onclick="toggleTask(${t.id})">${cSVG()}</div><div class="tb"><div class="tt">${esc(t.text)}</div><div class="tmeta"><span class="tstatus ${t.done?'c':'p'}">${t.done?dot('#10B981')+'Done':dot('var(--accent)')+'Pending'}</span><span class="ttime">Added ${t.time}</span></div></div><div class="tact"><button class="ab e" onclick="startEdit(${t.id})" title="Edit">${eSVG()}</button><button class="ab x" onclick="deleteTask(${t.id})" title="Delete">${dSVG()}</button></div></div>`;
    }).join('');
  }
}
function updateStats(){
  const total=tasks.length,done=tasks.filter(t=>t.done).length,active=total-done;
  document.getElementById('stT').textContent=total;document.getElementById('stA').textContent=active;document.getElementById('stD').textContent=done;
  document.getElementById('hCount').textContent=`${total} task${total!==1?'s':''}`;
  const pct=total>0?Math.round(done/total*100):0;
  document.getElementById('progPct').textContent=pct+'%';document.getElementById('progFill').style.width=pct+'%';
  document.getElementById('progWrap').classList.toggle('vis',total>0);
}
function eKey(e,id){if(e.key==='Enter')saveEdit(id);if(e.key==='Escape')cancelEdit()}
const cSVG=()=>`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
const eSVG=()=>`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
const dSVG=()=>`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
const dot=c=>`<svg width="6" height="6" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="${c}"/></svg>`;
const esc=s=>(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 
/* ── toast ── */
let toastT;
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2200)}
 
/* ── theme ── */
const thIco={sun:`<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`,moon:`<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`};
function toggleTheme(){
  const isDark=document.documentElement.getAttribute('data-theme')==='dark';
  const next=isDark?'light':'dark';
  document.documentElement.setAttribute('data-theme',next);LS.set('tf_theme',next);
  const ic=next==='dark'?thIco.moon:thIco.sun;
  ['themeIco','authThemeIco'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerHTML=ic});
}
 
/* ── keyboard ── */
document.getElementById('taskInput').addEventListener('keydown',e=>{if(e.key==='Enter')addTask()});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  if(document.getElementById('loginForm').style.display!=='none'&&document.getElementById('appScreen').classList.contains('active')===false)doLogin();
  else if(document.getElementById('signupForm').style.display!=='none'&&document.getElementById('appScreen').classList.contains('active')===false)doSignup();
});
 
/* ── init ── */
(function(){
  const t=LS.get('tf_theme');
  if(t){document.documentElement.setAttribute('data-theme',t);const ic=t==='dark'?thIco.moon:thIco.sun;['themeIco','authThemeIco'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerHTML=ic})}
  // Seed demo account
  const users=getUsers();
  if(!Object.values(users).find(u=>u.email==='demo@taskflow.app')){
    const u={id:'demo',name:'Demo User',email:'demo@taskflow.app',avatar:'🦊',pwHash:hash('demo123'),joined:'Today'};
    users.demo=u;saveUsers(users);
    saveTasks('demo',[{id:1,text:'Design the TaskFlow wireframes',done:true,time:'09:00 AM'},{id:2,text:'Build the frontend prototype',done:false,time:'10:30 AM'},{id:3,text:'Write project documentation',done:false,time:'11:15 AM'}]);
  }
  // Auto-login from session
  const sid=LS.get('tf_session');
  if(sid){const u=getUsers()[sid];if(u){loginUser(u);return}}
})();
window.showLogin = showLogin;
window.showSignup = showSignup;
window.showForgot = showForgot;
window.doLogin = doLogin;
window.doSignup = doSignup;
window.doForgot = doForgot;
window.toggleTheme = toggleTheme;
window.toggleDD = toggleDD;
window.openProfile = openProfile;
window.doLogout = doLogout;
window.saveProf = saveProf;
window.changePw = changePw;
window.delAccount = delAccount;
window.addTask = addTask;
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.startEdit = startEdit;
window.saveEdit = saveEdit;
window.cancelEdit = cancelEdit;
window.eKey = eKey;
});