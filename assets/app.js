(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var APP=$('#app');
/* in-place re-render guard: when the same screen is redrawn (data arrived, state changed) keep scroll and skip the entrance animations so nothing blinks */
(function(){
  var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  if(!d||!d.set)return;
  var lastK='';
  Object.defineProperty(APP,'innerHTML',{configurable:true,get:function(){return d.get.call(APP)},set:function(h){
    var k=String(h).replace(/[0-9\u0660-\u0669]/g,'').slice(0,90)+'|'+(typeof B!=='undefined'&&B?B.i:'')+'|'+(typeof L!=='undefined'&&L?L.i+':'+L.state:'');
    var same=k===lastK&&h!=='',sc=same?APP.querySelector('.screen'):null,st=sc?sc.scrollTop:0;
    if(same)APP.setAttribute('data-still','1');else APP.removeAttribute('data-still');
    lastK=k;d.set.call(APP,h);
    if(same){var n=APP.querySelector('.screen');if(n)n.scrollTop=st}
  }});
})();
var KEY='mb_v1';
var VER='2.8';
var SUBJ={mx:{n:'أونلاين',lim:15},ar:{n:'عربي',lim:15},hi:{n:'تاريخ',lim:15},en:{n:'إنجليزي',lim:15},ma:{n:'رياضة',lim:30}};
var ORDER=['ar','hi','ma','en'];
var RANKS=[{n:'برونز',c:'#d98b4a'},{n:'فضي',c:'#c4ccdb'},{n:'ذهبي',c:'#ffc83a'},{n:'بلاتيني',c:'#5ee0d0'},{n:'ماسي',c:'#7aa7ff'}];
var OPPN=['كريم','مصطفى','يوسف','عمر','سلمى','نور','هدى','أحمد','مريم','ياسين','ملك','آدم'];
var AR='٠١٢٣٤٥٦٧٨٩';
function A(n){return String(n).replace(/[0-9]/g,function(d){return AR[d]})}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var VARS='سصعتكلمقن';
function isMath(tok){
  var sym=/[0-9٠-٩+\-−×÷=<>≤≥≠|∣^()\/√π∞∈∪∩%°²³!_±·∙]/;
  var core=tok.replace(/[0-9٠-٩+\-−×÷=<>≤≥≠|∣^()\/.,،:²³√π∞∈∪∩{}\[\]؛%°!…_±·∙]/g,'');
  var hs=/[\^²³_=<>+\-−×÷√!\/]/.test(tok)||(/[()]/.test(tok)&&/[0-9٠-٩]/.test(tok));
  if(/^[قل]\(/.test(tok))return true;
  if(core.length===0)return sym.test(tok);
  if(core.length===1)return /[\u0621-\u064A]/.test(core)||sym.test(tok);
  for(var i=0;i<core.length;i++){var ch=core.charAt(i);
    if(VARS.indexOf(ch)<0&&!(hs&&/[\u0621-\u064A]/.test(ch)))return false}
  return sym.test(tok);
}
/* typeset one math run to match the printed book: Arabic-oriented RTL layout,
   ق/ل with n small lower-right and r small lower-left, ! left of its operand,
   exponents upper-left (compound exponent one block), sequence rank upper-left,
   stacked fractions, mirrored radical (tick right, bar over radicand),
   minus sign visually right of its digit (RTL order). */
function texMath(s){
  s=A(s);
  s=s.replace(/\s*=\s*C\([0-9٠-٩]+[,،] ?[0-9٠-٩]+\)/g,'');
  s=esc(s);
  s=s.replace(/-(?=[٠-٩0-9\u0621-\u064A])/g,'−');
  s=s.replace(/([=+×÷])/g,' $1 ').replace(/ +/g,' ').trim();
  s=s.replace(/([قل])\(([^(),،]+)[،,] ?([^()]+)\)/g,'<span class="cmb"><i>$2</i>$1<i>$3</i></span>');
  s=s.replace(/√\(((?:[^()]|\([^()]*\))*)\)/g,'<span class="rad">√<span class="vinc">$1</span></span>');
  s=s.replace(/√([٠-٩0-9.]+)/g,'<span class="rad">√<span class="vinc">$1</span></span>');
  s=s.replace(/\^\(((?:[^()]|\([^()]*\))*)\)/g,'<sup>$1</sup>');
  s=s.replace(/\^([٠-٩0-9\u0621-\u064A]+)/g,'<sup>$1</sup>');
  s=s.replace(/(^|[^\u0621-\u064A])ح_?([نر٠-٩0-9][٠-٩0-9نر+\-−]*)/g,'$1ح<sup>$2</sup>');
  var FR='<span class="frac"><span class="fn">$1</span><span class="fd">$2</span></span>';
  s=s.replace(/(\((?:[^()]|\([^()]*\))*\))\s*\/\s*([٠-٩0-9.]*[\u0621-\u064A][\u0621-\u064A٠-٩0-9]*!?|[٠-٩0-9.]+!?)/g,FR);
  s=s.replace(/([٠-٩0-9.]+)\s*\/\s*([٠-٩0-9.]+)/g,FR);
  s=s.replace(/([\u0621-\u064A])\s*\/\s*([٠-٩0-9.]+)/g,FR);
  s=s.replace(/([\u0621-\u064A])\s*\/\s*([\u0621-\u064A])(?![\u0621-\u064A٠-٩0-9])/g,FR);
  return s;
}
function fmtMath(s){
  s=s.replace(/\[\[(.*?)\]\]/g,'$1');
  var toks=s.split(' '),out=[],grp=[];
  var fl=toks.map(function(t){return t!==''&&isMath(t)});
  for(var k=0;k<2;k++){toks.forEach(function(t,i){
    if(!fl[i]&&t.length===1&&'أبجدر'.indexOf(t)>=0&&((i>0&&fl[i-1])||(i<toks.length-1&&fl[i+1])))fl[i]=true})}
  function flush(){if(grp.length){out.push('<span class="eq">'+texMath(grp.join(' '))+'</span>');grp=[]}}
  toks.forEach(function(t,i){
    if(fl[i]){grp.push(t)}
    else{flush();out.push(esc(t))}
  });
  flush();
  return out.join(' ');
}
function fmt(s,subj){
  if(subj==='ma')return fmtMath(s);
  s=esc(s);
  s=s.replace(/\[\[(.*?)\]\]/g,function(m,x){return '<span class="eq">'+x+'</span>'});
  return s;
}
function conv(s,subj){return (subj==='ar'||subj==='hi')?A(s):s}
/* ---------- icons ---------- */
var I={
book:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M32 16c-6-4-14-5-22-4v36c8-1 16 0 22 4 6-4 14-5 22-4V12c-8-1-16 0-22 4z"/><path d="M32 16v36"/><path d="M16 22c3 0 6 .4 10 2M16 30c3 0 6 .4 10 2M38 24c4-1.6 7-2 10-2M38 32c4-1.6 7-2 10-2"/></svg>',
temple:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 24L32 8l26 16z"/><path d="M12 28v20M24 28v20M40 28v20M52 28v20"/><path d="M6 54h52M9 48h46"/></svg>',
calc:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><rect x="13" y="6" width="38" height="52" rx="8"/><rect x="20" y="13" width="24" height="10" rx="3"/><path d="M22 34h2M32 34h2M42 34h0M22 43h2M32 43h2M42 43h0M22 51h2M32 51h2" stroke-width="6"/></svg>',
abc:'<svg viewBox="0 0 72 64"><g transform="rotate(-10 22 38)"><rect x="4" y="18" width="34" height="34" rx="9" fill="#fff"/><text x="21" y="46" text-anchor="middle" font-family="T,sans-serif" font-weight="800" font-size="28" fill="#2f6bff">A</text></g><g transform="rotate(12 52 30)"><rect x="36" y="8" width="30" height="30" rx="9" fill="rgba(255,255,255,.28)" stroke="#fff" stroke-width="3"/><text x="51" y="32" text-anchor="middle" font-family="T,sans-serif" font-weight="800" font-size="24" fill="#fff">B</text></g></svg>',
home:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15L16 5l12 10"/><path d="M7 13v14h18V13"/><path d="M13 27v-7h6v7"/></svg>',
swords:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l14 14M26 6L12 20"/><path d="M5 25l4-4M27 25l-4-4M8 27l-3-3M24 27l3-3"/></svg>',
trophy:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5h12v8a6 6 0 01-12 0z"/><path d="M10 8H5c0 5 2 7 5 7M22 8h5c0 5-2 7-5 7"/><path d="M16 19v5M11 27h10"/></svg>',
user:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="11" r="5"/><path d="M6 27c1-6 5-9 10-9s9 3 10 9"/></svg>',
flame:'<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 3-6 1 2 2 2 2 1 0-3-1-4 1-7z" fill="#ff8a00"/></svg>',
star:'<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" fill="#ffc83a"/></svg>',
trophyBig:'<svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 8h24v18a12 12 0 01-24 0z"/><path d="M20 14H8c0 10 4 15 12 15M44 14h12c0 10-4 15-12 15"/><path d="M32 38v10M22 56h20M26 48h12"/></svg>',
q:'<svg viewBox="0 0 40 40" width="38" height="38"><text x="20" y="31" text-anchor="middle" font-family="T,sans-serif" font-weight="800" font-size="34" fill="currentColor">؟</text></svg>'
};
/* ---------- state ---------- */
function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function freshState(){return {name:'',rp:{ar:0,hi:0,en:0,ma:0},battles:0,wins:0,winStreak:0,bestStreak:0,days:0,lastDay:'',seen:{ar:[],hi:[],en:[],ma:[]},hist:[],daily:{d:'',w:0,claimed:false}}}
function loadKey(k){
  var s=null;try{s=JSON.parse(localStorage.getItem(k))}catch(e){}
  if(!s)s=freshState();
  return s;
}
/* accounts: session under mb_session, account state under mb_state (synced),
   guest state under mb_guest (never leaves the device); legacy pre-login mb_v1
   migrates once into its owner's first account, only when the server has none */
var SES=null;try{SES=JSON.parse(localStorage.getItem('mb_session')||'null')}catch(e){}
var GUEST=!SES&&localStorage.getItem('mb_guest_on')==='1';
var S=SES?loadKey('mb_state'):loadKey('mb_guest');
var pushT=null;
function saveLocal(){try{localStorage.setItem(SES?'mb_state':'mb_guest',JSON.stringify(S))}catch(e){}}
function save(){saveLocal();if(SES){clearTimeout(pushT);pushT=setTimeout(pushState,2000)}}
function rankInfo(rp){
  rp=Math.max(0,Math.min(rp,1499));
  var idx=Math.floor(rp/100),r=Math.floor(idx/3),t=3-(idx%3);
  return {name:RANKS[r].n+' '+A(t),color:RANKS[r].c,r:r,t:t,into:rp%100,idx:idx,rp:rp};
}
function bestRP(){var m=0;ORDER.forEach(function(k){if(S.rp[k]>m)m=S.rp[k]});return m}
function totalRP(){var t=0;ORDER.forEach(function(k){t+=S.rp[k]});return t}
function touchDay(){
  var t=today();
  if(S.lastDay!==t){
    var y=new Date();y.setDate(y.getDate()-1);
    var ys=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();
    S.days=(S.lastDay===ys)?S.days+1:1;S.lastDay=t;save();
  }
  if(S.daily.d!==t){S.daily={d:t,w:0,claimed:false};save()}
}
function rnd(n){return Math.floor(Math.random()*n)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1);var t=a[i];a[i]=a[j];a[j]=t}return a}
function toast(m){var t=$('#toast');t.textContent=m;t.className='on';setTimeout(function(){t.className=''},1800)}
function modal(html,keep){var m=$('#modal');var fresh=!m.innerHTML;m.innerHTML='<div class="mbox'+((keep||!fresh)?'':' pop')+'">'+html+'</div>'}
function closeModal(){$('#modal').innerHTML=''}
function ini(n){return (n||'؟').trim().charAt(0)||'؟'}
/* ---------- shell ---------- */
var cur='home',tabs=['home','subj','rank','me'];
function tabbar(){
  var d=[['home','الرئيسية',I.home],['subj','معركة',I.swords],['rank','الترتيب',I.trophy],['me','أنا',I.user]];
  var hl=cur==='settings'?'me':cur;
  return '<div class="tabbar">'+d.map(function(x){return '<button class="tab'+(hl===x[0]?' on':'')+'" data-go="'+x[0]+'">'+x[2]+'<span>'+x[1]+'</span></button>'}).join('')+'</div>';
}
function show(name){
  window.__lt=0;cur=name;if(name==='home')setTimeout(function(){if(cur==='home')maybeShowUpdate()},600);APP.className='';
  var body='';
  if(name==='home')body=vHome();
  else if(name==='subj')body=vSubj();
  else if(name==='rank')body=vRank();
  else if(name==='me')body=vMe();
  else if(name==='settings')body=vSettings();
  else if(name==='admin'){if(!(SES&&SES.admin)){name=cur='home';body=vHome()}else{body=vAdmin();if(!ADM.users&&!ADM.loading)adminFetch()}}
  APP.innerHTML='<div class="screen">'+body+'</div>'+tabbar();
  if(name==='rank')loadLB();
}
function vHome(){
  var b=rankInfo(bestRP()),nextTxt=(100-b.into);
  var w=Math.min(S.daily.w,3);
  return '<div class="row"><div class="chip">'+I.star+A(totalRP())+'</div><div class="chip" style="margin-right:8px">'+I.flame+A(S.days)+' أيام</div><div class="sp"></div>'+
  '<div style="text-align:right;margin-left:10px"><div class="sub" style="font-size:13px">يلا يا بطل</div><b style="font-size:22px;font-weight:800">'+esc(S.name)+'</b></div><div class="avatar">'+esc(ini(S.name))+'</div></div>'+
  '<div class="rankcard"><div class="row"><span class="sub" style="font-size:13px">رتبتك الحالية</span><div class="sp"></div></div>'+
  '<div class="row" style="margin:6px 0 10px"><span class="sub" style="font-size:13px">'+A(nextTxt)+' نقطة للترقية</span><div class="sp"></div><b style="font-size:30px;font-weight:800">'+b.name+'</b><span class="coin" style="width:24px;height:24px;margin-right:8px;background:'+b.color+'"></span></div>'+
  '<div class="bar"><i style="width:'+b.into+'%"></i></div></div>'+
  '<button class="cta" data-go="subj">ابدأ معركة</button>'+
  '<div class="sub" style="text-align:center;margin-top:10px;font-size:13px">٣ دقائق · ١٠ أسئلة · أوفلاين أو ضد منافس حقيقي</div>'+
  '<div class="sec">تحدي النهاردة</div>'+
  '<div class="card row" style="gap:12px"><div class="chip" style="flex:none;background:rgba(255,138,0,.18);color:var(--gold)">'+A(w)+'/٣</div><div style="flex:1"><b style="font-size:17px">اكسب ٣ معارك النهاردة</b><div class="sub" style="font-size:13px;margin-top:2px">'+(S.daily.claimed?'خلصت التحدي وخدت الجايزة':'جايزتك: ٥٠ نقطة رتبة في أقوى مادة عندك')+'</div></div></div>'+
  histBlock(3,'آخر معاركك');
}
function histBlock(n,title){
  if(!S.hist.length)return '';
  var h='<div class="sec">'+title+'</div><div class="card" style="padding:4px 16px">';
  S.hist.slice(0,n).forEach(function(x){
    var col=x.r==='w'?'var(--green)':x.r==='l'?'var(--red)':'var(--gold)';
    h+='<div class="sr"><span class="dot" style="background:'+col+';border:0"></span><b style="font-size:16px">'+SUBJ[x.s].n+'</b><div class="sp"></div><span class="sub">'+A(x.me)+' - '+A(x.op)+'</span><b style="color:'+col+';width:52px;text-align:left">'+(x.r==='w'?'فوز':x.r==='l'?'خسارة':'تعادل')+'</b></div>';
  });
  return h+'</div>';
}
function vSubj(){
  var cards=ORDER.map(function(k){
    var ic=k==='ar'?I.book:k==='hi'?I.temple:k==='ma'?I.calc:I.abc;
    return '<button class="sc '+k+'" data-play="'+k+'"><div class="row">'+ic+'</div><b>'+SUBJ[k].n+'</b></button>';
  }).join('');
  return '<div class="row" style="justify-content:space-between"><h1>اختار مادتك</h1></div><div class="sub" style="margin-top:6px">اختار المادة وبعدين تلعب أوفلاين أو ضد منافس حقيقي</div>'+
  '<div class="grid">'+cards+'</div>'+
  '<button class="wide rnd" data-play="rnd"><div class="mult">x1.5</div><div class="tile">'+I.q+'</div><div style="flex:1;padding-top:6px"><b>مادة عشوائية</b><span class="s">سيب الحظ يختار ومعاه نقاط أكتر</span></div></button>'+
  '<div class="sec" style="margin-top:20px">اللعب مع الأصحاب</div>'+
  '<button class="wide room" data-room="1"><div class="tile">#</div><div style="flex:1"><b>غرفة أصحاب</b><span class="s">اعمل غرفة وابعت الكود لصاحبك</span></div></button>';
}
function vRank(){
  var cur2=rankInfo(bestRP());
  var h='<h1>الترتيب</h1><div class="sub" style="margin-top:6px">طلّع رتبتك في كل مادة</div>'+lbBlock()+'<div class="sec" style="margin-top:18px">سلّم الرتب</div><div class="card" style="padding:4px 16px">';
  for(var i=4;i>=0;i--){
    var on=cur2.r===i;
    h+='<div class="sr"><span class="coin" style="width:30px;height:30px;background:'+RANKS[i].c+(on?';box-shadow:0 0 0 4px rgba(255,255,255,.25)':'')+'"></span><b style="font-size:18px">'+RANKS[i].n+'</b>'+(on?'<span class="tag" style="background:var(--orange);color:#1a0f00">إنت هنا</span>':'')+'<div class="sp"></div><span class="sub">'+A(i*300)+' - '+A(i*300+299)+'</span></div>';
  }
  h+='</div>'+subjRanks()+histBlock(8,'آخر معاركك');
  return h;
}
function subjRanks(){
  var h='<div class="sec">رتبتك في كل مادة</div><div class="card" style="padding:6px 16px">';
  ORDER.forEach(function(k){
    var r=rankInfo(S.rp[k]);
    h+='<div style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,.08)"><div class="row" style="margin-bottom:8px"><b style="font-size:17px">'+SUBJ[k].n+'</b><div class="sp"></div><span style="font-weight:800;color:'+r.color+'">'+r.name+'</span><span class="coin" style="margin-right:6px;background:'+r.color+'"></span></div><div class="bar"><i style="width:'+r.into+'%"></i></div></div>';
  });
  return h+'</div>';
}
function vMe(){
  var b=rankInfo(bestRP()),wr=S.battles?Math.round(S.wins*100/S.battles):0;
  var dots='';for(var i=0;i<5;i++){dots+='<span class="dot" style="background:'+RANKS[i].c+';'+(i===b.r?'box-shadow:0 0 0 4px rgba(255,255,255,.35);':'opacity:.55;')+'width:30px;height:30px"></span>'}
  return '<div style="text-align:center"><div class="avatar big" style="margin:8px auto 0">'+esc(ini(S.name))+'</div><h1 style="margin-top:12px">'+esc(S.name)+'</h1>'+
  '<div class="chip" style="margin-top:8px"><span class="coin" style="background:'+b.color+'"></span>'+b.name+' · '+A(totalRP())+' نقطة</div></div>'+
  '<div class="row" style="gap:10px;margin-top:18px"><div class="stat"><b>'+A(S.battles)+'</b><span>معركة</span></div><div class="stat"><b>'+A(wr)+'٪</b><span>نسبة الفوز</span></div><div class="stat"><b>'+A(S.days)+'</b><span>أيام</span></div></div>'+
  '<div class="sec">الرتب</div><div class="row" style="justify-content:space-between;padding:0 8px">'+dots+'</div>'+
  subjRanks()+
  (SES&&SES.admin?'<button class="card" data-go="admin" style="display:flex;align-items:center;gap:12px;width:100%;margin-top:14px;padding:13px 16px"><span style="font-size:20px">🛠</span><b style="font-size:16px">لوحة المشرف</b><div class="sp"></div><span class="sub" style="font-size:13px">المستخدمين</span></button>':'')+
  (SES?'<div class="sub" style="text-align:center;margin-top:14px;font-size:13px">تقدمك محفوظ على حسابك · '+esc(SES.admin?'BOSS':SES.user)+'</div>'
     :'<button class="cta" data-login="1" style="font-size:17px;padding:13px">سجّل دخولك عشان يتحفظ تقدمك</button>')+
  '<button class="card" data-settings="1" style="display:flex;align-items:center;gap:12px;width:100%;margin-top:14px;padding:13px 16px"><span style="font-size:20px">⚙</span><b style="font-size:16px">الإعدادات</b><div class="sp"></div><span class="sub" style="font-size:13px">الحساب والتطبيق</span></button>';
}
var ADM={users:null,loading:false,err:''};
function ago(ts){
  if(!ts)return '—';
  var s=Math.max(0,Math.floor((Date.now()-ts)/1000));
  if(s<90)return 'دلوقتي';
  var m=Math.floor(s/60);if(m<60)return 'من '+A(m)+' د';
  var h=Math.floor(m/60);if(h<24)return 'من '+A(h)+' س';
  return 'من '+A(Math.floor(h/24))+' يوم';
}
function adminFetch(){
  ADM.loading=true;ADM.err='';
  var done=false,x=new XMLHttpRequest();
  var t=setTimeout(function(){if(done)return;done=true;try{x.abort()}catch(e){}ADM.loading=false;ADM.err='مفيش اتصال';if(cur==='admin')show('admin')},8000);
  x.onreadystatechange=function(){
    if(x.readyState!==4||done)return;done=true;clearTimeout(t);ADM.loading=false;
    if(x.status===200){try{ADM.users=(JSON.parse(x.responseText)||{}).users||[]}catch(e){ADM.users=[]}}
    else if(x.status===401||x.status===403){ADM.err='الرمز غلط';ADM.users=null}
    else{ADM.err='مشكلة في الاتصال';ADM.users=null}
    if(cur==='admin')show('admin');
  };
  try{x.open('GET',(window.__AUTH||AUTH)+'/admin/users');if(SES&&SES.token)x.setRequestHeader('Authorization','Bearer '+SES.token);x.send()}catch(e){done=true;clearTimeout(t);ADM.loading=false;ADM.err='مفيش اتصال'}
}
var pendBlock=null;
function confirmBlock(u){
  pendBlock=u;
  modal('<h2>حظر '+esc(u)+'؟</h2><div class="sub">مش هيقدر يسجّل دخول أو يلعب بحسابه</div><div class="mbtns"><button class="p" data-blkok="1" style="background:linear-gradient(90deg,#ff5d6c,#ff8a5c);box-shadow:0 5px 0 #a33">احظره</button><button id="blkno">إلغاء</button></div>');
  $('#blkno').onclick=closeModal;
}
function confirmWarn(u){
  pendBlock=u;
  modal('<h2>تحذير '+esc(u)+'؟</h2><div class="sub">هيظهرله تحذير من إدارة التطبيق أول ما يفتح أو يسجّل دخول</div><div class="mbtns"><button class="p" data-warnok="1">احذره</button><button id="warnno">إلغاء</button></div>');
  $('#warnno').onclick=closeModal;
}
function adminAct(action,u){
  ADM.loading=true;if(cur==='admin')show('admin');
  authReq('POST','/admin/'+action,{username:u},function(st,j){
    ADM.loading=false;
    if(st===200){toast(action==='block'?'اتحظر '+esc(u):action==='warn'?'اتحذر '+esc(u):'اتفك حظر '+esc(u))}
    else{toast(st===401||st===403?'مش مصرّح':'في مشكلة في الاتصال')}
    ADM.users=null;if(cur==='admin')adminFetch();
  });
}
var warnShown=false;
function warnDialog(){
  if(warnShown)return;warnShown=true;
  modal('<h2 style="color:var(--red)">تحذير من إدارة التطبيق</h2><div class="sub" style="margin-top:8px;font-size:15px">حسابك تحت المراقبة بسبب مخالفة القواعد</div><div class="mbtns"><button class="p" id="warnok">فهمت</button></div>');
  $('#warnok').onclick=closeModal;
}
function vAdmin(){
  var h='<div class="row"><h1>المستخدمين</h1><div class="sp"></div><button class="cta" data-go="home" style="width:auto;margin:0;padding:10px 22px;font-size:16px">العب 🎮</button><button class="link" data-logout="1" style="margin:0 8px 0 0">تسجيل الخروج</button></div>';
  if(ADM.loading)h+='<div class="card" style="margin-top:16px;padding:18px;text-align:center"><span class="sub">بنجهز البيانات...</span></div>';
  else if(ADM.err)h+='<div class="card" style="margin-top:16px;padding:18px;text-align:center"><span class="sub" style="color:var(--red)">'+esc(ADM.err)+'</span><div><button class="link" data-admout="1" style="margin-top:10px">تغيير الرمز</button></div></div>';
  else if(ADM.users){
    var us=ADM.users.slice().sort(function(a,b){return (b.points||0)-(a.points||0)});
    h+='<div class="sub" style="margin-top:8px">'+A(us.length)+' مستخدم مسجل</div><div class="card" style="padding:4px 16px;margin-top:8px">';
    for(var i=0;i<us.length;i++){var u=us[i];var blk=!!u.blocked,un=u.username||u.name;
      h+='<div class="sr" style="flex-wrap:wrap;'+(blk?'opacity:.55;':'')+'"><b style="font-size:16px">'+esc(u.name)+'</b>'+(blk?'<span class="tag" style="background:var(--red);color:#fff">محظور</span>':'')+(u.warned?'<span class="tag" style="background:var(--gold);color:#1a0f00">تم تحذيره</span>':'')+'<div class="sp"></div><span class="sub" style="font-size:12px">'+ago(u.lastActive)+'</span><b style="font-size:15px;color:var(--gold);min-width:48px;text-align:left">'+A(u.points||0)+'</b><button class="link" style="margin:0 6px 0 0;font-size:13px;white-space:nowrap;color:'+(blk?'var(--green)':'var(--red)')+'" data-'+(blk?'unblock':'block')+'="'+esc(un)+'">'+(blk?'فك حظر':'حظر')+'</button><button class="link" style="margin:0;font-size:13px;white-space:nowrap;color:var(--gold)" data-warn="'+esc(un)+'">تحذير</button></div>';
    }
    h+='</div><button class="link" data-admrf="1" style="margin-top:12px">تحديث</button>';
  }
  return h;
}
function vSettings(){
  var h='<div class="row"><h1>الإعدادات</h1><div class="sp"></div><button class="link" data-go="me" style="margin-top:0">رجوع</button></div>';
  h+='<div class="sec" style="margin-top:14px">الحساب</div><div class="card" style="padding:16px">';
  if(SES){
    h+='<div class="row"><div class="avatar">'+esc(ini(SES.user))+'</div><div style="flex:1;margin-right:12px"><b style="font-size:18px">'+esc(SES.user)+'</b><div class="sub" style="font-size:13px;margin-top:2px">تقدمك محفوظ على حسابك</div></div></div>'+
    '<button class="cta" data-logout="1" style="font-size:17px;padding:13px;background:linear-gradient(90deg,#ff5d6c,#ff8a5c);box-shadow:0 5px 0 #a33">تسجيل الخروج</button>';
  }else{
    h+='<div class="row"><div class="avatar">'+esc(ini(S.name))+'</div><div style="flex:1;margin-right:12px"><b style="font-size:18px">'+esc(S.name||'ضيف')+'</b><div class="sub" style="font-size:13px;margin-top:2px">ضيف · تقدمك بيتحفظ على الموبايل بس</div></div></div>'+
    '<button class="cta" data-login="1" style="font-size:17px;padding:13px">سجّل دخولك · تقدمك هينتقل لحسابك</button>'+
    '<button class="link" data-rename="1">تغيير الاسم</button>';
  }
  h+='</div>';
  h+='<div class="sec">التطبيق</div><div class="card" style="padding:4px 16px"><div class="sr"><b style="font-size:16px">الإصدار</b><div class="sp"></div><span class="sub">'+A(VER)+'</span></div><div class="sr" style="flex-wrap:wrap"><b style="font-size:16px">التحديثات</b><div class="sp"></div><button class="chk" data-chkupd="1" id="chkbtn">شوف فيه تحديث</button><div id="chkres" class="sub" style="width:100%;font-size:14px;display:none"></div></div></div>';
  return h;
}
/* ---------- accounts & sync ---------- */
var AUTH='https://maarek-battle-7k2x.abanob-gam0l.workers.dev';
function authReq(m,path,body,cb){
  var done=false,x=new XMLHttpRequest();
  var t=setTimeout(function(){if(!done){done=true;try{x.abort()}catch(e){}cb(0,null)}},10000);
  x.onreadystatechange=function(){
    if(x.readyState!==4||done)return;done=true;clearTimeout(t);
    var j=null;try{j=JSON.parse(x.responseText)}catch(e){}
    cb(x.status,j);
  };
  try{
    x.open(m,(window.__AUTH||AUTH)+path);
    x.setRequestHeader('Content-Type','application/json');
    if(SES&&SES.token)x.setRequestHeader('Authorization','Bearer '+SES.token);
    x.send(body?JSON.stringify(body):null);
  }catch(e){done=true;clearTimeout(t);cb(0,null)}
}
function stateAt(){try{return +localStorage.getItem('mb_state_at')||0}catch(e){return 0}}
function setStateAt(at){try{localStorage.setItem('mb_state_at',String(at))}catch(e){}}
function pushState(){
  if(!SES)return;
  var at=Date.now();setStateAt(at);
  authReq('PUT','/progress',{v:2,updatedAt:at,state:S},function(){});
}
var LB={list:null,me:null,loading:false,at:0};
function loadLB(force){
  if(LB.loading)return;
  if(!force&&LB.list&&Date.now()-LB.at<60000)return;
  LB.loading=true;
  authReq('GET','/leaderboard',null,function(st,j){
    LB.loading=false;
    if(st===200&&j&&j.top){LB.list=j.top;LB.me=j.me||null;LB.at=Date.now()}
    if(cur==='rank')show('rank');
  });
}
function lbBlock(){
  var rows='';
  if(LB.list&&LB.list.length){
    var med=[RANKS[2].c,RANKS[1].c,RANKS[0].c];
    var cells='';
    [1,0,2].forEach(function(i){
      var e=LB.list[i];if(!e)return;
      var big=i===0,sz=big?76:58,fs=big?34:26;
      var me=LB.me&&e.name===LB.me.name;
      cells+='<div style="flex:1;text-align:center;'+(big?'':'padding-top:20px')+'">'+
        '<div style="position:relative;width:'+sz+'px;margin:0 auto">'+
        '<div class="avatar" style="width:'+sz+'px;height:'+sz+'px;font-size:'+fs+'px;border-color:'+med[i]+'">'+esc(ini(e.name))+'</div>'+
        '<span class="coin" style="position:absolute;bottom:-6px;right:calc(50% - 13px);width:26px;height:26px;background:'+med[i]+';display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:#1a0f00;border:2px solid #0a0e2a">'+A(i+1)+'</span></div>'+
        '<div style="margin-top:10px;font-weight:800;font-size:'+(big?17:15)+'px">'+esc(e.name)+'</div>'+
        (me?'<span class="tag" style="background:var(--orange);color:#1a0f00;margin-top:3px">إنت</span>':'')+
        '<div class="sub" style="font-size:13px;margin-top:2px;color:var(--gold);font-weight:800">'+A(e.points)+' نقطة</div></div>';
    });
    rows='<div class="row" style="align-items:flex-start;padding:18px 6px 8px">'+cells+'</div>';
    if(LB.me&&LB.me.rank>3)rows+='<div class="sr" style="border-top:1px solid rgba(255,255,255,.08);padding:11px 16px"><span class="sub">إنت</span><b style="font-size:15px">'+esc(LB.me.name)+'</b><div class="sp"></div><span class="sub">المركز '+A(LB.me.rank)+' · '+A(LB.me.points)+' نقطة</span></div>';
  }else{
    rows='<div style="padding:14px 0;text-align:center"><span class="sub">'+(LB.loading?'بنجهز الترتيب...':'التصنيف العالمي بيظهر لما تكون متصل بالنت')+'</span></div>';
  }
  return '<div class="sec" style="margin-top:18px">أعلى ٣ على التطبيق</div><div class="card" style="padding:4px 0 6px">'+rows+'</div>';
}
function pullState(cb){
  authReq('GET','/progress',null,function(st,j){
    if(st===200&&j&&j.state)cb(j);
    else if(st===404)cb(null);
    else cb(undefined);
  });
}
/* fresh login: server copy wins; if the account has none yet, migrate the
   pre-login legacy state once, otherwise upload the local one */
