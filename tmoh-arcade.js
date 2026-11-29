/* TMOH Game Hub — self-contained reward UI overlay for tmoh_5.
   Does not modify the app's data schema, other pages, cloud auth or test questions.
   Each HTML5 game is locally included, so no third-party publisher approval is necessary. */
(() => {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof PAGES === 'undefined') return;
  /* These games are authored and shipped with Tmoh. No external gaming service,
     account, third-party scripts or ad integration is required. */
  const H = [
    {id:'maze',title:'Crystal Labyrinth 3D',ar:'متاهة الكريستال ثلاثية الأبعاد',type:'adventure',label:'مغامرات 3D',tag:'FIRST PERSON 3D',icon:'💎',short:'استكشف ممرات ثلاثية الأبعاد من منظور اللاعب، اجمع البلورات واعثر على المخرج في ثلاث مراحل.',hint:'الأسهم أو أزرار اللمس للحركة والدوران',tier:0},
    {id:'racer',title:'Neon Racer',ar:'نيون ريس — سباق الشوارع',type:'racing',label:'سباق السيارات',tag:'NEON RACING',icon:'🏎️',short:'سباق طريق كامل: حركة وتحكم وسرعات ومنافسين واصطدامات وخط نهاية.',hint:'الأسهم أو أزرار اللمس — تحكم بالسرعة والتوجيه',tier:0},
    {id:'football',title:'Soccer Arena',ar:'أبطال الكرة — المباراة',type:'football',label:'كرة القدم',tag:'FOOTBALL MATCH',icon:'⚽',short:'مباراة فعلية بملاعب ولاعبين وخصوم وحارس، تحكم بالجري والتسديد.',hint:'حرّك اللاعب بالأسهم وسدد بالمسافة، أو استخدم اللمس',tier:0},
    {id:'space',title:'Galaxy Defender',ar:'حارس المجرّة',type:'adventure',label:'المغامرات والفضاء',tag:'SPACE ACTION',icon:'🚀',short:'معارك فضائية وموجات أعداء وأسلحة ليزر وتحديات متصاعدة.',hint:'وجّه السفينة لتفادي الأعداء وحقق أعلى نتيجة',tier:0},
    {id:'rhythm',title:'Rhythm Beat',ar:'نبض الإيقاع',type:'music',label:'الموسيقى',tag:'MUSIC RHYTHM',icon:'🎹',short:'مسارات إيقاع موسيقي ومجموعات كومبو وتحكم باللمس أو لوحة المفاتيح.',hint:'اضغط F G H J مع وصول النغمات للخط',tier:0},
    {id:'painting',title:'Color Studio',ar:'مرسم طموح',type:'art',label:'الرسم والتلوين',tag:'CREATIVE ART',icon:'🎨',short:'مرسم كامل بألوان وفرش وأحجام وحفظ الصور على الجهاز.',hint:'اختار اللون وارسم بإصبعك أو بالماوس',tier:0},
    {id:'memory',title:'Memory Quest',ar:'رحلة الذاكرة',type:'puzzle',label:'الذاكرة',tag:'MEMORY QUEST',icon:'🧠',short:'بطاقات متحركة ومراحل متدرجة وتحديات مطابقة وتسجيل النتائج.',hint:'اكشف زوجين متشابهين عشان تتقدم',tier:0},
    {id:'fusion',title:'Fusion 2048',ar:'فيوجن 2048',type:'puzzle',label:'التفكير والمنطق',tag:'PUZZLE 2048',icon:'🧩',short:'لعبة استراتيجية لتحريك الأرقام ودمجها حتى الوصول إلى 2048.',hint:'الأسهم على الكمبيوتر أو اللمس لدمج الأرقام',tier:0}
  ];
  const cats=[['all','كل الألعاب','✦'],['football','كرة القدم','⚽'],['racing','السيارات','🏎️'],['adventure','المغامرات','🚀'],['art','الفن','🎨'],['puzzle','الألغاز','🧠'],['music','الموسيقى','🎵']];
  const safe=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const lookup=id=>H.find(g=>g.id===id);
  const student=()=>typeof d!=='undefined'?d:null;
  const now=()=>Date.now();
  const studyMs=()=>{const p=student();return (Array.isArray(p?.sessions)?p.sessions:[]).reduce((v,s)=>v+Math.max(0,Number(s?.ms)||0),0)};
  const hobbyKey=()=>{const p=student();const s=String(p?.hobby||'').trim();if(/كورة|كره|كرة|football|soccer|قدم/i.test(s))return 'football';if(/سباق|سيار|race|car/i.test(s))return 'racing';if(/سلة|basket/i.test(s))return 'football';if(/رسم|تلوين|تصميم|فنون|تصوير|كاميرا|photo|art|draw/i.test(s))return 'art';if(/موسيقى|غنا|music|rhythm|إيقاع/i.test(s))return 'music';if(/مغامرة|ألعاب|قـفز|game|adventure/i.test(s))return 'adventure';if(/قراءة|كتب|كتابة|لغات|reading|book|word/i.test(s))return 'puzzle';if(/علوم|علم|science|experiment/i.test(s))return 'adventure';if(/برمج|ذكاء|لغز|منطق|puzzle|code/i.test(s))return 'puzzle';return 'all'};
  const XP_TIERS=[0,25,65];
  const points=()=>{try{return typeof xp==='function'?Math.max(0,Number(xp())||0):0}catch{return 0}};
  let launching=false;
  let currentCat='recommended';
  function state(){
    const p=student();if(!p)return null;
    let s=p.tmohGameHub;
    if(!s||typeof s!=='object'||Array.isArray(s))s=p.tmohGameHub={v:1,baseMs:0,spent:0,fav:[],history:[],active:null};
    if(!Array.isArray(s.fav))s.fav=[];
    if(!Array.isArray(s.history))s.history=[];
    if(!Number.isFinite(s.baseMs))s.baseMs=0;
    if(s.v!==26){s.v=26;s.baseMs=0;s.active=null;persist()}
    if(!Number.isFinite(s.spent))s.spent=0;
    // Old external game sessions are preserved in history but cannot resume as local games.
    if(s.active && !lookup(s.active.id)) s.active=null;
    if(!s.bests||typeof s.bests!=='object')s.bests={};
    return s;
  }
  function persist(){if(typeof save==='function')save()}
  function tickets(s){return Math.max(0,1+Math.floor(Math.max(0,studyMs()-s.baseMs)/1500000)-s.spent)};
  function earned(s){return 1+Math.floor(Math.max(0,studyMs()-s.baseMs)/1500000)};
  const gameURL=g=>'tmoh-games.html?game='+encodeURIComponent(g.id);
  function isUnlocked(g){return points()>=XP_TIERS[g.tier]}
  function remaining(s){return s?.active?Math.max(0,s.active.endsAt-now()):0}
  function expire(s){if(s?.active&&remaining(s)<=0){s.active=null;persist()}}
  function timeFmt(ms){const v=Math.ceil(Math.max(0,ms)/1000);return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')}
  const medal=icon=>`<span class="tgp-medal" aria-hidden="true">${icon}</span>`;
  function tile(g,s){
    const locked=!isUnlocked(g),fav=s.fav.includes(g.id),played=s.history.some(x=>x.id===g.id);
    return `<article class="tgp-game" data-tgp-game="${g.id}">
      <div class="tgp-cover tgp-${g.type}"><img class="tgp-thumb" src="tmoh-thumb-${g.id}.jpg" alt="" loading="lazy"><span class="tgp-cover-type">${g.tag}</span><span class="tgp-main-icon" aria-hidden="true">${g.icon}</span><div class="tgp-cover-strip">${g.type==='football'?'◈ ◈ ◈':'✦ ✦ ✦'}</div><span class="tgp-cover-foot">TMOH / GAME ARENA</span></div>
      <div class="tgp-info"><div class="tgp-titlebar"><div><span class="tgp-category">${safe(g.label)}</span><h3>${safe(g.ar)}</h3></div><button type="button" class="tgp-fav ${fav?'is-active':''}" data-tgp-fav="${g.id}" aria-label="${fav?'إزالة المفضلة':'إضافة للمفضلة'}" title="المفضلة">${fav?'♥':'♡'}</button></div>
        <p>${safe(g.short)}</p><div class="tgp-game-bottom"><span class="tgp-micro">${played?'✓ لعبتها':'✧ شغالة داخل طموح'} · ${safe(g.title)}</span><button type="button" class="tgp-cta" data-tgp-open="${g.id}" ${locked?'disabled':''}>${locked?'🔒 '+XP_TIERS[g.tier]+' نقطة':'🎮 العب الآن ←'}</button></div></div></article>`;
  }
  function filtered(){const match=hobbyKey();return currentCat==='recommended'?(match==='all'?H:H.filter(g=>g.type===match).concat(H.filter(g=>g.type!==match))):currentCat==='all'?H:H.filter(g=>g.type===currentCat)}
  function gallery(s){
    const score=points(),avail=tickets(s),hobby=hobbyKey(),hrs=(studyMs()/36e5).toFixed(1),nxt=Math.max(0,1500000-((studyMs()-s.baseMs)%1500000));
    return `<div class="tgp" dir="rtl"><div class="tgp-topline"><span class="tgp-logo-dot">✦</span><span>TMОH • REWARD EXPERIENCE</span><span class="tgp-topline-right">🎮 عالم الألعاب</span></div>
      <section class="tgp-hero"><div class="tgp-hero-copy"><span class="tgp-kicker">✨ إنجازك يفتح عالمًا جديدًا</span><h1>ذاكرت بجد؟<br><em>المكافأة تستاهلك.</em></h1><p>ثماني ألعاب تفاعلية بتشتغل هنا في طموح — من غير تحويل لأي موقع ولا إعلانات منصات الألعاب.</p><div class="tgp-hero-actions"><button type="button" data-tgp-filter="recommended" class="tgp-main-btn">استكشف ألعابك <span>↖</span></button><button type="button" data-go="focus" class="tgp-outline-btn">ارجع للمذاكرة</button></div></div>
      <div class="tgp-stage" aria-hidden="true"><span class="tgp-stage-glow"></span><span class="tgp-stage-ring ring1"></span><span class="tgp-stage-ring ring2"></span><span class="tgp-stage-pad"></span><span class="tgp-stage-icon">🎮</span><span class="tgp-stage-spark s1">✦</span><span class="tgp-stage-spark s2">✧</span><span class="tgp-stage-spark s3">★</span></div></section>
      <div class="tgp-stats"><div class="tgp-stat"><span>🎟️</span><div><strong>${avail}</strong><small>تذاكر لعب متاحة</small></div></div><div class="tgp-stat"><span>⚡</span><div><strong>${Math.floor(score)}</strong><small>نقاط إنجازك</small></div></div><div class="tgp-stat"><span>⏱</span><div><strong>${hrs}</strong><small>ساعات مذاكرتك</small></div></div><div class="tgp-stat"><span>🏆</span><div><strong>${s.history.length}</strong><small>جولات بدأت</small></div></div></div>
      <div class="tgp-progress"><div><b>⏱️ ازاي تفتح لعبة تانية؟</b><span>كل 25 دقيقة مذاكرة محفوظة = تذكرة لعب جديدة (10 دقائق). ${avail?'عندك تذكرة جاهزة!':'فاضل '+Math.ceil(nxt/60000)+' دقيقة للمكافأة الجاية.'}</span></div><div class="tgp-progress-track"><span style="width:${Math.min(100,Math.max(0,((1500000-nxt)/1500000)*100))}%"></span></div></div>
      <div class="tgp-section-head"><div><span class="tgp-eyebrow">YOUR PLAYGROUND / 01</span><h2>اكتشف <em>عالم الألعاب</em></h2><p>${hobby==='all'?'أفضل ألعاب من كل الأنواع، اختار اللي بتحبه.':'رشحنا لك ألعاب مناسبة لهوايتك أولًا، وتقدر تستكشف باقي الألعاب.'}</p></div><span class="tgp-count">${H.length} ألعاب قابلة للعب</span></div>
      <div class="tgp-tabs" role="group" aria-label="تصنيف الألعاب"><button type="button" data-tgp-filter="recommended" class="${currentCat==='recommended'?'active':''}">⭐ مناسب لهوايتي</button>${cats.map(c=>`<button type="button" class="${currentCat===c[0]?'active':''}" data-tgp-filter="${c[0]}">${c[2]} ${c[1]}</button>`).join('')}</div>
      <div class="tgp-grid">${filtered().map(g=>tile(g,s)).join('')}</div>
      <div class="tgp-footer-note"><span>🛡️</span><div><b>مكافأة ذكية مش تضييع وقت</b><p>الألعاب موجودة في ملفات طموح نفسها، من غير حسابات ألعاب خارجية أو إعلانات. وقت المكافأة محدود، وأسئلة الدروس تظل في قسم المذاكرة فقط.</p></div></div></div>`;
  }
  function player(s){
    const g=lookup(s.active?.id);if(!g)return gallery(s);
    const url=gameURL(g)+"&profile="+encodeURIComponent(student().id)+"&token="+encodeURIComponent(s.active.token||"");
    return `<div class="tgp" dir="rtl"><div class="tgp-topline"><span class="tgp-logo-dot">✦</span><span>TMOH • GAME ARENA</span><span class="tgp-topline-right">${safe(g.ar)}</span></div>
       <section class="tgp-playing"><div class="tgp-playtop"><div><span class="tgp-kicker">🎮 جولة مكافأة · ${safe(g.label)}</span><h1>${safe(g.ar)} <small>${safe(g.title)}</small></h1></div><div class="tgp-stopwatch">⏳ <strong id="tgpTime">${timeFmt(remaining(s))}</strong></div></div>
       <div class="tgp-playnotice">🎮 اللعبة شغالة من ملفات طموح نفسها، ومفيش تحويل لمواقع خارجية. وقت الاستراحة بيتحسب تلقائيًا.</div>
       <div class="tgp-playbox" id="tgpPlaybox"><iframe id="tgpFrame" src="${safe(url)}" title="${safe(g.title)}" allow="fullscreen; autoplay" allowfullscreen loading="eager"></iframe></div>
       <div class="tgp-playfooter"><div>🎯 ${safe(g.hint)}<br><small>النقاط الأعلى بتتسجل في طموح، وباقي بيانات الطالب محفوظة زي ما هي.</small></div><div><button type="button" class="tgp-outline-btn" data-tgp-retry>↻ إعادة تحميل اللعبة</button><button type="button" class="tgp-outline-btn" data-tgp-fullscreen>⛶ ملء الشاشة</button><button type="button" class="tgp-main-btn" data-tgp-done>إنهاء المكافأة</button></div></div></section></div>`;
  }
  const show=()=>{const p=student();if(!p)return '<div class="tgp">سجّل دخولك لتظهر المكافآت.</div>';const s=state();expire(s);return s.active?player(s):gallery(s)};
  function refresh(){if(typeof render==='function'&&typeof page!=='undefined'&&page==='rewards')render('rewards')}
  async function started(g){const p=student(),s=state();if(!s||!isUnlocked(g)||launching)return;expire(s);if(s.active)return;if(p.timer?.since){msg('أوقف واحفظ جلسة المذاكرة قبل اللعب');return}if(!tickets(s)){msg('ذاكر 25 دقيقة واحفظ الجلسة عشان تكسب تذكرة جديدة 💜');return}
    launching=true;try {
      // A GET can be served by the existing offline PWA cache.
      const r=await fetch('tmoh-games.html',{cache:'no-store'});if(!r.ok||!(await r.text()).includes('TMOH_V26_GAME_GATE'))throw Error('Missing game file');
      if(student()!==p||page!=='rewards'||s.active||!tickets(s)||p.timer?.since)return;
      s.spent++;s.active={id:g.id,startedAt:now(),endsAt:now()+600000,token:crypto.randomUUID?crypto.randomUUID():String(now())+Math.random()};s.history.unshift({id:g.id,at:new Date().toISOString(),type:'launched'});s.history=s.history.slice(0,100);persist();refresh();
    }catch(e){msg('تعذر تحميل اللعبة؛ لم تُخصم تذكرتك. حدّث الصفحة وحاول مرة أخرى.')}finally{launching=false;}
  }
  function click(ev){const b=ev.target.closest('[data-tgp-filter],[data-tgp-fav],[data-tgp-open],[data-tgp-done],[data-tgp-fullscreen],[data-tgp-retry]');if(!b||typeof page==='undefined'||page!=='rewards'||!student())return;ev.preventDefault();ev.stopPropagation();const s=state();
    if(b.hasAttribute('data-tgp-fullscreen')){const el=document.getElementById('tgpPlaybox');if(el?.requestFullscreen)el.requestFullscreen().catch(()=>{if(typeof msg==='function')msg('الجهاز لا يدعم ملء الشاشة هنا')});return}
    if(b.hasAttribute('data-tgp-retry')){const frame=document.getElementById('tgpFrame');if(frame)frame.src=frame.src;return}
    if(b.dataset.tgpFilter){currentCat=b.dataset.tgpFilter;refresh();return}
    if(b.dataset.tgpFav){const id=b.dataset.tgpFav;if(!lookup(id))return;s.fav=s.fav.includes(id)?s.fav.filter(x=>x!==id):s.fav.concat(id);persist();refresh();return}
    if(b.dataset.tgpOpen){const g=lookup(b.dataset.tgpOpen);if(g)started(g);return}
    if(b.hasAttribute('data-tgp-done')){s.active=null;persist();refresh()}
  }
  const root=document.getElementById('content');if(root)root.addEventListener('click',click);
  let tick=null;
  tick=setInterval(()=>{if(typeof page!=='undefined'&&page==='rewards'&&student()){
    const s=state();if(s.active){const el=document.getElementById('tgpTime');if(remaining(s)<=0){expire(s);refresh();msg('انتهت 10 دقائق من المكافأة. يلا نرجع للمذاكرة!');go('focus')}else if(el)el.textContent=timeFmt(remaining(s));}
  }},850);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&typeof page!=='undefined'&&page==='rewards'){const s=state();if(s?.active&&remaining(s)<=0){expire(s);refresh();go('focus')}}});
  VIEWS.rewards=show;
  const item=PAGES.find(p=>p[0]==='rewards');if(item)item[1]='🎮 عالم المكافآت';
  // Accept best scores only from the currently embedded same-origin game.
  window.addEventListener('message',ev=>{
    if(ev.origin!==location.origin||ev.data?.source!=='TMOH_GAME_RESULT')return;
    const frame=document.getElementById('tgpFrame');
    if(!frame||ev.source!==frame.contentWindow)return;
    const s=state(),id=ev.data.game,pt=Number(ev.data.score);
    if(!s?.active||remaining(s)<=0||s.active.id!==id||!lookup(id)||!Number.isFinite(pt)||pt<0||pt>1e9)return;
    if(pt>(s.bests[id]||0)){s.bests[id]=Math.floor(pt);persist()}
  });
  window.TMOH_GAME_HUB=Object.freeze({version:'4.0-v26',catalog:H.map(g=>({id:g.id,title:g.title,category:g.label,local:gameURL(g)})),status:()=>student()?{tickets:tickets(state()),playing:!!state().active,locallyHosted:true,sessionCount:state().history.length,bests:{...state().bests}}:null,getGameURL:gameURL});
})();
