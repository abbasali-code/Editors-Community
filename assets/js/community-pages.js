/* Editors Community — focused community pages */
(() => {
  const HOME_SOCIALS = [
    {name:"تلگرام",handle:"@AnjomanTarahi",url:"https://t.me/AnjomanTarahi",icon:"bi-telegram"},
    {name:"اینستاگرام",handle:"@AnjomanTarahi",url:"https://instagram.com/AnjomanTarahi",icon:"bi-instagram"},
    {name:"ایکس",handle:"@AnjomanTarahi",url:"https://x.com/AnjomanTarahi",icon:"bi-twitter-x"},
    {name:"روبیکا",handle:"@AnjomanTarahi",url:"https://rubika.ir/AnjomanTarahi",icon:"bi-chat-dots-fill"}
  ];
  const NEWS_KINDS = {news:"خبر",announcement:"اطلاعیه",event:"رویداد"};
  const NEWS_CATEGORIES = ["all","news","announcement","event"];
  let newsFilter = "all";
  let leaderboardCategory = "";
  let adminNewsCache = [];
  let adminFeedbackCache = [];

  const pageShell = (eyebrow,title,description,content) =>
    '<div class="ec-page wrap"><header class="ec-page-head"><span class="eyebrow">'+esc(eyebrow)+'</span><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p><a class="ec-back-link" href="#/">بازگشت به صفحهٔ اصلی</a></header>'+content+'</div>';

  const emptyState = (title,description) =>
    '<div class="ec-empty"><i class="bi bi-inbox" aria-hidden="true"></i><b>'+esc(title)+'</b><p>'+esc(description)+'</p></div>';

  function newsCard(item,compact=false){
    const kind=NEWS_KINDS[item.kind]||"خبر";
    const dateSource=item.kind==="event"&&item.event_starts_at?item.event_starts_at:item.published_at;
    const date=dateSource?new Date(dateSource).toLocaleDateString("fa-IR"):"";
    const image=item.cover_image_url
      ? '<img class="ec-news-image" src="'+esc(item.cover_image_url)+'" alt="" loading="lazy" decoding="async">'
      : '<div class="ec-news-placeholder"><i class="bi '+(item.kind==="event"?"bi-calendar-event":item.kind==="announcement"?"bi-megaphone":"bi-newspaper")+'"></i></div>';
    return '<article class="ec-news-card '+(compact?"compact":"")+'">'+
      '<a class="ec-news-media" href="#/news/'+encodeURIComponent(item.slug)+'">'+image+'</a>'+
      '<div class="ec-news-copy"><div class="ec-news-meta"><span class="ec-news-kind">'+esc(kind)+'</span><time>'+esc(date)+'</time></div>'+
      '<h3><a href="#/news/'+encodeURIComponent(item.slug)+'">'+esc(item.title)+'</a></h3>'+
      (item.summary?'<p>'+esc(item.summary)+'</p>':'')+
      '<a class="ec-text-link" href="#/news/'+encodeURIComponent(item.slug)+'">ادامهٔ مطلب <i class="bi bi-arrow-left"></i></a></div></article>';
  }

  function verifiedCard(editor){
    const avatar=editor.avatar_url
      ? '<img src="'+esc(editor.avatar_url)+'" alt="" loading="lazy" decoding="async">'
      : esc(editor.avatar_emoji||ini(editor.name));
    return '<article class="ec-verified-card"><a class="ec-verified-avatar" href="#/editor/'+encodeURIComponent(editor.id)+'">'+avatar+'</a>'+
      '<div class="ec-verified-copy"><h3>'+esc(editor.name)+(editor.is_verified?' <i class="bi bi-patch-check-fill verified-badge" role="img" aria-label="هویت تأییدشده"></i>':"")+'</h3>'+
      '<p>'+esc(editor.role||"عضو انجمن")+'</p><span>'+esc(professionLabels(editor.professions).slice(0,2).join(" · ")||"عضو تأییدشده")+'</span></div>'+
      '<a class="ec-icon-link" href="#/editor/'+encodeURIComponent(editor.id)+'" aria-label="مشاهدهٔ پروفایل"><i class="bi bi-arrow-up-left"></i></a></article>';
  }

  async function loadPublishedCourseCount(){
    const target=document.getElementById("ec-stat-courses");
    if(!target)return;
    try{
      const {count,error}=await sb.from("academy_courses").select("id",{count:"exact",head:true}).eq("status","published");
      if(error)throw error;
      target.textContent=fa(count||0);
    }catch(error){
      target.textContent="—";
      console.warn("Published course count unavailable:",error);
    }
  }

  async function loadNewsPreview(){
    const host=document.getElementById("ec-home-news");
    if(!host)return;
    try{
      const {data,error}=await sb.from("community_news")
        .select("id,title,slug,summary,kind,cover_image_url,published_at,is_pinned")
        .eq("status","published")
        .order("is_pinned",{ascending:false})
        .order("published_at",{ascending:false})
        .limit(3);
      if(error)throw error;
      host.innerHTML=(data||[]).length
        ? data.map(item=>newsCard(item,true)).join("")
        : emptyState("هنوز خبری منتشر نشده است","خبرها و رویدادهای رسمی انجمن در این بخش نمایش داده می‌شوند.");
    }catch(error){
      host.innerHTML=emptyState("بخش اخبار آمادهٔ راه‌اندازی است","پس از اجرای مهاجرت پایگاه داده، خبرهای منتشرشده در این بخش دیده می‌شوند.");
    }
  }

  function renderCommunityHome(){
    VIEW="home";
    const services=(CFG.services?.items||[]).slice(0,6);
    const verifiedCount=EDS.filter(editor=>editor.is_verified===true).length;
    const verified=EDS.filter(editor=>editor.is_verified===true).slice(0,4);
    const stats=[
      {value:fa(EDS.length),label:"عضو ثبت‌شده"},
      {value:fa(verifiedCount),label:"عضو تأییدشده"},
      {value:"…",id:"ec-stat-courses",label:"آموزش منتشرشده"}
    ];
    const heroStatCards=stats.map(stat=>
      '<article class="ec-home-cta-stat">'+
        '<strong '+(stat.id?'id="'+stat.id+'"':'')+'>'+stat.value+'</strong>'+
        '<span>'+esc(stat.label)+'</span>'+
      '</article>'
    ).join("");

    const homeHeroDesktop=
      '<section class="ec-home-cta ec-home-cta-desktop" aria-labelledby="ecHomeHeroTitle">'+
        '<div class="ec-home-cta-main">'+
          '<div class="ec-home-cta-brand">'+
            '<span class="ec-home-cta-logo"><i class="bi bi-stars" aria-hidden="true"></i></span>'+
            '<span><small>جامعهٔ تخصصی</small><strong>انجمن ادیتوران طراحی</strong></span>'+
            '<span class="ec-home-cta-status"><i aria-hidden="true"></i> فضای همکاری</span>'+
          '</div>'+
          '<div class="ec-home-cta-copy">'+
            '<span class="ec-home-cta-kicker">از دیده‌شدن مهارت تا شروع همکاری</span>'+
            '<h1 id="ecHomeHeroTitle">مهارتت را به<br><em>فرصت تبدیل کن.</em></h1>'+
            '<p>جایگاه حرفه‌ای خودت را بساز، نمونه‌کارت را به نمایش بگذار و با ادیتورها و کارفرماهایی که به تخصصت نیاز دارند آشنا شو.</p>'+
          '</div>'+
          '<div class="ec-home-cta-actions">'+
            '<a class="ec-home-cta-primary" href="#/join/editor">معرفی تخصصم <i class="bi bi-arrow-left" aria-hidden="true"></i></a>'+
            '<a class="ec-home-cta-secondary" href="#/join/employer">ثبت یک پروژه <i class="bi bi-plus-lg" aria-hidden="true"></i></a>'+
          '</div>'+
        '</div>'+
        '<aside class="ec-home-cta-panel" aria-label="آمار انجمن">'+
          '<div class="ec-home-cta-panel-heading"><span>انجمن در یک نگاه</span><i class="bi bi-graph-up-arrow" aria-hidden="true"></i></div>'+
          '<p>یک جامعهٔ تخصصی برای معرفی توانایی‌ها و ساختن همکاری‌های تازه.</p>'+
          '<div class="ec-home-cta-stats">'+heroStatCards+'</div>'+
          '<div class="ec-home-cta-note"><i class="bi bi-lightbulb" aria-hidden="true"></i><span>قدم اول، دیده‌شدن مهارت توست.</span></div>'+
        '</aside>'+
      '</section>';

    const homeHeroMobile=
      '<section class="ec-home-cta ec-home-cta-mobile" aria-labelledby="ecHomeHeroTitle">'+
        '<div class="ec-home-cta-mobile-brand">'+
          '<span class="ec-home-cta-logo"><i class="bi bi-stars" aria-hidden="true"></i></span>'+
          '<span><small>جامعهٔ خلاق‌ها و سازندگان</small><strong>انجمن ادیتوران طراحی</strong></span>'+
        '</div>'+
        '<div class="ec-home-cta-mobile-copy">'+
          '<span class="ec-home-cta-mobile-kicker">مهارتت ارزش دیده‌شدن دارد</span>'+
          '<h1 id="ecHomeHeroTitle">اینجا، مهارتت<br><em>دیده می‌شود.</em></h1>'+
          '<p>نمونه‌کارت را معرفی کن، پروفایل بساز و مسیر همکاری بعدی‌ات را پیدا کن.</p>'+
        '</div>'+
        '<div class="ec-home-cta-mobile-actions">'+
          '<a class="ec-home-cta-primary" href="#/join/editor">ساخت پروفایل ادیتور <i class="bi bi-arrow-left" aria-hidden="true"></i></a>'+
          '<a class="ec-home-cta-secondary" href="#/join/employer">من کارفرما هستم</a>'+
        '</div>'+
        '<div class="ec-home-cta-mobile-stats" aria-label="آمار انجمن">'+
          '<span class="ec-home-cta-mobile-stats-label">انجمن در یک نگاه</span>'+
          '<div class="ec-home-cta-stats">'+heroStatCards+'</div>'+
        '</div>'+
      '</section>';
    if(window.matchMedia("(max-width: 700px)").matches){
      document.body.classList.add("ec-mobile-shell");
      app().innerHTML=
        '<main class="ec-home-mobile">'+
          homeHeroMobile+
          '<section class="ecm-about"><details><summary><span class="ecm-about-icon"><i class="bi bi-info-lg"></i></span><span><small>در یک نگاه</small><b>'+esc(CFG.about?.title||"انجمن برای چیست؟")+'</b></span><i class="bi bi-chevron-down ecm-chevron"></i></summary><div class="ecm-about-body"><p>'+esc(CFG.about?.text||"انجمن ادیتوران طراحی بستری برای معرفی تخصص‌ها، رشد مهارت‌ها و شکل‌گیری همکاری‌های حرفه‌ای است.")+'</p>'+(CFG.about?.pillars||[]).slice(0,3).map(item=>'<article><b>'+esc(item.title)+'</b><p>'+esc(item.text)+'</p></article>').join("")+'</div></details></section>'+

          '<section class="ecm-section"><div class="ecm-heading"><div><small>حوزه‌های فعالیت</small><h2>خدمات و تخصص‌ها</h2></div><a href="#/directory">اعضا <i class="bi bi-arrow-left"></i></a></div><div class="ecm-service-list">'+services.map((item,index)=>'<article><span class="ecm-service-icon">'+fa(index+1)+'</span><div><b>'+esc(item.title)+'</b><p>'+esc(item.text)+'</p></div></article>').join("")+'</div></section>'+
          '<section class="ecm-join"><div class="ecm-join-tag"><i class="bi bi-lightning-charge-fill"></i> مسیر همکاری</div><h2>یک قدم تا<br>همکاری بعدی تو.</h2><p>ادیتور هستی یا پروژه‌ای برای انجام داری؟ از همین‌جا شروع کن.</p><div><a href="#/join/editor">ساخت پروفایل ادیتور <i class="bi bi-arrow-left"></i></a><a href="#/join/employer">ثبت‌نام کارفرما <i class="bi bi-arrow-left"></i></a></div></section>'+
          '<section class="ecm-section"><div class="ecm-heading"><div><small>اعتماد و اعتبار</small><h2>اعضای تأییدشده</h2></div><a href="#/directory">مشاهده همه <i class="bi bi-arrow-left"></i></a></div><div class="ecm-members">'+(verified.length?verified.map(verifiedCard).join(""):emptyState("هنوز عضوی تیک آبی ندارد","پس از تأیید هویت اعضا، پروفایل آن‌ها اینجا نمایش داده می‌شود."))+'</div></section>'+

          '<section class="ecm-section"><div class="ecm-heading"><div><small>همراه انجمن</small><h2>شبکه‌های رسمی</h2></div></div><div class="ecm-social">'+HOME_SOCIALS.map(social=>'<a href="'+esc(social.url)+'" target="_blank" rel="noopener noreferrer"><i class="bi '+social.icon+'"></i><span><b>'+esc(social.name)+'</b><small>'+esc(social.handle)+'</small></span><i class="bi bi-arrow-up-left"></i></a>').join("")+'</div></section>'+
          '<section class="ecm-feedback"><div class="ecm-feedback-heading"><span class="ecm-feedback-mark"><i class="bi bi-chat-square-text"></i></span><div><small>به بهترشدن انجمن کمک کن</small><h2>نظرت را بگو</h2><p>پیشنهاد یا مشکلی داری؟ مستقیم برای ما بفرست.</p></div></div><form class="ec-feedback-form" id="ecFeedbackForm"><label for="ecFeedbackCategory">موضوع</label><select id="ecFeedbackCategory" name="category" required><option value="general">نظر کلی</option><option value="suggestion">پیشنهاد</option><option value="issue">گزارش مشکل</option><option value="other">سایر</option></select><label for="ecFeedbackMessage">پیام تو</label><textarea id="ecFeedbackMessage" name="message" minlength="5" maxlength="2000" rows="4" required placeholder="پیامت را اینجا بنویس…"></textarea><button class="btn" type="submit">ارسال بازخورد <i class="bi bi-arrow-left"></i></button><p class="ec-form-status" id="ecFeedbackStatus" role="status" aria-live="polite"></p></form></section>'+
        '</main>';
      loadPublishedCourseCount();
      loadNewsPreview();
      return;
    }
    app().innerHTML=
      '<div class="ec-home wrap">'+
        homeHeroDesktop+
        '<section class="ec-home-section" id="about"><div class="ec-section-heading"><div><span class="eyebrow">دربارهٔ انجمن</span><h2>'+esc(CFG.about?.title||"هدف ما چیست؟")+'</h2></div></div>'+
          '<div class="ec-about-grid"><article class="ec-about-main"><p>'+esc(CFG.about?.text||"انجمن ادیتوران طراحی بستری برای معرفی تخصص‌ها، رشد مهارت‌ها و شکل‌گیری همکاری‌های حرفه‌ای است.")+'</p></article>'+
          '<div class="ec-about-points">'+(CFG.about?.pillars||[]).slice(0,3).map((item,index)=>'<article><span>۰'+fa(index+1)+'</span><div><h3>'+esc(item.title)+'</h3><p>'+esc(item.text)+'</p></div></article>').join("")+'</div></div></section>'+
        '<section id="services" class="ec-home-section"><div class="ec-section-heading"><div><span class="eyebrow">خدمات انجمن</span><h2>چه تخصص‌هایی اینجا کنار هم هستند؟</h2></div><a class="ec-text-link" href="#/directory">مشاهدهٔ اعضا <i class="bi bi-arrow-left"></i></a></div>'+
          '<div class="ec-service-grid">'+services.map((item,index)=>'<article class="ec-service-card"><span>۰'+fa(index+1)+'</span><h3>'+esc(item.title)+'</h3><p>'+esc(item.text)+'</p></article>').join("")+'</div></section>'+
        '<section class="ec-join-section"><div><span class="eyebrow">به جمع ما بپیوند</span><h2>مهارتت را معرفی کن؛ فرصت همکاری بساز.</h2><p>برای عضویت به‌عنوان ادیتور یا شروع همکاری به‌عنوان کارفرما، درخواستت را ثبت کن.</p></div>'+
          '<div class="ec-join-actions"><a class="btn" href="#/join/editor">عضویت ادیتور</a><a class="btn g" href="#/join/employer">عضویت کارفرما</a></div></section>'+
        '<section class="ec-home-section"><div class="ec-section-heading"><div><span class="eyebrow">اعضای تأییدشده</span><h2>هویت حرفه‌ای تأییدشده</h2><p>اعضایی که نشان تأیید هویت انجمن را دریافت کرده‌اند.</p></div><a class="ec-text-link" href="#/directory">همهٔ اعضا <i class="bi bi-arrow-left"></i></a></div>'+
          '<div class="ec-verified-grid">'+(verified.length?verified.map(verifiedCard).join(""):emptyState("هنوز عضوی تیک آبی ندارد","پس از تأیید هویت اعضا، کارت آن‌ها در این بخش نمایش داده می‌شود."))+'</div></section>'+
        '<section class="ec-home-section"><div class="ec-section-heading"><div><span class="eyebrow">ارتباط با انجمن</span><h2>از راه‌های رسمی همراه ما باش</h2></div></div>'+
          '<div class="ec-home-social">'+HOME_SOCIALS.map(social=>'<a href="'+esc(social.url)+'" target="_blank" rel="noopener noreferrer"><i class="bi '+social.icon+'"></i><span><b>'+esc(social.name)+'</b><small>'+esc(social.handle)+'</small></span><i class="bi bi-arrow-up-left"></i></a>').join("")+'</div></section>'+
        '<section id="contact" class="ec-feedback-section"><div><span class="eyebrow">صدای تو مهم است</span><h2>پیشنهاد یا بازخوردی داری؟</h2><p>نظرت را دربارهٔ انجمن برای ما بفرست تا در بهبود تجربهٔ اعضا از آن استفاده کنیم.</p></div>'+
          '<form class="ec-feedback-form" id="ecFeedbackForm"><label for="ecFeedbackCategory">موضوع بازخورد</label><select id="ecFeedbackCategory" name="category" required><option value="general">نظر کلی</option><option value="suggestion">پیشنهاد</option><option value="issue">گزارش مشکل</option><option value="other">سایر</option></select>'+
          '<label for="ecFeedbackMessage">متن بازخورد</label><textarea id="ecFeedbackMessage" name="message" minlength="5" maxlength="2000" rows="4" required placeholder="نظرت را اینجا بنویس…"></textarea><button class="btn" type="submit">ارسال بازخورد</button><p class="ec-form-status" id="ecFeedbackStatus" role="status" aria-live="polite"></p></form></section>'+
      '</div>';
    loadPublishedCourseCount();
    loadNewsPreview();
  }

  function renderDirectoryPage(){
    VIEW="directory";
    const professions=["همه",...PROFESSIONS.map(item=>item.label)];
    app().innerHTML=pageShell("اعضای انجمن","فهرست اعضا","ادیتورها و کارفرمایان تأییدشده را جستجو کن، حرفه‌ها را فیلتر کن و پروفایل‌ها را ببین.",
      '<section class="ec-directory-panel"><div class="ec-directory-tools">'+
      '<select class="srch" id="directoryType" aria-label="نوع فهرست"><option value="editors">ادیتوران</option><option value="employers">کارفرمایان</option></select>'+
      '<select class="srch" id="directoryProfession" aria-label="فیلتر بر اساس حرفه">'+professions.map(label=>'<option value="'+esc(label)+'" '+(label===FILTER.profession?"selected":"")+'>'+esc(label==="همه"?"همهٔ حرفه‌ها":label)+'</option>').join("")+'</select>'+
      '<select class="srch directory-sort" id="directorySort" aria-label="مرتب‌سازی فهرست"></select>'+
      '<input class="srch" id="q" type="search" placeholder="'+esc(T("searchPlaceholder"))+'" value="'+esc(FILTER.q)+'"></div><div id="elist"><div class="ec-loading">در حال آماده‌سازی فهرست…</div></div></section>');
    updateDirectorySortOptions("editors");
    renderList();
    loadEmployers();
    document.getElementById("directoryType")?.addEventListener("change",()=>{
      const employers=document.getElementById("directoryType").value==="employers";
      document.getElementById("directoryProfession").disabled=employers;
      updateDirectorySortOptions(employers?"employers":"editors");
      renderDirectory();
    });
  }

  function renderProjectsPage(){
    VIEW="projects";
    let content="";
    if(ROLE==="employer"){
      content='<div class="ec-projects-access"><h2>مدیریت پروژه‌های خودت</h2><p>برای ثبت درخواست، دیدن پیشنهادها و ادامهٔ گفت‌وگو وارد پنل کارفرما شو.</p><a class="btn" href="#/employer-panel">ورود به پنل کارفرما</a></div>';
    }else if(ROLE!=="editor"&&ROLE!=="admin"){
      content='<div class="ec-projects-access"><h2>فرصت‌های همکاری اعضا</h2><p>تابلوی پروژه‌ها برای ادیتوران تأییدشده در دسترس است. برای مشاهدهٔ پروژه‌های متناسب با تخصصت وارد حساب ادیتور شو.</p><a class="btn" href="#/account">ورود به حساب انجمن</a><a class="btn g" href="#/join/editor">درخواست عضویت</a></div>';
    }else{
      content='<div class="employer-announcements-frame ec-project-frame"><div class="employer-announcements-toolbar"><strong>پروژه‌های منتشرشده</strong><small>فرصت‌های متناسب با حرفه‌های ثبت‌شده</small></div><div id="employerRequestsBoard" class="employer-board-grid employer-announcements-scroll"><div class="empty">در حال دریافت درخواست‌ها…</div></div></div>';
    }
    app().innerHTML=pageShell("فرصت‌های همکاری","پروژه‌ها و سفارش‌ها","درخواست‌های پروژه را ببین، پیشنهاد قیمت و زمان ارسال کن و پس از پذیرش، گفت‌وگوی سفارش را ادامه بده.",content);
    if(ROLE==="editor"||ROLE==="admin")loadEmployerRequests();
  }

  async function readPublicNews(){
    const {data,error}=await sb.from("community_news")
      .select("id,title,slug,summary,body,kind,cover_image_url,published_at,event_starts_at,is_pinned")
      .eq("status","published")
      .order("is_pinned",{ascending:false})
      .order("published_at",{ascending:false})
      .limit(100);
    if(error)throw error;
    return data||[];
  }

  async function renderNewsPage(slug){
    VIEW="news";
    const host=app();
    host.innerHTML=pageShell("اخبار و رویدادها","اخبار انجمن","اطلاعیه‌ها، رویدادها و خبرهای رسمی انجمن ادیتوران طراحی را دنبال کن.",
      '<div class="ec-news-filters">'+NEWS_CATEGORIES.map(category=>'<button type="button" class="chip '+(category===newsFilter?"on":"")+'" data-ec-news-filter="'+category+'">'+esc(category==="all"?"همه":NEWS_KINDS[category])+'</button>').join("")+'</div><div class="ec-news-grid" id="ec-news-list"><div class="ec-loading">در حال دریافت خبرها…</div></div>');
    try{
      if(slug){
        const {data:item,error}=await sb.from("community_news")
          .select("id,title,slug,summary,body,kind,cover_image_url,published_at,event_starts_at,is_pinned")
          .eq("slug",slug).eq("status","published").maybeSingle();
        if(error)throw error;
        if(!item){
          host.innerHTML=pageShell("اخبار انجمن","خبر پیدا نشد","این خبر وجود ندارد یا دیگر منتشر نیست.",emptyState("مطلب در دسترس نیست","به فهرست اخبار برگرد و مطالب منتشرشده را ببین."));
          return;
        }
        const dateSource=item.kind==="event"&&item.event_starts_at?item.event_starts_at:item.published_at;
        const date=dateSource?new Date(dateSource).toLocaleDateString("fa-IR"):"";
        const image=item.cover_image_url?'<img class="ec-article-cover" src="'+esc(item.cover_image_url)+'" alt="" loading="lazy">':"";
        host.innerHTML='<div class="ec-page wrap"><a class="ec-back-link" href="#/news">بازگشت به اخبار و رویدادها</a><article class="ec-article"><div class="ec-article-top"><span class="ec-news-kind">'+esc(NEWS_KINDS[item.kind]||"خبر")+'</span><time>'+esc(date)+'</time></div><h1>'+esc(item.title)+'</h1>'+(item.summary?'<p class="ec-article-summary">'+esc(item.summary)+'</p>':"")+image+'<div class="ec-article-body">'+esc(item.body)+'</div><a class="btn g" href="#/news">بازگشت به اخبار</a></article></div>';
        return;
      }
      const items=await readPublicNews();
      const list=document.getElementById("ec-news-list");
      const filtered=newsFilter==="all"?items:items.filter(item=>item.kind===newsFilter);
      list.innerHTML=filtered.length?filtered.map(item=>newsCard(item)).join(""):emptyState("خبری در این دسته وجود ندارد","دستهٔ دیگری را انتخاب کن.");
      host.querySelectorAll("[data-ec-news-filter]").forEach(button=>button.addEventListener("click",()=>{
        newsFilter=button.dataset.ecNewsFilter;
        renderNewsPage();
      }));
    }catch(error){
      const list=document.getElementById("ec-news-list");
      if(list)list.innerHTML=emptyState("اخبار هنوز راه‌اندازی نشده است","مدیر پس از اجرای مهاجرت دیتابیس می‌تواند خبر و رویداد منتشر کند.");
      console.warn("Community news is unavailable:",error);
    }
  }

  function renderLeaderboardPage(){
    VIEW="leaderboard";
    const categories=Array.isArray(LEADERBOARD_CATEGORIES)?LEADERBOARD_CATEGORIES:[];
    const current=categories.find(item=>item.id===leaderboardCategory)||categories[0];
    const selected=current?current.id:"";
    leaderboardCategory=selected;
    const ids=Array.isArray(CFG.leaderboards?.[selected])?CFG.leaderboards[selected]:[];
    const ranked=ids.slice(0,10).map((id,index)=>({editor:EDS.find(editor=>editor.id===id),rank:index+1})).filter(item=>item.editor);
    const categoryButtons=categories.map(item=>'<button type="button" class="chip '+(item.id===selected?"on":"")+'" data-ec-leaderboard-category="'+esc(item.id)+'">'+esc(item.title)+'</button>').join("");
    const list=ranked.map(item=>'<article class="ec-rank-card"><b class="ec-rank-number">'+fa(item.rank)+'</b>'+verifiedCard(item.editor)+'</article>').join("");
    app().innerHTML=pageShell("رتبه‌بندی انجمن","ادیتوران برتر","رتبه‌بندی اعضا در حرفه‌های مختلف؛ رتبه‌ها را مدیر انجمن تعیین می‌کند.",
      '<div class="ec-news-filters">'+categoryButtons+'</div><div class="ec-ranking-list">'+(ranked.length?list:emptyState("رتبه‌بندی هنوز تکمیل نشده است","پس از انتخاب اعضای برتر توسط مدیر، فهرست این حرفه نمایش داده می‌شود."))+'</div>');
  }

  async function submitCommunityFeedback(form){
    const button=form.querySelector("[type=submit]");
    const status=document.getElementById("ecFeedbackStatus");
    const category=form.elements.category.value;
    const message=form.elements.message.value.trim();
    if(message.length<5)throw new Error("متن بازخورد باید حداقل ۵ نویسه باشد.");
    button.disabled=true;
    button.textContent="در حال ارسال…";
    status.textContent="";
    try{
      const {error}=await sb.from("community_feedback").insert({
        category,
        message,
        created_by:MY_ID||null
      });
      if(error)throw error;
      form.reset();
      status.textContent="بازخوردت با موفقیت ثبت شد. ممنون از همراهی‌ات.";
    }finally{
      button.disabled=false;
      button.textContent="ارسال بازخورد";
    }
  }

  function renderAdminNews(){
    if(ROLE!=="admin")throw new Error("دسترسی مدیر لازم است.");
    const panel=document.getElementById("panel");
    panel.innerHTML='<section class="card ec-admin-content"><div class="ec-admin-head"><div><h3>مدیریت اخبار و رویدادها</h3><p>خبر بساز، ویرایش کن و وضعیت انتشار را مدیریت کن.</p></div><button class="btn sm" type="button" data-ec-news-reset>خبر جدید</button></div>'+
      '<form id="ecNewsForm" class="ec-news-form"><input type="hidden" name="id"><div class="grid2"><div class="field"><label>عنوان خبر</label><input name="title" minlength="4" maxlength="180" required></div><div class="field"><label>شناسهٔ صفحه (Slug)</label><input name="slug" maxlength="180" placeholder="خودکار ساخته می‌شود"></div><div class="field"><label>نوع محتوا</label><select name="kind"><option value="news">خبر</option><option value="announcement">اطلاعیه</option><option value="event">رویداد</option></select></div><div class="field"><label>وضعیت انتشار</label><select name="status"><option value="draft">پیش‌نویس</option><option value="published">منتشرشده</option></select></div><div class="field"><label>زمان شروع رویداد (اختیاری)</label><input type="datetime-local" name="event_starts_at"></div><div class="field"><label>تصویر روی جلد (اختیاری)</label><input type="url" name="cover_image_url" maxlength="1000" placeholder="https://..."></div></div>'+
      '<div class="field"><label>خلاصهٔ کوتاه</label><textarea name="summary" rows="2" maxlength="360"></textarea></div><div class="field"><label>متن کامل</label><textarea name="body" rows="7" minlength="10" maxlength="16000" required></textarea></div>'+
      '<label class="check"><input type="checkbox" name="is_pinned"> سنجاق در بالای فهرست اخبار</label><div class="ec-news-form-actions"><button class="btn" type="submit">ذخیرهٔ خبر</button><button class="btn g" type="button" data-ec-news-reset>پاک کردن فرم</button><span id="ecNewsFormStatus" role="status"></span></div></form>'+
      '<div class="ec-admin-news-list" id="ecAdminNewsList"><div class="ec-loading">در حال دریافت خبرها…</div></div></section>';
    loadAdminNews();
  }

  async function loadAdminNews(){
    const host=document.getElementById("ecAdminNewsList");
    if(!host)return;
    try{
      const {data,error}=await sb.from("community_news").select("*").order("created_at",{ascending:false}).limit(100);
      if(error)throw error;
      adminNewsCache=data||[];
      host.innerHTML=adminNewsCache.length?adminNewsCache.map(item=>'<article class="ec-admin-news-row"><div><span class="ec-news-kind">'+esc(NEWS_KINDS[item.kind]||"خبر")+'</span><span class="ec-admin-status '+(item.status==="published"?"published":"draft")+'">'+(item.status==="published"?"منتشرشده":"پیش‌نویس")+'</span><h4>'+esc(item.title)+'</h4><small>'+esc(item.slug)+'</small></div><div class="ec-admin-row-actions"><button class="btn sm g" type="button" data-ec-news-edit="'+esc(item.id)+'">ویرایش</button><button class="btn sm dg" type="button" data-ec-news-delete="'+esc(item.id)+'">حذف</button></div></article>').join(""):emptyState("هنوز خبری ثبت نشده است","از فرم بالا اولین خبر یا رویداد را اضافه کن.");
    }catch(error){
      host.innerHTML=emptyState("دریافت خبرها ممکن نشد","مطمئن شو فایل database/community-content.sql روی پروژه اجرا شده است.");
    }
  }

  function resetNewsForm(){
    const form=document.getElementById("ecNewsForm");
    if(!form)return;
    form.reset();
    form.elements.id.value="";
    const status=document.getElementById("ecNewsFormStatus");
    if(status)status.textContent="فرم برای ثبت خبر جدید آماده است.";
  }

  function editNews(id){
    const item=adminNewsCache.find(entry=>entry.id===id);
    const form=document.getElementById("ecNewsForm");
    if(!item||!form)return;
    form.elements.id.value=item.id;
    form.elements.title.value=item.title||"";
    form.elements.slug.value=item.slug||"";
    form.elements.kind.value=item.kind||"news";
    form.elements.status.value=item.status||"draft";
    form.elements.event_starts_at.value=item.event_starts_at?new Date(item.event_starts_at).toISOString().slice(0,16):"";
    form.elements.cover_image_url.value=item.cover_image_url||"";
    form.elements.summary.value=item.summary||"";
    form.elements.body.value=item.body||"";
    form.elements.is_pinned.checked=item.is_pinned===true;
    document.getElementById("ecNewsFormStatus").textContent="در حال ویرایش: "+item.title;
    form.scrollIntoView({behavior:"smooth",block:"start"});
  }

  function makeSlug(title){
    const normalized=String(title||"").trim().toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,130);
    return (normalized||"news")+"-"+Date.now().toString(36);
  }

  async function saveNews(form){
    if(ROLE!=="admin")throw new Error("فقط مدیر می‌تواند خبر منتشر کند.");
    const button=form.querySelector('[type="submit"]');
    const statusBox=document.getElementById("ecNewsFormStatus");
    const id=form.elements.id.value;
    const title=form.elements.title.value.trim();
    const body=form.elements.body.value.trim();
    const rawImage=form.elements.cover_image_url.value.trim();
    const rawSlug=form.elements.slug.value.trim();
    if(title.length<4||body.length<10)throw new Error("عنوان یا متن خبر کوتاه است.");
    let imageUrl="";
    if(rawImage){
      let parsed;
      try{parsed=new URL(rawImage);}catch{throw new Error("آدرس تصویر معتبر نیست.");}
      if(parsed.protocol!=="https:")throw new Error("آدرس تصویر باید امن و با https باشد.");
      imageUrl=parsed.href;
    }
    const kind=form.elements.kind.value;
    if(!Object.prototype.hasOwnProperty.call(NEWS_KINDS,kind))throw new Error("نوع خبر معتبر نیست.");
    const status=form.elements.status.value;
    if(!["draft","published"].includes(status))throw new Error("وضعیت انتشار معتبر نیست.");
    const slug=rawSlug||makeSlug(title);
    const eventValue=form.elements.event_starts_at.value;
    const payload={
      title,slug,kind,status,body,
      summary:form.elements.summary.value.trim(),
      cover_image_url:imageUrl,
      is_pinned:form.elements.is_pinned.checked,
      event_starts_at:eventValue?new Date(eventValue).toISOString():null,
      published_at:status==="published"?new Date().toISOString():null,
      updated_at:new Date().toISOString()
    };
    button.disabled=true;
    button.textContent="در حال ذخیره…";
    statusBox.textContent="";
    try{
      let result;
      if(id)result=await sb.from("community_news").update(payload).eq("id",id);
      else result=await sb.from("community_news").insert({...payload,created_by:MY_ID||null});
      if(result.error)throw result.error;
      resetNewsForm();
      await loadAdminNews();
      statusBox.textContent="خبر ذخیره شد.";
      toast("خبر با موفقیت ذخیره شد.");
    }finally{
      button.disabled=false;
      button.textContent="ذخیرهٔ خبر";
    }
  }

  async function deleteNews(id){
    if(ROLE!=="admin")throw new Error("فقط مدیر دسترسی دارد.");
    const item=adminNewsCache.find(entry=>entry.id===id);
    if(!item||!confirm("خبر «"+item.title+"» حذف شود؟"))return;
    const {error}=await sb.from("community_news").delete().eq("id",id);
    if(error)throw error;
    await loadAdminNews();
    toast("خبر حذف شد.");
  }

  async function renderAdminFeedback(){
    if(ROLE!=="admin")throw new Error("دسترسی مدیر لازم است.");
    const panel=document.getElementById("panel");
    panel.innerHTML='<section class="card ec-admin-content"><div class="ec-admin-head"><div><h3>بازخوردهای کاربران</h3><p>بازخوردهای ارسال‌شده از صفحهٔ اصلی را بررسی و وضعیتشان را به‌روزرسانی کن.</p></div></div><div id="ecAdminFeedbackList"><div class="ec-loading">در حال دریافت بازخوردها…</div></div></section>';
    const host=document.getElementById("ecAdminFeedbackList");
    try{
      const {data,error}=await sb.from("community_feedback").select("*").order("created_at",{ascending:false}).limit(200);
      if(error)throw error;
      adminFeedbackCache=data||[];
      host.innerHTML=adminFeedbackCache.length?adminFeedbackCache.map(item=>'<article class="ec-admin-feedback-row" data-ec-feedback="'+esc(item.id)+'"><div class="ec-news-meta"><span class="ec-news-kind">'+esc(({general:"نظر کلی",suggestion:"پیشنهاد",issue:"گزارش مشکل",other:"سایر"})[item.category]||"سایر")+'</span><time>'+esc(new Date(item.created_at).toLocaleString("fa-IR"))+'</time></div><p>'+esc(item.message)+'</p><div class="ec-admin-row-actions"><select data-ec-feedback-status><option value="new" '+(item.status==="new"?"selected":"")+'>جدید</option><option value="reviewed" '+(item.status==="reviewed"?"selected":"")+'>بررسی‌شده</option><option value="archived" '+(item.status==="archived"?"selected":"")+'>بایگانی</option></select><button class="btn sm" type="button" data-ec-feedback-save="'+esc(item.id)+'">ذخیره وضعیت</button></div></article>').join(""):emptyState("بازخوردی ثبت نشده است","پس از ارسال فرم صفحهٔ اصلی، پیام‌ها در اینجا دیده می‌شوند.");
    }catch(error){
      host.innerHTML=emptyState("دریافت بازخوردها ممکن نشد","مطمئن شو فایل database/community-content.sql روی پروژه اجرا شده است.");
    }
  }

  async function updateFeedbackStatus(id,card){
    if(ROLE!=="admin")throw new Error("فقط مدیر دسترسی دارد.");
    const status=card.querySelector("[data-ec-feedback-status]")?.value;
    if(!["new","reviewed","archived"].includes(status))throw new Error("وضعیت نامعتبر است.");
    const {error}=await sb.from("community_feedback").update({status}).eq("id",id);
    if(error)throw error;
    toast("وضعیت بازخورد ذخیره شد.");
    await renderAdminFeedback();
  }

  function addAdminTabs(){
    const tabs=document.querySelector("#app .tabs");
    if(!tabs||tabs.querySelector('[data-tab="news"]'))return;
    const marker=tabs.querySelector('span[style*="margin-right"]');
    const html='<button class="chip" data-tab="news"><i class="bi bi-newspaper"></i> اخبار و رویدادها</button><button class="chip" data-tab="feedback"><i class="bi bi-chat-square-text"></i> بازخوردها</button>';
    if(marker)marker.insertAdjacentHTML("beforebegin",html);
    else tabs.insertAdjacentHTML("beforeend",html);
  }

  const originalLoadEmployers=loadEmployers;
  loadEmployers=async function(){
    await originalLoadEmployers();
    if(VIEW==="directory"&&document.getElementById("directoryType")?.value==="employers")renderEmployers();
  };

  const originalRenderHome=renderHome;
  renderHome=renderCommunityHome;

  const originalRenderNav=renderNav;
  renderNav=function(){
    originalRenderNav();
    const nav=document.getElementById("nav");
    if(!nav)return;
    nav.querySelectorAll('a[data-sec],a[href="#announcements"]').forEach(link=>link.remove());
    const links='<a href="#about"><i class="bi bi-info-circle"></i> دربارهٔ انجمن</a><a href="#services"><i class="bi bi-grid"></i> خدمات</a><a href="#/directory"><i class="bi bi-people"></i> فهرست اعضا</a><a href="#/projects"><i class="bi bi-briefcase"></i> فرصت‌های همکاری</a><a href="academy.html"><i class="bi bi-mortarboard"></i> آموزشگاه</a><a href="#/news"><i class="bi bi-newspaper"></i> اخبار و رویدادها</a><a href="#/leaderboard"><i class="bi bi-trophy"></i> ادیتوران برتر</a>';
    const marker=nav.querySelector('a[href="#/join"]');
    if(marker)marker.insertAdjacentHTML("beforebegin",links);
    else nav.insertAdjacentHTML("beforeend",links);
    const footerNav=document.getElementById("fNav");
    if(footerNav)footerNav.innerHTML='<a href="#about">دربارهٔ انجمن</a><a href="#services">خدمات</a><a href="#/directory">فهرست اعضا</a><a href="#/projects">فرصت‌های همکاری</a><a href="#/news">اخبار و رویدادها</a><a href="#/leaderboard">ادیتوران برتر</a>';
    if(ROLE==="admin")nav.insertAdjacentHTML("beforeend",'<a href="#/admin/news"><i class="bi bi-newspaper"></i> مدیریت اخبار</a><a href="#/admin/feedback"><i class="bi bi-chat-square-text"></i> بازخوردها</a>');
  };

  const originalSetTab=setTab;
  setTab=function(name){
    if(name==="news"||name==="feedback"){
      document.querySelectorAll(".tabs [data-tab]").forEach(button=>button.classList.toggle("on",button.dataset.tab===name));
      document.getElementById("savebar")?.classList.add("hide");
      if(name==="news")renderAdminNews();
      else renderAdminFeedback();
      return;
    }
    return originalSetTab(name);
  };

  const originalRenderAdmin=renderAdmin;
  renderAdmin=function(initialTab="editors"){
    const customTab=initialTab==="news"||initialTab==="feedback";
    originalRenderAdmin(customTab?"editors":initialTab);
    addAdminTabs();
    if(customTab)setTab(initialTab);
  };

  function syncFloatingNav(){
    const nav=document.querySelector(".ec-floating-nav");
    if(!nav)return;
    const hash=location.hash||"#/";
    let active=null;
    if(hash==="#"||hash==="#/"||hash==="#about"||hash==="#services")active="#/";
    else if(hash==="#/directory"||hash.startsWith("#/directory/")||hash==="#/#editors"||hash==="#editors")active="#/directory";
    else if(hash==="#/projects"||hash==="#announcements")active="#/projects";
    else if(hash==="#/news"||hash.startsWith("#/news/"))active="#/more";
    nav.querySelectorAll("[data-floating-route]").forEach(link=>{
      const current=link.dataset.floatingRoute===active;
      link.classList.toggle("is-active",current);
      if(current)link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    });
    const more=nav.querySelector("[data-more-toggle]");
    const moreActive=active===null||active==="#/more";
    more?.classList.toggle("is-active",moreActive);
    if(moreActive)more?.setAttribute("aria-current","page");
    else more?.removeAttribute("aria-current");
  }

  const originalRoute=route;
  route=async function(){
    syncFloatingNav();
    const hash=location.hash||"#/";
    if(hash==="#/#editors"||hash==="#editors"||hash==="#announcements"){
      setMenuOpen(false);
      if(hash==="#announcements")renderProjectsPage();else renderDirectoryPage();
      return;
    }
    if(["#/directory","#/projects","#/news","#/leaderboard"].includes(hash)){
      setMenuOpen(false);
      if(hash==="#/directory")renderDirectoryPage();
      else if(hash==="#/projects")renderProjectsPage();
      else if(hash==="#/news")renderNewsPage();
      else renderLeaderboardPage();
      return;
    }
    const newsMatch=hash.match(/^#\/news\/([^/]+)$/);
    if(newsMatch){
      setMenuOpen(false);
      await renderNewsPage(decodeURIComponent(newsMatch[1]));
      return;
    }
    if(hash==="#/admin/news"||hash==="#/admin/feedback"){
      setMenuOpen(false);
      if(ROLE!=="admin")await checkSession();
      if(ROLE!=="admin"){renderLogin();return;}
      const tab=hash==="#/admin/news"?"news":"feedback";
      if(VIEW!=="admin")renderAdmin(tab);
      else setTab(tab);
      return;
    }
    return originalRoute();
  };
  removeEventListener("hashchange",originalRoute);
  addEventListener("hashchange",route);
  syncFloatingNav();

  document.addEventListener("submit",event=>{
    if(event.target.id==="ecFeedbackForm"){
      event.preventDefault();
      submitCommunityFeedback(event.target).catch(error=>{
        const status=document.getElementById("ecFeedbackStatus");
        if(status)status.textContent=error.message||"ارسال بازخورد ناموفق بود.";
      });
    }
    if(event.target.id==="ecNewsForm"){
      event.preventDefault();
      saveNews(event.target).catch(error=>{
        const status=document.getElementById("ecNewsFormStatus");
        if(status)status.textContent=error.message||"ذخیرهٔ خبر ناموفق بود.";
      });
    }
  });

  document.addEventListener("click",event=>{
    const edit=event.target.closest("[data-ec-news-edit]");
    if(edit){editNews(edit.dataset.ecNewsEdit);return;}
    const remove=event.target.closest("[data-ec-news-delete]");
    if(remove){deleteNews(remove.dataset.ecNewsDelete).catch(error=>toast(error.message));return;}
    const reset=event.target.closest("[data-ec-news-reset]");
    if(reset){resetNewsForm();return;}
    const feedbackSave=event.target.closest("[data-ec-feedback-save]");
    if(feedbackSave){
      const card=feedbackSave.closest("[data-ec-feedback]");
      updateFeedbackStatus(feedbackSave.dataset.ecFeedbackSave,card).catch(error=>toast(error.message));
      return;
    }
    const category=event.target.closest("[data-ec-leaderboard-category]");
    if(category){leaderboardCategory=category.dataset.ecLeaderboardCategory;renderLeaderboardPage();return;}
  });

  // The main app initializer invokes the wrapped router after session and data loading.
})();