/* fresh login: server copy wins; if the account has none yet, the guest
   state carries into the account (his explicit request), else the pre-login
   legacy state migrates - each once, then the local leftovers are wiped */
function enterWith(session){
  SES=session;GUEST=false;
  try{localStorage.setItem('mb_session',JSON.stringify(session))}catch(e){}
  try{localStorage.removeItem('mb_guest_on')}catch(e){}
  var guest=null,legacy=null;
  try{guest=JSON.parse(localStorage.getItem('mb_guest')||'null')}catch(e){}
  try{legacy=JSON.parse(localStorage.getItem('mb_v1')||'null')}catch(e){}
  pullState(function(j){
    if(j===undefined){
      S=loadKey('mb_state');S.name=session.admin?'BOSS':session.user;saveLocal();
      toast('هيتزامن أول ما النت يظبط');
      /* pull failed: keep the guest/legacy stores so a later login can still migrate */
    }else{
      if(j&&j.state){
        S=j.state;setStateAt(j.updatedAt||Date.now());S.name=session.admin?'BOSS':session.user;saveLocal();
      }else{
        var prog=function(s){return s&&(s.battles>0||(s.rp&&(s.rp.ar+s.rp.hi+s.rp.en+s.rp.ma)>0))};
        var src=prog(guest)?guest:(prog(legacy)?legacy:null);
        if(src&&!localStorage.getItem('mb_migrated')){
          S=src;
          try{localStorage.setItem('mb_migrated','1')}catch(e){}
        }else{S=loadKey('mb_state')}
        S.name=session.admin?'BOSS':session.user;save();
      }
      try{localStorage.removeItem('mb_v1');localStorage.removeItem('mb_guest')}catch(e){}
    }
    touchDay();show(SES.admin?'admin':'home');
  });
}
function logout(){
  if(SES&&SES.token)authReq('POST','/auth/logout',null,function(){});
  SES=null;ADM.users=null;ADM.err='';
  try{localStorage.removeItem('mb_session');localStorage.removeItem('mb_state');localStorage.removeItem('mb_state_at')}catch(e){}
  authMode='login';authScreen();
}
function guestMode(){
  try{localStorage.setItem('mb_guest_on','1')}catch(e){}
  GUEST=true;S=loadKey('mb_guest');
  touchDay();show('home');
  if(!S.name)askName(true);
}
/* ---------- login gate ---------- */
var authMode='login';
function authScreen(){
  cur='auth';var isLogin=authMode==='login';
  APP.innerHTML='<div class="gate"><div class="gbox">'+
  '<img class="logoIn" src="logo-mark.png" style="width:120px;height:120px;border-radius:30px;box-shadow:0 10px 40px rgba(255,140,0,.35);margin-bottom:18px">'+
  '<h1 style="font-size:34px">دماغ بدماغ</h1>'+
  '<div class="sub" style="margin-top:6px">'+(isLogin?'سجّل دخولك وكمّل من حيث وقفت':'أنشئ حسابك واحفظ تقدمك')+'</div>'+
  '<div class="card" style="margin-top:24px;padding:18px 16px">'+
  '<input id="au" class="nm gin" maxlength="16" placeholder="اسم المستخدم" autocomplete="username">'+
  '<div class="pwrap"><input id="ap" class="nm gin" type="password" maxlength="40" placeholder="كلمة المرور"><button type="button" class="peye" data-eye="ap">👁</button></div>'+
  (isLogin?'':'<div class="pwrap"><input id="ap2" class="nm gin" type="password" maxlength="40" placeholder="تأكيد كلمة المرور"><button type="button" class="peye" data-eye="ap2">👁</button></div>')+
  '<button class="cta" id="ago">'+(isLogin?'دخول':'إنشاء الحساب')+'</button>'+
  '<button class="link" id="asw">'+(isLogin?'معندكش حساب؟ سجّل دلوقتي':'عندك حساب بالفعل؟ سجّل دخولك')+'</button></div>'+
  '<button id="aguest" style="display:block;width:100%;margin-top:14px;padding:14px;border-radius:18px;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);color:#fff;font-size:17px;font-weight:800">كمّل كضيف<span style="display:block;font-size:12px;font-weight:400;color:rgba(255,255,255,.6);margin-top:3px">من غير حساب · مش هيتحفظ تقدمك</span></button>'+
  '<div class="sub" style="text-align:center;margin-top:14px;font-size:13px">نقاطك ورتبتك ومعاركك بتتحفظ على حسابك، حتى لو مسحت التطبيق</div>'+
  '</div></div>';
  $('#asw').onclick=function(){authMode=isLogin?'register':'login';authScreen()};
  $('#aguest').onclick=guestMode;
  $('#ago').onclick=goAuth;
  Array.prototype.forEach.call(APP.querySelectorAll('[data-eye]'),function(b){
    b.onclick=function(){var i=document.getElementById(b.getAttribute('data-eye'));var sh=i.type==='password';i.type=sh?'text':'password';b.style.opacity=sh?'1':'.6'};
  });
  $('#ap').onkeydown=function(e){if(e.keyCode===13)goAuth()};
  if(!isLogin)$('#ap2').onkeydown=function(e){if(e.keyCode===13)goAuth()};
}
function goAuth(){
  var u=$('#au').value.trim(),p=$('#ap').value;
  if(u.length<2){toast('اكتب اسم مستخدم صح');return}
  if(authMode==='register'&&!/^[a-z0-9]{2,16}$/i.test(u)){toast('اسم المستخدم حروف إنجليزي وأرقام بس · من ٢ لـ ١٦ حرف');return}
  if(p.length<4){toast('كلمة المرور قصيرة');return}
  if(authMode==='register'&&p!==$('#ap2').value){toast('كلمتا المرور مش زي بعض');return}
  var btn=$('#ago');btn.disabled=true;btn.textContent='ثانية...';
  authReq('POST','/auth/'+authMode,{username:u,password:p},function(st,j){
    btn.disabled=false;btn.textContent=authMode==='login'?'دخول':'إنشاء الحساب';
    if(st===200&&j&&j.token){enterWith({token:j.token,user:j.username||u,admin:!!j.admin});toast(j.admin?'أهلًا بيك يا صاحب التطبيق':'أهلًا '+esc(u));if(j.warned)setTimeout(warnDialog,900)}
    else if(st===409){toast('الاسم ده متاخد، جرّب اسم تاني')}
    else if(st===401){toast('اسم المستخدم أو كلمة المرور غلط')}
    else if(j&&j.message){toast(String(j.message))}
    else if(st===400&&j&&j.error){toast(String(j.error))}
    else{toast('في مشكلة في الاتصال، جرّب تاني')}
  });
}
/* ---------- name ---------- */
function askName(first){
  modal('<h2>اسمك إيه يا بطل؟</h2><div class="sub">هيظهر في المعارك</div><input id="nm" class="nm" maxlength="14" placeholder="اكتب اسمك" value="'+esc(S.name)+'"><div class="mbtns"><button class="p" id="nmok">يلا</button></div>');
  var inp=$('#nm');setTimeout(function(){inp.focus()},200);
  function ok(){var v=inp.value.trim();if(!v){toast('اكتب اسمك الأول');return}S.name=v;save();closeModal();show(cur)}
  $('#nmok').onclick=ok;
  inp.onkeydown=function(e){if(e.keyCode===13)ok()};
}
/* ---------- battle ---------- */
var B=null,timerH=null,pendingTO=null;
var BASE='https://maarek-qbank-7k2x.pages.dev',SMAP={ar:'arabic',hi:'history',en:'english',ma:'math'};
var UNITS={ar:[{"id": "arabi-u1", "n": "الوحدة ١ · العلم والضمير", "g": "الوحدات", "t": ["arabi-u1"]}, {"id": "arabi-u2", "n": "الوحدة ٢ · سلطان الكلمة الرقمية", "g": "الوحدات", "t": ["arabi-u2"]}, {"id": "arabi-u3", "n": "الوحدة ٣ · الإنسان وكرامته", "g": "الوحدات", "t": ["arabi-u3"]}, {"id": "arabi-story-1", "n": "حكايات الغريب", "g": "كتاب القصة", "t": ["arabi-story-1"]}, {"id": "arabi-story-2", "n": "عودة الروح", "g": "كتاب القصة", "t": ["arabi-story-2"]}, {"id": "arabi-story-3", "n": "كفاح طيبة", "g": "كتاب القصة", "t": ["arabi-story-3"]}, {"id": "arabi-story-4", "n": "الأرض", "g": "كتاب القصة", "t": ["arabi-story-4"]}, {"id": "arabi-story-5", "n": "شمس وليل", "g": "كتاب القصة", "t": ["arabi-story-5"]}, {"id": "arabi-story-6", "n": "العبرات", "g": "كتاب القصة", "t": ["arabi-story-6"]}, {"id": "arabi-story-7", "n": "وا إسلاماه", "g": "كتاب القصة", "t": ["arabi-story-7"]}, {"id": "arabi-story-8", "n": "عبقرية عمر", "g": "كتاب القصة", "t": ["arabi-story-8"]}, {"id": "arabi-story-9", "n": "رجل تحت الصفر", "g": "كتاب القصة", "t": ["arabi-story-9"]}, {"id": "arabi-story-10", "n": "صح النوم", "g": "كتاب القصة", "t": ["arabi-story-10"]}],hi:[{"id": "tareekh-u1", "n": "الوحدة ١ · مصر بين الماضي والحاضر", "t": ["tareekh-u1"]}, {"id": "tareekh-u2", "n": "الوحدة ٢ · تحولات القوة وبناء الوعي بمصر في العصر الحديث والمعاصر", "t": ["tareekh-u2"]}, {"id": "tareekh-u3", "n": "الوحدة ٣ · مصر وقضايا التحرر الوطني في الوطن العربي وإفريقيا", "t": ["tareekh-u3"]}],en:[{"id": "english-u1", "n": "Unit 1 · Living Well in a Complex World", "g": "Units", "t": ["english-u1"]}, {"id": "english-u2", "n": "Unit 2 · Leisure Time", "g": "Units", "t": ["english-u2"]}, {"id": "english-u3", "n": "Unit 3 · Echoes of the Past", "g": "Units", "t": ["english-u3"]}, {"id": "english-u4", "n": "Unit 4 · The Power of Choice", "g": "Units", "t": ["english-u4"]}, {"id": "english-u5", "n": "Unit 5 · The Greenhouse Effect", "g": "Units", "t": ["english-u5"]}, {"id": "english-review-b", "n": "Consolidation Review B", "g": "Review & Novel", "t": ["english-review-b"]}, {"id": "english-novel", "n": "The Lost World", "g": "Review & Novel", "t": ["english-novel-intro", "english-novel-ch1", "english-novel-ch2", "english-novel-ch3", "english-novel-ch4", "english-novel-ch5", "english-novel-ch6", "english-novel-ch7", "english-novel-ch8", "english-novel-ch9", "english-novel-ch10"]}],ma:[{"id": "reyada-u1", "n": "الفصل ١ · البراهين الجبرية", "t": ["reyada-u1"]}, {"id": "reyada-u2", "n": "الفصل ٢ · المتتابعات", "t": ["reyada-u2"]}, {"id": "reyada-u3", "n": "الفصل ٣ · الأعداد المركبة والمعادلات", "t": ["reyada-u3"]}, {"id": "reyada-u4", "n": "الفصل ٤ · الهندسة والمعادلات", "t": ["reyada-u4"]}]};
var ONL={},QVER=null;
try{var _c=JSON.parse(localStorage.getItem('qb2')||'null');if(_c&&_c.s){ONL=_c.s;QVER=_c.v}}catch(e){}
function qSave(){try{localStorage.setItem('qb2',JSON.stringify({v:QVER,s:ONL}))}catch(e){}}
function getJ(path,ms,cb){
  var done=false,x=new XMLHttpRequest();
  var t=setTimeout(function(){if(!done){done=true;try{x.abort()}catch(e){}cb(null)}},ms);
  x.onreadystatechange=function(){
    if(x.readyState!==4||done)return;done=true;clearTimeout(t);
    if(x.status===200){try{cb(JSON.parse(x.responseText))}catch(e){cb(null)}}else cb(null)
  };
  try{x.open('GET',(window.__BASE||BASE)+path);x.send()}catch(e){done=true;clearTimeout(t);cb(null)}
}
function cvt(j){
  if(!j||!j.questions)return null;
  var r=[];j.questions.forEach(function(q){
    if(q&&q.q&&q.correct&&q.wrong&&q.wrong.length===3&&q.id)r.push([q.q,q.correct,q.wrong[0],q.wrong[1],q.wrong[2],q.id,q.unit||null])
  });
  return r.length>=10?r:null;
}
function fetchSubj(k,ms,cb){
  getJ('/'+SMAP[k]+'.json',ms,function(j){var r=cvt(j);if(r){ONL[k]=r;qSave()}cb(!!r)});
}
function syncOnline(cb){
  getJ('/index.json',6000,function(ix){
    if(!ix||!ix.version){cb&&cb(false);return}
    var keys=['ar','hi','en','ma'],miss=keys.filter(function(k){return !ONL[k]});
    if(ix.version===QVER&&!miss.length){cb&&cb(true);return}
    var todo=(ix.version===QVER)?miss:keys,ok=true;
    (function nx(i){
      if(i>=todo.length){if(ok){QVER=ix.version;qSave()}cb&&cb(ok);return}
      fetchSubj(todo[i],10000,function(g){if(!g)ok=false;nx(i+1)})
    })(0);
  });
}
function pickQs(subj,onl,units){
  var bank=onl?ONL[subj]:window.BANK[subj];
  if(units&&units.length){var fb=bank.filter(function(q){return q[6]&&units.indexOf(q[6])>=0});if(fb.length)bank=fb;}
  var sk=onl?'seen2':'seen';
  S[sk]=S[sk]||{};var seen=S[sk][subj]||[];
  var idx=[];for(var i=0;i<bank.length;i++)idx.push(onl?bank[i][5]:(bank[i][0]));
  var fresh=idx.filter(function(i){return seen.indexOf(i)<0});
  if(fresh.length<10){S[sk][subj]=[];fresh=idx}
  var pick=shuffle(fresh).slice(0,10);
  S[sk][subj]=(S[sk][subj]||[]).concat(pick).slice(-500);save();
  while(pick.length<10&&idx.length)pick.push(idx[pick.length%idx.length]);
  var byId={};bank.forEach(function(q){byId[onl?q[5]:q[0]]=q});
  return pick.map(function(i){
    var q=byId[i],opts=shuffle([0,1,2,3]);
    return {q:q[0],o:opts.map(function(k){return q[1+k]}),c:opts.indexOf(0)};
  });
}
function loadingScreen(subj){
  APP.className='warm';
  APP.innerHTML='<div class="screen"><div class="mm"><div class="chip">'+SUBJ[subj].n+'</div><h1>بنجهز الأسئلة...</h1><div class="sub">لحظة واحدة</div></div></div>';
}
function startBattle(key,units){
  var subj=key==='rnd'?ORDER[rnd(4)]:key;
  var go=function(onl){
    var r=rankInfo(S.rp[subj]);
    var acc=Math.min(0.82,0.52+r.idx*0.02+Math.random()*0.06);
    var nm=OPPN[rnd(OPPN.length)];
    B={units:units,key:key,subj:subj,qs:pickQs(subj,onl,units),i:0,me:0,op:0,meC:0,opC:0,streak:0,opStreak:0,mt:[],ot:[],wrong:[],acc:acc,opn:nm,lim:SUBJ[subj].lim,locked:true,done:false,online:!!onl};
    mmScreen();
  };
  function onlOK(){return ONL[subj]&&(!units||!units.length||ONL[subj].some(function(q){return q[6]&&units.indexOf(q[6])>=0}))}
  if(onlOK()){go(true);if(!QVER||!window.__synced){window.__synced=1;syncOnline()}return}
  loadingScreen(subj);B=null;var tok=Date.now();window.__lt=tok;
  fetchSubj(subj,8000,function(g){
    if(window.__lt!==tok)return;
    go(!!g&&onlOK());
  });
}
function mmScreen(){
  var mine=B;
  APP.className='warm';
  APP.innerHTML='<div class="screen"><div class="mm"><div class="chip">'+SUBJ[B.subj].n+(B.key==='rnd'?' · x1.5':'')+'</div><h1>بندور على منافس...</h1><div class="big" style="border:4px dashed var(--orange);background:rgba(107,52,7,.5);font-size:52px;font-weight:800">؟</div><div class="sub">منافس تدريبي</div></div></div>';
  setTimeout(function(){if(!B||B!==mine)return;
    APP.innerHTML='<div class="screen"><div class="mm"><div class="chip">'+SUBJ[B.subj].n+'</div><div class="row" style="gap:6px"><div style="text-align:center"><div class="avatar" style="width:92px;height:92px;font-size:44px;margin:auto">'+esc(ini(S.name))+'</div><b style="display:block;margin-top:8px;font-size:19px">'+esc(S.name)+'</b></div><div class="vs">VS</div><div style="text-align:center"><div class="avatar o" style="width:92px;height:92px;font-size:44px;margin:auto">'+esc(ini(B.opn))+'</div><b style="display:block;margin-top:8px;font-size:19px">'+esc(B.opn)+'</b><span class="tag">منافس تدريبي</span></div></div><div class="sub">استعد...</div></div></div>';
    setTimeout(function(){if(B&&B===mine)showQ()},1400);
  },1700);
}
function showQ(){
  var q=B.qs[B.i],lim=B.lim;
  B.locked=false;B.t0=Date.now();B.oppT=2.5+Math.random()*(lim*0.62);B.oppOK=Math.random()<B.acc;B.oppSeen=false;
  var en=B.subj==='en';
  var opts=q.o.map(function(t,k){return '<button class="opt'+(en?' l':'')+'" data-a="'+k+'"><span class="L">'+(en?'ABCD':'أبجد').charAt(k)+'</span><span style="flex:1" dir="auto">'+fmt(conv(t,B.subj),B.subj)+'</span></button>'}).join('');
  var streakTxt=B.streak>=2?(A(B.streak)+' ورا بعض · بونس ٢٥'):'جاوب صح ورا بعض وخد بونس';
  APP.className='warm';
  APP.innerHTML='<div class="screen">'+
  '<div class="row" style="padding-top:8px"><div class="tb"><div class="avatar" style="width:50px;height:50px">'+esc(ini(S.name))+'</div><div><div class="nm">أنت</div><div class="pt" id="sme" style="color:#6fa0ff">'+A(B.me)+'</div></div></div>'+
  '<div class="sp"></div><div style="text-align:center"><div class="timer" id="tm">'+A(lim)+'</div><div class="sub" style="font-size:12px">ثانية</div></div><div class="sp"></div>'+
  '<div class="tb"><div style="text-align:left"><div class="nm">'+esc(B.opn)+'</div><div style="font-size:11px;color:rgba(255,255,255,.6);margin-top:-2px">منافس تدريبي</div><div class="pt" id="sop" style="color:var(--orange)">'+A(B.op)+'</div></div><div class="avatar o" style="width:50px;height:50px">'+esc(ini(B.opn))+'</div></div></div>'+
  '<div class="bar" style="margin-top:12px"><i id="tb" style="width:100%;transition:none"></i></div>'+
  '<div class="row" style="margin-top:12px"><span class="pill">سؤال '+A(B.i+1)+' / ١٠</span><div class="sp"></div><span class="pill o">'+streakTxt+'</span></div>'+
  '<div class="q'+(en?' l':'')+'" dir="auto"><div style="max-width:100%">'+fmt(conv(q.q,B.subj),B.subj)+'</div></div>'+opts+
  '<div class="opp" id="opp"><div class="avatar o">'+esc(ini(B.opn))+'</div><span id="ot">'+esc(B.opn)+' بيفكر...</span></div></div>';
  clearInterval(timerH);
  timerH=setInterval(tick,100);
}
function tick(){
  if(!B||B.locked)return;
  var el=(Date.now()-B.t0)/1000,left=Math.max(0,B.lim-el);
  var tm=$('#tm'),tb=$('#tb');if(!tm)return;
  tm.textContent=A(Math.ceil(left));tb.style.width=(left/B.lim*100)+'%';
  if(left<=5)tm.style.color='var(--red)';
  if(!B.oppSeen&&el>=B.oppT){B.oppSeen=true;var o=$('#ot');if(o)o.textContent=B.opn+' جاوب خلاص ✔ بيستناك'}
  if(left<=0)answer(-1);
}
function answer(k){
  if(!B||B.locked)return;
  B.locked=true;clearInterval(timerH);
  var q=B.qs[B.i],el=Math.min(B.lim,(Date.now()-B.t0)/1000),fast=B.subj==='ma'?10:5;
  var ok=(k===q.c),pts=0;
  if(ok){B.streak++;B.meC++;pts=100;if(el<fast)pts+=50;if(B.streak>=3)pts+=25}else{B.streak=0;B.wrong.push({q:q.q,mine:k<0?null:q.o[k],right:q.o[q.c]})}
  B.me+=pts;B.mt.push(k<0?B.lim:el);
  var op=0;
  if(B.oppOK){B.opStreak++;B.opC++;op=100;if(B.oppT<fast)op+=50;if(B.opStreak>=3)op+=25}else B.opStreak=0;
  B.op+=op;B.ot.push(B.oppT);
  var btns=document.querySelectorAll('.opt');
  btns.forEach(function(b,i){
    if(i===q.c)b.className+=' right';else if(i===k)b.className+=' wrong';else b.className+=' dim';
  });
  var s1=$('#sme'),s2=$('#sop');if(s1)s1.textContent=A(B.me);if(s2)s2.textContent=A(B.op);
  var ot=$('#ot');if(ot)ot.textContent=B.opn+(B.oppOK?' جاوب صح ✔':' جاوب غلط ✖');
  pendingTO=setTimeout(function(){
    B.i++;
    if(B.i>=10)finish();else showQ();
  },1300);
}
function avg(a){var s=0;a.forEach(function(x){s+=x});return s/a.length}
function maybeAd(){try{if(window.AndroidApp&&AndroidApp.showInterstitial&&(S.battles%2===0))AndroidApp.showInterstitial()}catch(e){}}
function finish(){
  clearInterval(timerH);
  var res=B.me>B.op?'w':B.me<B.op?'l':'d';
  var subj=B.subj,before=S.rp[subj],delta=0;
  if(res==='w'){delta=B.key==='rnd'?38:25}else if(res==='l'){delta=-Math.min(10,before)}else delta=5;
  S.rp[subj]=Math.min(1499,before+delta);
  S.battles++;maybeAd();
  if(res==='w'){S.wins++;S.winStreak++;if(S.winStreak>S.bestStreak)S.bestStreak=S.winStreak;touchDay();S.daily.w++}else if(res==='l')S.winStreak=0;
  var bonus=0;
  if(res==='w'&&S.daily.w>=3&&!S.daily.claimed){
    S.daily.claimed=true;var bk=ORDER[0];ORDER.forEach(function(k){if(S.rp[k]>S.rp[bk])bk=k});S.rp[bk]=Math.min(1499,S.rp[bk]+50);bonus=50;
  }
  S.hist.unshift({s:subj,me:B.me,op:B.op,r:res});S.hist=S.hist.slice(0,30);save();
  var a1=avg(B.mt),a2=avg(B.ot),diff=Math.abs(a1-a2).toFixed(1);
  var sub=a1<=a2?'انت أسرع بـ '+A(diff)+' ثانية في المتوسط':B.opn+' أسرع بـ '+A(diff)+' ثانية في المتوسط';
  var r1=rankInfo(before),r2=rankInfo(S.rp[subj]);
  var title=res==='w'?'كسبت!':res==='l'?'خسرت المرة دي':'تعادل!';
  var tcol=res==='w'?'var(--orange)':res==='l'?'#9bb4ff':'var(--gold)';
  var pts='<span style="direction:ltr;display:inline-block">'+(delta>=0?'+':'-')+A(Math.abs(delta))+'</span>';
  var wrongN=B.wrong.length;
  APP.className='warm';
  var html='<div class="screen"><div style="text-align:center;margin-top:6px">'+I.trophyBig+'<h1 style="font-size:44px;margin-top:8px;color:'+tcol+'">'+title+'</h1><div class="sub" style="margin-top:6px">'+sub+'</div></div>'+
  '<div class="row" style="gap:6px;margin-top:16px;align-items:stretch">'+
  '<div class="rescard o"><div class="avatar o" style="margin:auto">'+esc(ini(B.opn))+'</div><b style="display:block;margin-top:6px">'+esc(B.opn)+'</b><div class="sc2" style="color:var(--orange)">'+A(B.op)+'</div><span class="sub">'+A(B.opC)+' صح</span></div>'+
  '<div class="vs" style="font-size:30px;margin:0 4px;align-self:center">VS</div>'+
  '<div class="rescard"><div class="avatar" style="margin:auto">'+esc(ini(S.name))+'</div><b style="display:block;margin-top:6px">أنت</b><div class="sc2" style="color:#6fa0ff">'+A(B.me)+'</div><span class="sub">'+A(B.meC)+' صح</span></div></div>'+
  '<div class="card" style="margin-top:14px"><div class="row"><b style="font-size:17px">نقاط الرتبة</b><div class="sp"></div><b style="color:'+(delta>=0?'var(--gold)':'#9bb4ff')+';font-size:19px">'+pts+'</b></div>'+
  '<div class="bar" style="margin:10px 0"><i style="width:'+r2.into+'%"></i></div><div class="row sub" style="font-size:13px"><span>'+r1.name+'</span><div class="sp"></div><span>'+r2.name+' · '+SUBJ[subj].n+'</span></div>'+(bonus?'<div style="margin-top:8px;color:var(--gold);font-weight:700;font-size:14px">خلصت تحدي النهاردة! +٥٠ نقطة جايزة</div>':'')+'</div>'+
  '<div class="card row" style="margin-top:10px"><b style="font-size:17px">سلسلة الفوز</b><div class="sp"></div><b style="font-size:19px">'+A(S.winStreak)+' معارك</b></div>'+
  (wrongN?'<div class="btn2" data-review="1"><span>راجع '+A(wrongN)+' أسئلة غلطت فيها</span><div class="sp"></div><span class="go">راجع</span></div>':'')+
  '<button class="cta" data-again="1" style="margin-top:14px">ريماتش</button><button class="link" data-go="home" data-end="1">رجوع للرئيسية</button></div>';
  APP.innerHTML=html;
}
function review(){
  var h='<h2>الأسئلة اللي غلطت فيها</h2>';
  B.wrong.forEach(function(w){
    h+='<div class="rv"><div dir="auto">'+fmt(conv(w.q,B.subj),B.subj)+'</div>'+(w.mine?'<div class="b" dir="auto">إجابتك: '+fmt(conv(w.mine,B.subj),B.subj)+'</div>':'<div class="b">الوقت خلص</div>')+'<div class="a" dir="auto">الصح: '+fmt(conv(w.right,B.subj),B.subj)+'</div></div>';
  });
  h+='<div class="mbtns"><button class="p" id="mclose">تمام</button></div>';
  modal(h);$('#mclose').onclick=closeModal;
}
function leaveBattle(){
  clearInterval(timerH);clearTimeout(pendingTO);B=null;show('subj');
}
/* ---------- live multiplayer ---------- */
var HOST='maarek-battle-7k2x.abanob-gam0l.workers.dev';
function hostH(){return window.__HOST||HOST}
function wsBase(){var h=hostH();return (h.indexOf('localhost')===0||h.indexOf('127.')===0?'ws://':'wss://')+h}
function httpBase(){var h=hostH();return (h.indexOf('localhost')===0||h.indexOf('127.')===0?'http://':'https://')+h}
if(!S.pid){S.pid='p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36);save()}
var L=null,pingH=null;
var LSUB={arabic:'عربي',history:'تاريخ',english:'إنجليزي',math:'رياضة',mix:'متنوع'};
function hasAr(t){return /[\u0600-\u06FF]/.test(t)}
function isEn(t){return !hasAr(t)&&/[A-Za-z]/.test(t)}
function lfmt(t,subj){
  if(subj==='math'||(subj==='mix'&&/[=²³^√]|[0-9][سصعتكلمقن]|[سصعتكلمقن][²³^]/.test(t)))return fmtMath(t);
  return fmt(t,'x');
}
function uq(u){return (u&&u.length)?'&unit='+encodeURIComponent(u.join(',')):''}
function lclose(){
  clearInterval(pingH);clearInterval(timerH);clearTimeout(pendingTO);
  if(L){L.dead=true;clearTimeout(L.rt);if(L.ws){try{L.ws.onclose=null;L.ws.close()}catch(e){}}}
}
function lopen(url,onmsg,onfail){
  var ws;try{ws=new WebSocket(url)}catch(e){onfail('ctor');return null}
  var opened=false,tm=setTimeout(function(){if(!opened){try{ws.onclose=null;ws.close()}catch(e){}onfail('timeout')}},9000);
  ws.onopen=function(){opened=true;clearTimeout(tm)};
  ws.onmessage=function(ev){if(ev.data==='pong')return;var m=null;try{m=JSON.parse(ev.data)}catch(e){return}onmsg(m)};
  ws.onclose=function(){clearTimeout(tm);onfail(opened?'closed':'noconn')};
  ws.onerror=function(){};
  clearInterval(pingH);
  pingH=setInterval(function(){try{if(ws.readyState===1)ws.send('ping')}catch(e){}},20000);
  return ws;
}
function cantConnect(msg){
  lclose();L=null;B=null;
  show('subj');
  modal('<h2>مش قادرين نتصل</h2><div class="sub">'+(msg||'السيرفر مش متاح دلوقتي. جرب كمان شوية أو العب أوفلاين.')+'</div><div class="mbtns"><button class="p" id="goff">العب أوفلاين</button><button id="mcl">تمام</button></div>');
  $('#goff').onclick=function(){closeModal();startBattle('rnd')};
  $('#mcl').onclick=closeModal;
}
function startRandom(subj,units){
  subj=subj||'mix';
  lclose();
  L={mode:'rnd',subject:subj,units:units||[],dead:false,state:'wait'};
  var me=L;
  APP.className='warm';
  APP.innerHTML='<div class="screen"><div class="mm"><div class="chip">منافس حقيقي · '+LSUB[subj]+'</div><h1>بندور على منافس...</h1><div class="big" style="border:4px dashed var(--orange);background:rgba(107,52,7,.5);font-size:52px;font-weight:800">؟</div><div class="sub">مستني حد يدخل يلعب</div><button class="link" id="lcancel" style="margin-top:30px;font-size:18px">إلغاء</button></div></div>';
  $('#lcancel').onclick=function(){if(me.ws){try{me.ws.send('cancel')}catch(e){}}lclose();L=null;show('subj')};
  me.ws=lopen(wsBase()+'/ws/random?pid='+encodeURIComponent(S.pid)+'&name='+encodeURIComponent(S.name||'لاعب')+'&subject='+subj+uq(units),function(m){
    if(me.dead)return;
    if(m.t==='matched'){
      me.state='matched';
      try{me.ws.onclose=null;me.ws.close()}catch(e){}
      lroom(m.room,m.subject||subj,'rnd',me.units);
    }
  },function(why){if(me.dead||me.state==='matched')return;cantConnect()});
}
function lroom(code,subject,mode,units){
  lclose();
  L={units:units||[],mode:mode,code:code,subject:subject,dead:false,you:-1,players:[],i:-1,scores:[0,0],wrong:[],meC:0,state:'join',tries:0,ended:false,oppLeft:false};
  lconnect();
}
function lconnect(){
  var me=L;
  me.ws=lopen(wsBase()+'/ws/room/'+encodeURIComponent(me.code)+'?pid='+encodeURIComponent(S.pid)+'&name='+encodeURIComponent(S.name||'لاعب')+'&subject='+encodeURIComponent(me.subject)+uq(me.units),function(m){
    if(me.dead)return;me.tries=0;lmsg(m);
  },function(why){
    if(me.dead||me.ended)return;
    if(me.state==='join'&&me.you<0){cantConnect();return}
    me.tries++;
    if(me.tries>10){cantConnect('الاتصال قطع');return}
    lbanner('بنعيد الاتصال...');
    me.rt=setTimeout(function(){if(!me.dead)lconnect()},1500);
  });
}
function lbanner(t){
  var b=$('#lbn');
  if(!b){var d=document.createElement('div');d.id='lbn';d.className='lbn';document.body.appendChild(d);b=d}
  b.textContent=t;b.style.display=t?'block':'none';
}
function lmsg(m){
  lbanner('');
  if(m.t==='error'){
    if(m.code==='full'){var mc=L.mode;lclose();L=null;show('subj');modal('<h2>الغرفة مليانة</h2><div class="sub">فيها لاعبين اتنين خلاص</div><div class="mbtns"><button class="p" id="mcl">تمام</button></div>');$('#mcl').onclick=closeModal;return}
    cantConnect(m.code==='no_questions'?'مفيش أسئلة متاحة دلوقتي. جرب بعد شوية.':null);return;
  }
  if(m.t==='joined'){L.you=m.you;L.players=m.players||[];if(m.subject)L.subject=m.subject;if(!L.started)lobby();return}
  if(m.t==='players'){L.players=m.players||[];if(!L.started)lobby();return}
  if(m.t==='start'){L.started=true;L.players=m.players||L.players;L.qtime=m.qtime||15000;lvs(m.countdownMs||3000);return}
  if(m.t==='q'){lq(m);return}
  if(m.t==='opp_answered'){if(L.i===m.i){L.oppIn=true;var o=$('#ot');if(o&&!L.revealed)o.textContent=oppName()+' جاوب خلاص ✔'}return}
  if(m.t==='reveal'){lreveal(m);return}
  if(m.t==='end'){lend(m);return}
  if(m.t==='opp_left'){L.oppLeft=true;var o2=$('#ot');if(o2)o2.textContent=oppName()+' خرج من المعركة';var ob=$('#lq');lbanner2();return}
}
function lbanner2(){
  var b=$('#lbn');if(!b){lbanner(' ')}b=$('#lbn');
  b.innerHTML='المنافس خرج من المعركة <button id="lquit2" style="margin-right:10px;background:rgba(255,255,255,.2);border-radius:10px;padding:4px 12px;color:#fff;font-weight:800">اخرج</button>';b.style.display='block';
  $('#lquit2').onclick=function(){lbanner('');lleave()};
}
function oppName(){return (L.players[1-L.you]||'المنافس')}
function myName(){return S.name||'أنت'}
function lleave(){
  if(L&&L.ws){try{L.ws.send(L.state==='wait'?'cancel':JSON.stringify({t:'leave'}))}catch(e){}}
  lclose();L=null;B=null;lbanner('');show('subj');
}
function lobby(){
  var code=L.code,two=L.players.length>=2;
  APP.className='warm';
  var plist=L.players.map(function(n,pi){return '<div class="opp" style="margin-top:8px"><div class="avatar'+(pi===L.you?'':' o')+'">'+esc(ini(n))+'</div><span style="font-weight:700;font-size:17px">'+esc(n)+'</span></div>'}).join('');
  APP.innerHTML='<div class="screen"><div class="mm" style="justify-content:flex-start;padding-top:40px"><div class="chip">غرفة أصحاب · '+LSUB[L.subject]+'</div><h1 style="margin-top:18px">كود الغرفة</h1>'+
  '<div class="codebig" dir="ltr" id="lcode">'+code.split('').map(function(c){return '<i>'+esc(c)+'</i>'}).join('')+'</div>'+
  '<div class="sub" style="margin-top:10px">ابعت الكود لصاحبك عشان يدخل</div>'+
  '<button class="btn2" id="lcopy" style="justify-content:center;width:auto;padding:10px 28px">انسخ الكود</button>'+
  '<div style="width:100%;margin-top:18px">'+plist+'</div>'+
  '<div class="sub" style="margin-top:16px">'+(two?'الاتنين جوه، المعركة هتبدأ...':'مستنيين صاحبك يدخل...')+'</div>'+
  '<button class="link" id="lcancel" style="margin-top:20px;font-size:18px">إلغاء</button></div></div>';
  $('#lcancel').onclick=lleave;
  $('#lcopy').onclick=function(){
    var ok=false;try{var ta=document.createElement('textarea');ta.value=code;document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(e){}
    try{if(navigator.clipboard)navigator.clipboard.writeText(code)}catch(e){}
    toast('الكود اتنسخ')
  };
}
function lvs(ms){
  var me=L.you,opp=oppName();
  APP.className='warm';
  var secs=Math.max(1,Math.round(ms/1000));
  APP.innerHTML='<div class="screen"><div class="mm"><div class="chip">'+LSUB[L.subject]+' · أونلاين</div><div class="row" style="gap:6px"><div style="text-align:center"><div class="avatar" style="width:92px;height:92px;font-size:44px;margin:auto">'+esc(ini(myName()))+'</div><b style="display:block;margin-top:8px;font-size:19px">'+esc(myName())+'</b></div><div class="vs">VS</div><div style="text-align:center"><div class="avatar o" style="width:92px;height:92px;font-size:44px;margin:auto">'+esc(ini(opp))+'</div><b style="display:block;margin-top:8px;font-size:19px">'+esc(opp)+'</b><span class="tag">منافس حقيقي</span></div></div><div class="timer" id="cd" style="margin-top:20px;font-size:54px">'+A(secs)+'</div></div></div>';
  var t0=Date.now();clearInterval(timerH);
  timerH=setInterval(function(){var l=Math.ceil((ms-(Date.now()-t0))/1000);var e=$('#cd');if(e)e.textContent=A(Math.max(1,l))},200);
}
function lq(m){
  var again=(L.i===m.i&&L.picked>=0&&!L.revealed);
  L.i=m.i;L.qd=m;if(!again){L.picked=-1;L.locked=false}L.oppIn=false;L.revealed=false;L.t0=Date.now();L.left=m.ms;L.lim=L.qtime||15000;
  L.scores=m.scores||L.scores;
  var opp=oppName();
  var opts=m.opts.map(function(t,k){var en=isEn(t);return '<button class="opt'+(en?' l':'')+'" data-la="'+k+'"><span class="L">'+((en)?'ABCD':'أبجد').charAt(k)+'</span><span style="flex:1" dir="auto">'+lfmt(t,L.subject)+'</span></button>'}).join('');
  var en=isEn(m.text);
  APP.className='warm';
  APP.innerHTML='<div class="screen" id="lq">'+
  '<div class="row" style="padding-top:8px"><div class="tb"><div class="avatar" style="width:50px;height:50px">'+esc(ini(myName()))+'</div><div><div class="nm">أنت</div><div class="pt" id="sme" style="color:#6fa0ff">'+A(L.scores[L.you])+'</div></div></div>'+
  '<div class="sp"></div><div style="text-align:center"><div class="timer" id="tm">'+A(Math.ceil(m.ms/1000))+'</div><div class="sub" style="font-size:12px">ثانية</div></div><div class="sp"></div>'+
  '<div class="tb"><div style="text-align:left"><div class="nm">'+esc(opp)+'</div><div style="font-size:11px;color:rgba(255,255,255,.6);margin-top:-2px">منافس حقيقي</div><div class="pt" id="sop" style="color:var(--orange)">'+A(L.scores[1-L.you])+'</div></div><div class="avatar o" style="width:50px;height:50px">'+esc(ini(opp))+'</div></div></div>'+
  '<div class="bar" style="margin-top:12px"><i id="tb" style="width:'+Math.min(100,m.ms/L.lim*100)+'%;transition:none"></i></div>'+
  '<div class="row" style="margin-top:12px"><span class="pill">سؤال '+A(m.i+1)+' / '+A(m.total||10)+'</span><div class="sp"></div><span class="pill o">'+LSUB[L.subject]+'</span></div>'+
  '<div class="q'+(en?' l':'')+'" dir="auto"><div style="max-width:100%">'+lfmt(m.text,L.subject)+'</div></div>'+opts+
  '<div class="opp" id="opp"><div class="avatar o">'+esc(ini(opp))+'</div><span id="ot">'+esc(opp)+(L.oppLeft?' خرج من المعركة':' بيفكر...')+'</span></div></div>';
  if(again){document.querySelectorAll('.opt').forEach(function(b,i){if(i===L.picked)b.className+=' sel';else b.className+=' dim'});var o3=$('#ot');if(o3)o3.textContent='جاوبت ✔ مستنيين '+oppName()}
  clearInterval(timerH);
  timerH=setInterval(ltick,100);
}
function ltick(){
  if(!L||L.revealed)return;
  var left=Math.max(0,L.left-(Date.now()-L.t0));
  var tm=$('#tm'),tb=$('#tb');if(!tm)return;
  tm.textContent=A(Math.ceil(left/1000));tb.style.width=Math.min(100,left/L.lim*100)+'%';
  if(left<=5000)tm.style.color='var(--red)';
}
function lanswer(k){
  if(!L||L.locked||L.revealed||L.i<0)return;
  L.locked=true;L.picked=k;
  try{L.ws.send(JSON.stringify({t:'answer',i:L.i,c:k}))}catch(e){}
  document.querySelectorAll('.opt').forEach(function(b,i){if(i===k)b.className+=' sel';else b.className+=' dim'});
  var o=$('#ot');if(o)o.textContent='جاوبت ✔ مستنيين '+oppName();
}
function lreveal(m){
  if(!L||L.i!==m.i)return;
  L.revealed=true;clearInterval(timerH);L.scores=m.scores||L.scores;
  var me=L.you,mine=(m.picks||[])[me],opp=(m.picks||[])[1-me],cor=m.correct;
  document.querySelectorAll('.opt').forEach(function(b,i){
    if(i===cor)b.className=b.className.replace(' sel','').replace(' dim','')+' right';
    else if(i===mine)b.className=b.className.replace(' sel','').replace(' dim','')+' wrong';
    else if(b.className.indexOf('dim')<0)b.className+=' dim';
  });
  if(mine===cor)L.meC++;else L.wrong.push({q:L.qd.text,mine:(mine>=0&&mine!=null)?L.qd.opts[mine]:null,right:L.qd.opts[cor]});
  var g=(m.gained||[])[me]||0;
  var s1=$('#sme'),s2=$('#sop');if(s1)s1.textContent=A(L.scores[me]);if(s2)s2.textContent=A(L.scores[1-me]);
  var o=$('#ot');if(o){var on=oppName();o.textContent=on+(opp===cor?' جاوب صح ✔':(opp==null||opp<0)?' ما جاوبش':' جاوب غلط ✖')+(g?'  ·  إنت +'+A(g):'')}
}
function lend(m){
  if(!L)return;
  var me=L.you;L.ended=true;clearInterval(timerH);clearInterval(pingH);
  var sc=m.scores||L.scores,mine=sc[me],oth=sc[1-me],w=m.winner;
  var res=w===-1?'d':(w===me?'w':'l');
  S.battles++;maybeAd();
  if(res==='w'){S.wins++;S.winStreak++;if(S.winStreak>S.bestStreak)S.bestStreak=S.winStreak;touchDay();S.daily.w++}else if(res==='l')S.winStreak=0;
  S.hist.unshift({s:'mx',me:mine,op:oth,r:res});S.hist=S.hist.slice(0,30);save();
  B={wrong:L.wrong,subj:L.subject==='mix'||!SMAPR[L.subject]?'x':SMAPR[L.subject],live:true};
  var opp=oppName(),mode=L.mode;
  var title=res==='w'?'كسبت!':res==='l'?'خسرت المرة دي':'تعادل!';
  var tcol=res==='w'?'var(--orange)':res==='l'?'#9bb4ff':'var(--gold)';
  var wrongN=L.wrong.length;
  APP.className='warm';
  APP.innerHTML='<div class="screen"><div style="text-align:center;margin-top:6px">'+I.trophyBig+'<h1 style="font-size:44px;margin-top:8px;color:'+tcol+'">'+title+'</h1><div class="sub" style="margin-top:6px">معركة أونلاين · '+LSUB[L.subject]+(L.oppLeft?' · المنافس خرج':'')+'</div></div>'+
  '<div class="row" style="gap:6px;margin-top:16px;align-items:stretch">'+
  '<div class="rescard o"><div class="avatar o" style="margin:auto">'+esc(ini(opp))+'</div><b style="display:block;margin-top:6px">'+esc(opp)+'</b><div class="sc2" style="color:var(--orange)">'+A(oth)+'</div></div>'+
  '<div class="vs" style="font-size:30px;margin:0 4px;align-self:center">VS</div>'+
  '<div class="rescard"><div class="avatar" style="margin:auto">'+esc(ini(myName()))+'</div><b style="display:block;margin-top:6px">أنت</b><div class="sc2" style="color:#6fa0ff">'+A(mine)+'</div><span class="sub">'+A(L.meC)+' صح</span></div></div>'+
  '<div class="card row" style="margin-top:14px"><b style="font-size:17px">سلسلة الفوز</b><div class="sp"></div><b style="font-size:19px">'+A(S.winStreak)+' معارك</b></div>'+
  (wrongN?'<div class="btn2" data-review="1"><span>راجع '+A(wrongN)+' أسئلة غلطت فيها</span><div class="sp"></div><span class="go">راجع</span></div>':'')+
  (mode==='rnd'?'<button class="cta" id="lagain" style="margin-top:14px">ماتش تاني</button>':'')+
  '<button class="link" id="lhome">رجوع للرئيسية</button></div>';
  var ag=$('#lagain');if(ag)ag.onclick=function(){var sj=L.subject,un=L.units;lclose();L=null;startRandom(sj,un)};
  $('#lhome').onclick=function(){lclose();L=null;B=null;show('home')};
}
var SMAPR={arabic:'ar',history:'hi',english:'en',math:'ma'};
var K2L={ar:'arabic',hi:'history',en:'english',ma:'math',rnd:'mix'};
function pickUnits(k,cb){
  S.units=S.units||{};var sel=(S.units[k]||[]).slice();
  var us=UNITS[k];
  modal('<h2>'+SUBJ[k].n+'</h2><div class="sub">اختار الوحدة اللي عايز تتسأل فيها</div><div class="uchips"><button class="uc'+(sel.length===0?' on':'')+'" data-u="__all">كل المنهج</button>'+us.map(function(u,ix){var h=(u.g&&(ix===0||us[ix-1].g!==u.g))?'<div class="ug">'+esc(u.g)+'</div>':'';return h+'<button class="uc'+(sel.indexOf(u.id)>=0?' on':'')+'" data-u="'+u.id+'" dir="auto">'+esc(u.n)+'</button>'}).join('')+'</div><div class="mbtns"><button class="p" id="ugo">ابدأ</button><button id="ucl">إلغاء</button></div>');
  var bs=[].slice.call(document.querySelectorAll('#modal [data-u]'));
  function paint(){bs.forEach(function(x){var id=x.dataset.u;x.classList.toggle('on',id==='__all'?sel.length===0:sel.indexOf(id)>=0)})}
  bs.forEach(function(b){b.onclick=function(e){
    if(e&&e.stopPropagation)e.stopPropagation();
    var id=b.dataset.u;if(id==='__all')sel=[];else{var i=sel.indexOf(id);if(i>=0)sel.splice(i,1);else sel.push(id)}paint()}});
  $('#ucl').onclick=closeModal;
  $('#ugo').onclick=function(){S.units[k]=sel.slice();save();closeModal();var tags=[];us.forEach(function(u){if(sel.indexOf(u.id)>=0)tags=tags.concat(u.t)});cb(tags)};
}
function playChoice(key){
  var nm=key==='rnd'?'مادة عشوائية':SUBJ[key].n;
  modal('<h2>'+nm+'</h2><div class="sub">تلعب ضد مين؟</div><div class="mbtns" style="flex-direction:column"><button class="p" id="pl">منافس حقيقي · لايف</button><button id="po">تدريب أوفلاين</button><button id="mcl" style="background:none;font-size:15px;color:rgba(255,255,255,.6)">إلغاء</button></div>');
  $('#mcl').onclick=closeModal;
  function withU(fn){if(key!=='rnd'&&UNITS[key]&&UNITS[key].length)pickUnits(key,fn);else{closeModal();fn([])}}
  $('#pl').onclick=function(){withU(function(u){startRandom(K2L[key],u)})};
  $('#po').onclick=function(){withU(function(u){startBattle(key,u)})};
}
function liveMenu(){
  modal('<h2>غرفة أصحاب</h2><div class="sub">العب ضد صاحبك بكود</div><div class="mbtns" style="flex-direction:column"><button class="p" id="rmk">اعمل غرفة جديدة</button><button id="rjn">عندي كود</button><button id="mcl" style="background:none;font-size:15px;color:rgba(255,255,255,.6)">إلغاء</button></div>');
  $('#mcl').onclick=closeModal;
  $('#rmk').onclick=function(){
    modal('<h2>اختار المادة</h2><div class="mbtns" style="flex-direction:column">'+['mix','arabic','history','english','math'].map(function(k){return '<button data-ms="'+k+'"'+(k==='mix'?' class="p"':'')+'>'+LSUB[k]+'</button>'}).join('')+'<button id="mcl2" style="background:none;font-size:15px;color:rgba(255,255,255,.6)">إلغاء</button></div>');
    $('#mcl2').onclick=closeModal;
    document.querySelectorAll('[data-ms]').forEach(function(b){b.onclick=function(){var ms=b.dataset.ms,k=SMAPR[ms];if(k&&UNITS[k]&&UNITS[k].length)pickUnits(k,function(u){makeRoom(ms,u)});else makeRoom(ms,[])}});
  };
  $('#rjn').onclick=function(){
    modal('<h2>ادخل الكود</h2><input id="rcode" class="nm" dir="ltr" maxlength="5" placeholder="AB3XK" style="letter-spacing:8px;text-transform:uppercase"><div class="mbtns"><button class="p" id="rgo">ادخل</button><button id="mcl3">إلغاء</button></div>');
    var inp=$('#rcode');setTimeout(function(){inp.focus()},200);
    function go(){var c=inp.value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==5){toast('الكود 5 حروف أو أرقام');return}closeModal();lroom(c,'mix','room')}
    $('#rgo').onclick=go;inp.onkeydown=function(e){if(e.keyCode===13)go()};$('#mcl3').onclick=closeModal;
  };
}
function makeRoom(subject,units){
  closeModal();
  modal('<h2>بنجهز الغرفة...</h2>');
  var done=false,x=new XMLHttpRequest(),t=setTimeout(function(){if(!done){done=true;try{x.abort()}catch(e){}closeModal();cantConnect()}},9000);
  x.onreadystatechange=function(){
    if(x.readyState!==4||done)return;done=true;clearTimeout(t);closeModal();
    var code=null;try{code=JSON.parse(x.responseText).code}catch(e){}
    if(x.status===200&&code)lroom(code,subject,'room',units);else cantConnect();
  };
  try{x.open('GET',httpBase()+'/api/new');x.send()}catch(e){done=true;clearTimeout(t);closeModal();cantConnect()}
}
/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var t=e.target;
  while(t&&t!==document&&!t.dataset)t=t.parentNode;
  var el=e.target.closest?e.target.closest('[data-go],[data-play],[data-a],[data-la],[data-live],[data-room],[data-review],[data-again],[data-rename],[data-logout],[data-login],[data-settings],[data-chkupd],[data-admrf],[data-block],[data-unblock],[data-blkok],[data-warn],[data-warnok]'):null;
  if(!el)return;
  var d=el.dataset;
  if(d.a!==undefined){answer(parseInt(d.a,10));return}
  if(d.la!==undefined){lanswer(parseInt(d.la,10));return}
  if(d.live){startRandom('mix');return}
  if(d.play){playChoice(d.play);return}
  if(d.room){liveMenu();return}
  if(d.review){review();return}
  if(d.again){startBattle(B.key,B.units);return}
  if(d.rename){askName();return}
  if(d.logout){logout();return}
  if(d.login){authMode='login';authScreen();return}
  if(d.settings){show('settings');return}
  if(d.chkupd){manualCheck();return}
  if(d.admrf!==undefined){adminFetch();return}
  if(d.block!==undefined){confirmBlock(d.block);return}
  if(d.unblock!==undefined){adminAct('unblock',d.unblock);return}
  if(d.blkok!==undefined){closeModal();if(pendBlock)adminAct('block',pendBlock);return}
  if(d.warn!==undefined){confirmWarn(d.warn);return}
  if(d.warnok!==undefined){closeModal();if(pendBlock)adminAct('warn',pendBlock);return}
  if(d.go){B=null;if(L){lclose();L=null}show(d.go)}
});
window.onBack=function(){
  if($('#modal').innerHTML){if(!$('#nmok'))closeModal();return true}
  if(L&&!L.ended){
    modal('<h2>تسيب المعركة؟</h2><div class="sub">المنافس هيكمل من غيرك</div><div class="mbtns"><button id="stay" class="p">كمّل</button><button id="quit">اخرج</button></div>');
    $('#stay').onclick=closeModal;$('#quit').onclick=function(){closeModal();lleave()};return true;
  }
  if(L&&L.ended){lclose();L=null;B=null;show('home');return true}
  var inBattle=B&&!B.done&&APP.querySelector('.opt,.mm');
  if(inBattle){
    B.locked=true;var pauseAt=Date.now();
    modal('<h2>تسيب المعركة؟</h2><div class="sub">مش هتتحسب نقاط</div><div class="mbtns"><button id="stay" class="p">كمّل</button><button id="quit">اخرج</button></div>');
    $('#stay').onclick=function(){closeModal();if(B){B.t0+=Date.now()-pauseAt;B.locked=false}};
    $('#quit').onclick=function(){closeModal();leaveBattle()};
    return true;
  }
  if(APP.querySelector('[data-again]')){B=null;show('home');return true}
  if(cur!=='home'){show('home');return true}
  return false;
};
/* ---------- app update check ---------- */
var UPD_URL='https://raw.githubusercontent.com/maarek-thanaweya/maarek-app/main/latest.json';
var VC=(function(){var m=/[?&]vc=(\d+)/.exec(location.search||'');return window.__VC||(m?parseInt(m[1],10):0)})();
var UPD=null;
function checkUpdate(){
  if(!VC)return;
  getJ2(window.__UPD||UPD_URL,6000,function(j){
    if(!j||typeof j.versionCode!=='number'||j.versionCode<=VC)return;
    if(!j.apk&&!j.page)return;
    UPD=j;maybeShowUpdate();
  });
}
function getJ2(u,ms,cb){
  var done=false,x=new XMLHttpRequest();
  var t=setTimeout(function(){if(!done){done=true;try{x.abort()}catch(e){}cb(null)}},ms);
  x.onreadystatechange=function(){if(x.readyState!==4||done)return;done=true;clearTimeout(t);if(x.status===200){try{cb(JSON.parse(x.responseText))}catch(e){cb(null)}}else cb(null)};
  try{x.open('GET',u);x.send()}catch(e){done=true;clearTimeout(t);cb(null)}
}

