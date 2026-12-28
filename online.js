// Google sign-in, nicknames and the shared leaderboard (Firebase).
// The config is a public identifier; access is enforced by firestore.rules.
const config={
  apiKey:"AIzaSyCUiBieVrRLjvnpP_oOmGfl2R__mh1OtXo",
  authDomain:"aryetower.firebaseapp.com",
  projectId:"aryetower",
  storageBucket:"aryetower.firebasestorage.app",
  messagingSenderId:"15115031342",
  appId:"1:15115031342:web:ff85c148bc7c3e7c2f60bf"
};
const SDK='https://www.gstatic.com/firebasejs/13.5.1/',TOP=20;
const $=i=>document.getElementById(i),show=(i,on)=>$(i).hidden=!on;
let A,F,auth,db,user=null,me=null,unsub=null,pending=null; // me = this player's leaderboard row

$('guest').onclick=()=>{allowed=true;play()};
$('login').onclick=$('save').onclick=login;
$('logout').onclick=()=>A.signOut(auth);
$('rename').onclick=()=>askNick();
$('top').onclick=$('top2').onclick=openBoard;
$('closeb').onclick=closeBoard;
$('nick').onsubmit=saveNick;
addEventListener('gameover',e=>gameOver(e.detail));

function menu(){show('login',!user);show('play',!!user);show('guest',!user);show('who',!!user&&!!me);if(me)$('whoname').textContent=me.name}
menu();

try{
  const [app,a,f]=await Promise.all(['app','auth','firestore'].map(n=>import(SDK+`firebase-${n}.js`)));
  A=a;F=f;const x=app.initializeApp(config);auth=A.getAuth(x);auth.languageCode='he';db=F.getFirestore(x);
  A.onAuthStateChanged(auth,signedIn);
}catch(e){console.error(e);$('msg').textContent='אין חיבור לשרת כרגע. אפשר לשחק בלי להתחבר.'}

async function login(){
  const out=t=>{$('msg').textContent=t;$('rank').textContent=t};
  if(!auth)return out('עדיין מתחבר לשרת, נסו שוב בעוד רגע.');
  out('');
  try{await A.signInWithPopup(auth,new A.GoogleAuthProvider())}
  catch(e){console.error(e);
    if(e.code==='auth/popup-closed-by-user'||e.code==='auth/cancelled-popup-request')return;
    out(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'?'הדפדפן חסם את חלון הכניסה. פתחו את המשחק ב-Chrome או Safari.':
      e.code==='auth/unauthorized-domain'?'הכתובת הזאת עוד לא אושרה ב-Firebase.':'הכניסה לא הצליחה, נסו שוב.')}
}
async function signedIn(u){
  user=u;me=null;if(!u){allowed=false;menu();return}
  allowed=true;show('save',false);menu();
  try{const d=await F.getDoc(F.doc(db,'scores',u.uid));if(user!==u)return;
    if(d.exists()){me=d.data();useBest();menu();await flush()}else askNick()
  }catch(e){console.error(e);$('msg').textContent='לא הצלחתי לטעון את השיא שלך.'}
}
function useBest(){best={score:me.score,floor:me.floor};bestLine()}

function askNick(){$('nickin').value=me?me.name:'';$('nmsg').textContent='';show('nick',true);$('nickin').focus()}
async function saveNick(e){
  e.preventDefault();const name=$('nickin').value.trim().replace(/\s+/g,' ');
  if([...name].length<2||name.length>16)return $('nmsg').textContent='צריך בין 2 ל-16 תווים.';
  $('nmsg').textContent='שומר…';
  try{await write({name,score:me?me.score:0,floor:me?me.floor:0});show('nick',false);$('nickin').blur();useBest();menu();await flush()}
  catch(x){console.error(x);$('nmsg').textContent='השמירה נכשלה, נסו שוב.'}
}
async function write(row){await F.setDoc(F.doc(db,'scores',user.uid),{...row,at:F.serverTimestamp()});me=row}

async function gameOver(r){
  $('rank').textContent='';
  if(!user){pending=!pending||r.score>pending.score?r:pending;show('save',!!auth);return}
  pending=!pending||r.score>pending.score?r:pending;await flush()
}
async function flush(){ // saves the best unsaved run, if it beats the stored one
  if(!user||!me||!pending)return;const r=pending;
  try{if(r.score>me.score){$('rank').textContent='שומר…';await write({name:me.name,score:r.score,floor:r.floor});useBest()}
    if(pending===r)pending=null;$('rank').textContent=me.score?`המקום שלך בטבלה: ${await place()}`:''}
  catch(e){console.error(e);$('rank').textContent='התוצאה לא נשמרה. ננסה שוב בסיבוב הבא.'}
}
const col=()=>F.collection(db,'scores');
async function place(){return (await F.getCountFromServer(F.query(col(),F.where('score','>',me.score)))).data().count+1}

function openBoard(){
  show('board',true);$('mine').textContent='';const ul=$('rows');ul.textContent='';
  const say=t=>{ul.textContent='';const li=document.createElement('p');li.textContent=t;ul.append(li)};
  if(!db)return say('אין חיבור לשרת כרגע.');
  say('טוען…');
  unsub=F.onSnapshot(F.query(col(),F.where('score','>',0),F.orderBy('score','desc'),F.limit(TOP)),q=>{
    if(q.empty)return say('עוד אין שיאים. המקום הראשון מחכה לך!');
    ul.replaceChildren(...q.docs.map((d,i)=>{const v=d.data(),li=document.createElement('li'),b=document.createElement('b'),n=document.createElement('span'),s=document.createElement('span'),f=document.createElement('small');
      b.textContent=i+1;n.className='n';n.dir='auto';n.textContent=v.name;s.textContent=v.score+' ';f.textContent=`קומה ${v.floor}`;s.append(f);if(user&&d.id===user.uid)li.className='me';li.append(b,n,s);return li}));
  },e=>{console.error(e);say('לא הצלחתי לטעון את הטבלה.')});
  if(me&&me.score)place().then(p=>$('mine').textContent=`המקום שלך: ${p}`).catch(()=>{});
}
function closeBoard(){if(unsub)unsub();unsub=null;show('board',false)}
