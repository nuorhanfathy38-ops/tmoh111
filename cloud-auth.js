/* Tmoh: Firebase Auth + per-user cloud profile (Firestore).
   Never store passwords. Requires cloud-config.js + Firestore rules (users/{uid} owner-only).
   Existing guest profiles are preserved; account sync is activated only after sign-in.
*/
(function(){
"use strict";
const cfg=window.TMOH_CLOUD_CONFIG||{};
const configured=typeof cfg.apiKey==="string"&&cfg.apiKey.length>15&&typeof cfg.projectId==="string"&&cfg.projectId.length>2;
const FB_VERSION="10.12.2";
let fb=null,loadingSDK=null;
async function ensureClient(){
 if(fb)return fb;
 if(!configured)throw Error("ربط Firebase لم يتم تفعيله بعد");
 if(!loadingSDK)loadingSDK=(async()=>{
  const base="https://www.gstatic.com/firebasejs/"+FB_VERSION+"/";
  const [appM,authM,fsM]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
  const app=appM.initializeApp(cfg);
  fb={app,A:authM,F:fsM,auth:authM.getAuth(app),db:fsM.getFirestore(app)};
  return fb;
 })();
 try{return await loadingSDK}catch(e){loadingSDK=null;throw Error("تعذر تحميل مكتبة تسجيل الدخول. حاول عند توفر الإنترنت.")}
}
function friendly(e){
 const c=String((e&&e.code)||"");
 const m={
  "auth/invalid-credential":"البريد أو كلمة السر غير صحيحة",
  "auth/wrong-password":"البريد أو كلمة السر غير صحيحة",
  "auth/user-not-found":"البريد أو كلمة السر غير صحيحة",
  "auth/invalid-email":"البريد الإلكتروني غير صحيح",
  "auth/email-already-in-use":"البريد ده مسجل قبل كده. جرّب تسجيل الدخول",
  "auth/weak-password":"كلمة السر ضعيفة. استخدم 8 أحرف على الأقل",
  "auth/too-many-requests":"محاولات كتير. استنى شوية وجرّب تاني",
  "auth/network-request-failed":"مفيش اتصال بالإنترنت",
  "auth/unauthorized-domain":"الدومين ده غير مضاف في إعدادات Firebase (Authorized domains)",
  "permission-denied":"مفيش صلاحية. راجع قواعد Firestore"
 };
 return Error(m[c]||(e&&e.message)||"حدث خطأ غير متوقع");
}
let user=null,syncTimer=null,saving=false,dirty=false,lastError="",isLoading=false;
const localKey=id=>"cloud-"+id;
const mapUser=u=>u?{id:u.uid,email:u.email||""}:null;
function status(){return {configured:!!configured, signedIn:!!user, email:user?.email||"",error:lastError, loading:isLoading};}
function hasCloudProfile(){return !!(user&&typeof d!=="undefined"&&d?.id===localKey(user.id));}
function doSave(){if(!fb||!hasCloudProfile())return;dirty=true;clearTimeout(syncTimer);syncTimer=setTimeout(flush,650);}
async function flush(){if(!fb||!hasCloudProfile()||!dirty||saving)return;saving=true;dirty=false;let uid=user.id,p=JSON.parse(JSON.stringify(d));try{
 const {doc,setDoc,serverTimestamp}=fb.F;
 await setDoc(doc(fb.db,"users",uid),{profileJson:JSON.stringify(p),updatedAt:serverTimestamp()});
 lastError="";
 }catch(e){lastError="تعذر رفع التعديلات. محفوظة على الجهاز وسنحاول عند عودة الاتصال.";dirty=true;}
 finally{saving=false;if(dirty&&navigator.onLine)syncTimer=setTimeout(flush,3500);}
}
async function restore(){if(!configured)return;await ensureClient();isLoading=true;try{
 const u=await new Promise(res=>{const un=fb.A.onAuthStateChanged(fb.auth,x=>{un();res(x)})});
 if(u){await connectUser(mapUser(u),true)}
 }catch(e){lastError="تعذر استرجاع جلسة الحساب. البيانات المحلية محفوظة."}finally{isLoading=false}}
async function loadProfile(uid){
 const {doc,getDoc}=fb.F;
 const snap=await getDoc(doc(fb.db,"users",uid));
 if(!snap.exists())return null;
 try{return JSON.parse(snap.data().profileJson)}catch(e){return null}
}
async function connectUser(u,restoreOnly){user=u;let key=localKey(u.id);const profile=await loadProfile(u.id);
 if(profile&&typeof profile.name==="string"){
   const p=Object.assign({},profile,{id:key});R.profiles[key]=p;R.active=key;save();enter();return;
 }
 if(R.profiles[key]){R.active=key;save();enter();doSave();return;}
 // If a guest profile exists, do not migrate it silently into the new account.
 const guestIds=Object.keys(R.profiles).filter(x=>!x.startsWith("cloud-"));
 if(!restoreOnly&&guestIds.length&&confirm("عندك ملف قديم على الجهاز. تحب تربط الملف الحالي بحسابك الجديد؟ (هنحتفظ بنسخة محلية)") ){
   const src=R.profiles[R.active]&&!String(R.active).startsWith("cloud-")?R.profiles[R.active]:R.profiles[guestIds[0]];
   const copy=JSON.parse(JSON.stringify(src));copy.id=key;R.profiles[key]=copy;R.active=key;save();enter();doSave();return;
 }
 R.active=null;save();welcome("dream");msg("الحساب جاهز. أنشئ ملفك الدراسي علشان نحفظه على السحابة.");
}
async function signup(email,password){await ensureClient();let cred;try{cred=await fb.A.createUserWithEmailAndPassword(fb.auth,email,password)}catch(e){throw friendly(e)}
 await connectUser(mapUser(cred.user),false);return "تم إنشاء الحساب وتسجيل الدخول";}
async function login(email,password){await ensureClient();let cred;try{cred=await fb.A.signInWithEmailAndPassword(fb.auth,email,password)}catch(e){throw friendly(e)}
 if(!cred.user)throw Error("تعذر تسجيل الدخول");await connectUser(mapUser(cred.user),false);return "أهلًا! بياناتك اتفتحت";}
async function reset(email){await ensureClient();try{await fb.A.sendPasswordResetEmail(fb.auth,email)}catch(e){if(String(e.code)!=="auth/user-not-found")throw friendly(e)}return "لو البريد مسجل، هيوصلك رابط لاستعادة كلمة المرور";}
async function logout(){if(!fb)return;await flush();if(dirty)throw Error("البيانات لم تُرفع بعد. اتصل بالإنترنت ثم حاول تسجيل الخروج.");const id=user?.id;await fb.A.signOut(fb.auth);user=null;dirty=false;clearTimeout(syncTimer);if(id){delete R.profiles[localKey(id)];R.active=null;save();}welcome("cloud");}
/* The weekly league still uses a Supabase-style table API. Until it is ported, getClient returns
   a stub whose queries resolve to an error, so the league page shows its normal "failed to load" message. */
function leagueStub(){
 const err=Error("دوري الأسبوع غير مفعل بعد");
 const chain=new Proxy(function(){},{get(_,k){if(k==="then")return res=>res({data:null,error:err});return ()=>chain},apply(){return chain}});
 return {from:()=>chain};
}
async function getClient(){await ensureClient();return leagueStub();}
function renderAuth(root){const enabled=!!configured;root.innerHTML=`<div class="logo mobile">🎓 Tmoh <b>طموح</b></div><h2>أهلاً بك في طموح 💜</h2><p class="muted">احفظ رحلتك الدراسية بحسابك، أو جرّب الموقع محليًا.</p><div class="auth-cloud-card"><h3>📧 حساب الطالب</h3><p class="muted">${enabled?"تسجيل أو إنشاء حساب بالبريد وكلمة السر":"التسجيل السحابي يحتاج ربط Firebase من صاحب المنصة، ولم يتم تفعيله بعد."}</p><form id="tmohCloudForm"><label>البريد الإلكتروني<input id="tmohEmail" type="email" autocomplete="email" required placeholder="example@email.com" ${enabled?"":"disabled"}></label><label>كلمة السر<input id="tmohPassword" type="password" minlength="8" autocomplete="current-password" required placeholder="8 أحرف على الأقل" ${enabled?"":"disabled"}></label><div class="btnrow"><button class="primary" type="submit" value="login" ${enabled?"":"disabled"}>دخول</button><button class="soft" type="button" id="tmohRegister" ${enabled?"":"disabled"}>حساب جديد</button></div></form><button id="tmohReset" class="link" ${enabled?"":"disabled"}>نسيت كلمة السر؟</button><p id="tmohCloudMsg" role="status" class="muted"></p></div><button class="soft wide" id="tmohGuest">متابعة بدون حساب (حفظ على الجهاز فقط)</button>`;
 root.querySelector("#tmohGuest").onclick=()=>welcome(Object.keys(R.profiles).filter(k=>!k.startsWith("cloud-")).length?"pick":"dream");
 const email=()=>root.querySelector("#tmohEmail").value.trim();const pass=()=>root.querySelector("#tmohPassword").value;
 const report=(s)=>{let m=root.querySelector("#tmohCloudMsg");if(m)m.textContent=s;};
 async function go(action){report("جاري الاتصال...");try{if(action!=="reset"&&pass().length<8)throw Error("كلمة السر لازم تكون 8 أحرف على الأقل");let result=action==="signup"?await signup(email(),pass()):action==="reset"?await reset(email()):await login(email(),pass());report(result);if(action!=="reset")msg(result)}catch(e){report("تعذر تنفيذ الطلب: "+String(e.message||e).slice(0,150));}}
 root.querySelector("#tmohCloudForm").onsubmit=e=>{e.preventDefault();go("login")};
 root.querySelector("#tmohRegister").onclick=()=>go("signup");root.querySelector("#tmohReset").onclick=()=>{if(!email())return report("اكتب بريدك الإلكتروني الأول");go("reset")};
}
window.addEventListener("online",()=>{if(dirty)flush()});document.addEventListener("visibilitychange",()=>{if(document.hidden&&dirty)flush()});
window.TMOH_CLOUD={client:null,status,localKey,renderAuth,restore,signup,login,reset,logout,doSave,flush,getClient,get user(){return user;}};
})();

/* Show the account screen first for new visitors, and restore an existing sign-in on reload. */
window.addEventListener("load",function(){
 try{
  var c=window.TMOH_CLOUD;
  if(!c||!c.status().configured)return;
  var appHidden=document.getElementById("app").classList.contains("hide");
  if(appHidden&&typeof welcome==="function")welcome("cloud");
  Promise.resolve(c.restore()).catch(function(){});
 }catch(e){}
});