function manualCheck(){
  var r=$('#chkres'),b=$('#chkbtn');if(!r||!b)return;
  function say(t,ok){r.style.display='block';r.style.color=ok===1?'#5be3a0':(ok===2?'#ffb347':'');r.textContent=t}
  b.disabled=true;say('بنشوف...',0);
  getJ2((window.__UPD||UPD_URL)+((window.__UPD||'').length?'':'?t='+Date.now()),8000,function(j){
    b.disabled=false;
    if(!j||typeof j.versionCode!=='number'){say('مقدرناش نتأكد دلوقتي، اتأكد إن النت شغال وجرب تاني',0);return}
    if(j.versionCode>VC){
      UPD=j;UPD.shown=false;
      say('فيه نسخة جديدة'+(j.versionName?' ('+A(j.versionName)+')':''),2);
      var u=j.apk||j.page;
      if(u){r.insertAdjacentHTML('beforeend','<div><button class="chk" id="chkgo" style="margin-top:8px">نزّل النسخة</button></div>');$('#chkgo').onclick=function(){try{if(window.AndroidApp&&AndroidApp.open)AndroidApp.open(u);else window.open(u,'_blank')}catch(e){}}}
    }else say('انت على آخر نسخة ✓ ('+A(VER)+')',1);
  });
}
function maybeShowUpdate(){
  if(!UPD||UPD.shown||cur!=='home'||B||L||$('#modal').innerHTML)return;
  UPD.shown=true;
  var nm=UPD.versionName?'<div class="sub" style="margin-top:6px" dir="ltr">'+esc('v'+UPD.versionName)+'</div>':'';
  modal('<h2>فيه نسخة جديدة</h2>'+nm+'<div class="sub" style="margin-top:8px">'+esc(UPD.notes||'نزّل النسخة الجديدة عشان تاخد التحديثات والأسئلة الجديدة')+'</div><div class="mbtns"><button class="p" id="updgo">نزّل النسخة</button><button id="updlater">بعدين</button></div>');
  $('#updgo').onclick=function(){closeModal();var u=UPD.apk||UPD.page;try{if(window.AndroidApp&&AndroidApp.open)AndroidApp.open(u);else window.open(u,'_blank')}catch(e){}};
  $('#updlater').onclick=closeModal;
}
/* ---------- background / resume ---------- */
var hiddenAt=0;
function bgChange(hidden){
  if(hidden){if(!hiddenAt)hiddenAt=Date.now();return}
  var gone=hiddenAt?Date.now()-hiddenAt:0;hiddenAt=0;
  if(B&&!B.live&&!B.locked&&B.t0&&gone>0&&!L){B.t0+=gone}
  if(L&&!L.ended&&!L.dead&&L.ws&&L.ws.readyState!==1&&L.state!=='wait'&&L.state!=='matched'&&L.you>=0){L.tries=0;clearTimeout(L.rt);lbanner('بنعيد الاتصال...');lconnect()}
}
window.__bg=bgChange;
document.addEventListener('visibilitychange',function(){bgChange(document.hidden)});

/* ---------- boot ---------- */
var qs=location.search||'';
window.__dbg={checkUpdate:checkUpdate,pickUnits:pickUnits,UNITS:UNITS,playChoice:playChoice,get L(){return L},startRandom:startRandom,liveMenu:liveMenu,makeRoom:makeRoom,lroom:lroom,ONL:ONL,syncOnline:syncOnline,fmt:fmt,get S(){return S},show:show,startBattle:startBattle,answer:answer,showQ:showQ,get B(){return B},finish:finish,review:review,authScreen:authScreen,enterWith:enterWith,guestMode:guestMode,logout:logout,get SES(){return SES},authReq:authReq};
if(!SES&&!GUEST){authScreen()}
else{
  touchDay();
  if(SES){
    S.name=SES.admin?'BOSS':SES.user;saveLocal();
    pullState(function(j){
      if(j&&j.state&&(j.updatedAt||0)>stateAt()){
        S=j.state;S.name=SES.admin?'BOSS':SES.user;setStateAt(j.updatedAt||Date.now());saveLocal();show(cur);
      }
      if(j&&j.warned)setTimeout(warnDialog,900);
    });
  }
  show(SES&&SES.admin?'admin':'home');
  if(!SES&&!S.name)askName(true);
}
setTimeout(function(){window.__synced=1;syncOnline()},800);
setTimeout(checkUpdate,2500);
})();
