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
  let directoryMode = "editors";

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
    document.body.classList.remove("ec-mobile-shell");

    const services=(CFG.services?.items||[]).slice(0,8);
    const verified=EDS.filter(editor=>editor.is_verified===true).slice(0,4);
    const pillars=(CFG.about?.pillars||[]).slice(0,3);
    const stats=[
      {value:fa(EDS.length),label:"ادیتور ثبت‌شده"},
      {value:fa(EDS.filter(editor=>editor.is_verified===true).length),label:"هویت تأییدشده"},
      {value:"…",id:"ec-stat-courses",label:"آموزش منتشرشده"}
    ];
    const statMarkup=stats.map(stat=>
      '<article class="ec-home-v3-stat">'+
        '<strong '+(stat.id?'id="'+stat.id+'"':'')+'>'+stat.value+'</strong>'+
        '<span>'+esc(stat.label)+'</span>'+
      '</article>'
    ).join("");

    const serviceMarkup=services.length
      ?services.map((item,index)=>
        '<article class="ec-home-v3-service">'+
          '<span class="ec-home-v3-service-index">'+fa(index+1)+'</span>'+
          '<div><h3>'+esc(item.title)+'</h3><p>'+esc(item.text)+'</p></div>'+
          '<i class="bi bi-arrow-up-left" aria-hidden="true"></i>'+
        '</article>'
      ).join("")
      :emptyState("حوزه‌های فعالیت در حال تکمیل است","به‌زودی تخصص‌های فعال انجمن در این بخش نمایش داده می‌شوند.");

    const memberMarkup=verified.length
      ?verified.map(editor=>{
        const avatar=editor.avatar_url
          ?'<img src="'+esc(editor.avatar_url)+'" alt="" loading="lazy" decoding="async">'
          :esc(editor.avatar_emoji||ini(editor.name));
        return '<a class="ec-home-v3-member" href="#/editor/'+encodeURIComponent(editor.id)+'">'+
          '<span class="ec-home-v3-member-avatar">'+avatar+'</span>'+
          '<span class="ec-home-v3-member-copy"><strong>'+esc(editor.name)+'</strong><small>'+esc(editor.role||"عضو انجمن")+'</small>'+
          '<span class="ec-home-v3-member-proof"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> هویت تأییدشده</span></span>'+
          '<i class="bi bi-arrow-up-left ec-home-v3-member-arrow" aria-hidden="true"></i>'+
        '</a>';
      }).join("")
      :emptyState("هنوز عضوی تأیید نشده است","پس از تأیید هویت اعضا، پروفایل آن‌ها در این بخش معرفی می‌شود.");

    const pillarMarkup=pillars.length
      ?pillars.map((item,index)=>
        '<article class="ec-home-v3-pillar"><span>'+fa(index+1)+'</span><div><h3>'+esc(item.title)+'</h3><p>'+esc(item.text)+'</p></div></article>'
      ).join("")
      :'<article class="ec-home-v3-pillar"><span>۱</span><div><h3>معرفی تخصص</h3><p>توانایی‌ها و نمونه‌کارهایت را در یک پروفایل حرفه‌ای معرفی کن.</p></div></article>'+
       '<article class="ec-home-v3-pillar"><span>۲</span><div><h3>ارتباط حرفه‌ای</h3><p>با طراحان، ادیتورها و کارفرماهای دیگر آشنا شو.</p></div></article>'+
       '<article class="ec-home-v3-pillar"><span>۳</span><div><h3>فرصت همکاری</h3><p>برای پروژه‌های متناسب با تخصصت پیشنهاد همکاری بفرست.</p></div></article>';

    const socialMarkup=HOME_SOCIALS.map(social=>
      '<a class="ec-home-v3-social" href="'+esc(social.url)+'" target="_blank" rel="noopener noreferrer">'+
        '<i class="bi '+social.icon+'" aria-hidden="true"></i>'+
        '<span><strong>'+esc(social.name)+'</strong><small>'+esc(social.handle)+'</small></span>'+
        '<i class="bi bi-arrow-up-left" aria-hidden="true"></i>'+
      '</a>'
    ).join("");

    app().innerHTML =
      '<div class="ec-home-v4">'+
        '<section class="ec-home-v4-hero" aria-labelledby="ecHomeV4Title">'+
          '<div class="ec-home-v4-copy">'+
            '<span class="ec-home-v4-kicker">جامعهٔ حرفه‌ای ادیتورها و خلاق‌ها</span>'+
            '<h1 id="ecHomeV4Title">مهارتت را به <em>فرصت تبدیل کن.</em></h1>'+
            '<p>پروفایل حرفه‌ای بساز، نمونه‌کارت را به نمایش بگذار و در یک شبکهٔ تخصصی با ادیتورها، مدرس‌ها و کارفرماها ارتباط بگیر.</p>'+
            '<div class="ec-home-v4-actions">'+
              '<a class="ec-home-v4-primary" href="#/join/editor">عضویت به‌عنوان ادیتور <i class="bi bi-arrow-left" aria-hidden="true"></i></a>'+
              '<a class="ec-home-v4-secondary" href="#/join/employer">ثبت درخواست کارفرما <i class="bi bi-plus-lg" aria-hidden="true"></i></a>'+
            '</div>'+
            '<div class="ec-home-v4-trust"><i class="bi bi-shield-check" aria-hidden="true"></i><span>فعال‌شدن حساب‌ها و پروفایل‌ها پس از بررسی مدیر انجام می‌شود.</span></div>'+
          '</div>'+
          '<div class="ec-home-v4-artboard" role="img" aria-label="ترکیبی گرافیکی از نمونه‌کارها و ابزارهای خلاقیت">'+
            '<div class="ec-home-v4-artboard-frame">'+
              '<div class="ec-home-v4-artboard-top"><span>EC / CREATIVE NETWORK</span><span class="ec-home-v4-artboard-dots"><i></i><i></i><i></i></span></div>'+
              '<div class="ec-home-v4-artboard-main">'+
                '<div class="ec-home-v4-artboard-poster"><small>DESIGN COMMUNITY · 2026</small><strong>MAKE<br>YOUR<br>MARK.</strong><span>مهارت، تجربه، همکاری</span></div>'+
                '<div class="ec-home-v4-artboard-side"><div class="ec-home-v4-artboard-tile"><strong>01—03</strong><small>LEARN / CREATE / CONNECT</small></div><div class="ec-home-v4-artboard-tile"><strong>EC.</strong><small>YOUR NEXT CREATIVE STEP</small></div></div>'+
              '</div>'+
            '</div>'+
            '<div class="ec-home-v4-float-label one"><i class="bi bi-stars"></i><span>شبکهٔ تخصصی خلاق‌ها</span></div>'+
            '<div class="ec-home-v4-float-label two"><i class="bi bi-check2-circle"></i><span>پروفایل تأییدشده</span></div>'+
          '</div>'+
        '</section>'+
        '<div class="ec-home-v4-metrics" aria-label="آمار انجمن">'+statMarkup+'</div>'+
        '<section class="ec-home-v4-section">'+
          '<div class="ec-home-v4-section-head"><div><span class="ec-home-v4-eyebrow">مسیرهای ورود</span><h2>از همین‌جا شروع کن.</h2><p>برای هر هدف، یک مسیر روشن در انجمن وجود دارد.</p></div></div>'+
          '<div class="ec-home-v4-paths">'+
            '<a href="#/directory" class="ec-home-v4-path"><span class="ec-home-v4-path-icon"><i class="bi bi-people" aria-hidden="true"></i></span><span><strong>شبکهٔ اعضا</strong><small>ادیتورها و کارفرماهای فعال را پیدا کن.</small></span><i class="bi bi-arrow-up-left" aria-hidden="true"></i></a>'+
            '<a href="#/projects" class="ec-home-v4-path"><span class="ec-home-v4-path-icon"><i class="bi bi-briefcase" aria-hidden="true"></i></span><span><strong>فرصت‌های همکاری</strong><small>پروژه‌های متناسب با تخصصت را ببین.</small></span><i class="bi bi-arrow-up-left" aria-hidden="true"></i></a>'+
            '<a href="academy.html" class="ec-home-v4-path"><span class="ec-home-v4-path-icon"><i class="bi bi-mortarboard" aria-hidden="true"></i></span><span><strong>آموزشگاه انجمن</strong><small>از تجربهٔ اعضا یاد بگیر و آموزش بده.</small></span><i class="bi bi-arrow-up-left" aria-hidden="true"></i></a>'+
          '</div>'+
        '</section>'+
        '<section class="ec-home-v4-section ec-home-v4-about" id="about">'+
          '<div class="ec-home-v4-about-copy"><span class="ec-home-v4-eyebrow">دربارهٔ انجمن</span><h2>'+esc(CFG.about?.title||"جامعه‌ای برای رشد و همکاری")+'</h2><p>'+esc(CFG.about?.text||"انجمن ادیتوران طراحی بستری برای معرفی تخصص‌ها، رشد مهارت‌ها و شکل‌گیری همکاری‌های حرفه‌ای است.")+'</p></div>'+
          '<div class="ec-home-v4-pillars">'+pillarMarkup+'</div>'+
        '</section>'+
        '<section class="ec-home-v4-section" id="services">'+
          '<div class="ec-home-v4-section-head"><div><span class="ec-home-v4-eyebrow">حوزه‌های تخصصی</span><h2>هر مهارتی، یک جایگاه.</h2><p>تخصص‌های متنوع را ببین و افراد مناسب برای همکاری را پیدا کن.</p></div><a class="ec-home-v3-text-link" href="#/directory">مشاهدهٔ اعضا <i class="bi bi-arrow-left" aria-hidden="true"></i></a></div>'+
          '<div class="ec-home-v4-services">'+serviceMarkup+'</div>'+
        '</section>'+
        '<section class="ec-home-v4-section">'+
          '<div class="ec-home-v4-section-head"><div><span class="ec-home-v4-eyebrow">اعتماد و اعتبار</span><h2>چهره‌های تأییدشدهٔ انجمن.</h2><p>با اعضایی آشنا شو که هویت حرفه‌ای آن‌ها بررسی شده است.</p></div><a class="ec-home-v3-text-link" href="#/directory">همهٔ اعضا <i class="bi bi-arrow-left" aria-hidden="true"></i></a></div>'+
          '<div class="ec-home-v4-members">'+memberMarkup+'</div>'+
        '</section>'+
        '<section class="ec-home-v4-section ec-home-v4-community">'+
          '<div class="ec-home-v4-social-panel"><span class="ec-home-v4-eyebrow">در ارتباط بمان</span><h2>جریان انجمن را دنبال کن.</h2><p>خبرها، اطلاعیه‌ها و فعالیت‌های رسمی را از کانال‌های انجمن دنبال کن.</p><div class="ec-home-v4-socials">'+socialMarkup+'</div></div>'+
          '<div class="ec-home-v4-feedback-panel" id="contact"><span class="ec-home-v4-eyebrow">بازخورد تو مهم است</span><h2>کمک کن بهتر شویم.</h2><p>پیشنهاد یا مشکلی داری؟ پیام تو مستقیم به تیم انجمن می‌رسد.</p>'+
            '<form class="ec-feedback-form" id="ecFeedbackForm">'+
              '<label for="ecFeedbackCategory">موضوع پیام</label><select id="ecFeedbackCategory" name="category" required><option value="general">نظر کلی</option><option value="suggestion">پیشنهاد</option><option value="issue">گزارش مشکل</option><option value="other">سایر</option></select>'+
              '<label for="ecFeedbackMessage">متن پیام</label><textarea id="ecFeedbackMessage" name="message" minlength="5" maxlength="2000" rows="4" required placeholder="پیامت را اینجا بنویس…"></textarea>'+
              '<button class="ec-home-v4-primary" type="submit">ارسال بازخورد <i class="bi bi-arrow-left" aria-hidden="true"></i></button><p class="ec-form-status" id="ecFeedbackStatus" role="status" aria-live="polite"></p>'+
            '</form>'+
          '</div>'+
        '</section>'+
      '</div>';

    loadPublishedCourseCount();
  }

  function updateDirectorySnapshot(){
    const total=document.getElementById("ec-directory-total");
    const verified=document.getElementById("ec-directory-verified");
    const employers=document.getElementById("ec-directory-employers");
    if(total)total.textContent=fa(EDS.length);
    if(verified)verified.textContent=fa(EDS.filter(editor=>editor.is_verified===true).length);
    if(employers)employers.textContent=fa(Array.isArray(EMPLOYERS)?EMPLOYERS.length:0);
  }

  function updateDirectoryResultCount(){
    const host=document.getElementById("elist");
    const target=document.getElementById("ecDirectoryResultCount");
    if(!host||!target)return;
    const count=host.querySelectorAll(".ec-member-card").length;
    target.textContent=fa(count)+" نتیجه";
  }

  function syncDirectoryTypeControls(){
    const select=document.getElementById("directoryType");
    if(!select)return;
    const isEmployers=select.value==="employers";
    document.querySelectorAll("[data-directory-type-button]").forEach(button=>{
      const active=button.dataset.directoryTypeButton===select.value;
      button.classList.toggle("is-active",active);
      button.setAttribute("aria-pressed",String(active));
    });
    const professionField=document.getElementById("ecDirectoryProfessionField");
    const professionSelect=document.getElementById("directoryProfession");
    if(professionField)professionField.classList.toggle("is-disabled",isEmployers);
    if(professionSelect)professionSelect.disabled=isEmployers;
  }

  function renderDirectoryPage(){
    VIEW="directory";
    const professions=["همه",...PROFESSIONS.map(item=>item.label)];
    app().innerHTML=
      '<main class="ec-page-v2 ec-directory-page">'+
        '<header class="ec-directory-hero">'+
          '<div class="ec-directory-hero-copy"><span class="ec-page-v2-kicker"><i class="bi bi-people" aria-hidden="true"></i> شبکهٔ اعضای انجمن</span><h1>آدم‌های خلاق،<br><em>یک‌جا کنار هم.</em></h1><p>ادیتورها و کارفرماهای انجمن را پیدا کن، تخصص‌ها را بررسی کن و با افراد مناسب برای همکاری آشنا شو.</p><a class="ec-directory-join" href="#/join/editor">درخواست عضویت در انجمن <i class="bi bi-arrow-left" aria-hidden="true"></i></a></div>'+
          '<div class="ec-directory-snapshot" aria-label="آمار اعضای انجمن">'+
            '<div><span>ادیتور ثبت‌شده</span><strong id="ec-directory-total">'+fa(EDS.length)+'</strong></div>'+
            '<div><span>هویت تأییدشده</span><strong id="ec-directory-verified">'+fa(EDS.filter(editor=>editor.is_verified===true).length)+'</strong></div>'+
            '<div><span>کارفرمای تأییدشده</span><strong id="ec-directory-employers">'+fa(Array.isArray(EMPLOYERS)?EMPLOYERS.length:0)+'</strong></div>'+
          '</div>'+
        '</header>'+

        '<section class="ec-directory-workspace" aria-label="جستجو و فهرست اعضا">'+
          '<div class="ec-directory-workspace-head"><div><span class="ec-home-v3-eyebrow">فهرست انجمن</span><h2>چه کسی را می‌خواهی پیدا کنی؟</h2></div><span class="ec-directory-result-count" id="ecDirectoryResultCount">در حال آماده‌سازی…</span></div>'+
          '<div class="ec-directory-type-switch" role="group" aria-label="نوع اعضا">'+
            '<button type="button" data-directory-type-button="editors" class="is-active" aria-pressed="true"><i class="bi bi-palette2" aria-hidden="true"></i> ادیتورها</button>'+
            '<button type="button" data-directory-type-button="employers" aria-pressed="false"><i class="bi bi-briefcase" aria-hidden="true"></i> کارفرماها</button>'+
            '<select id="directoryType" class="ec-visually-hidden" tabindex="-1" aria-hidden="true"><option value="editors">ادیتورها</option><option value="employers">کارفرماها</option></select>'+
          '</div>'+
          '<div class="ec-directory-filters">'+
            '<label class="ec-directory-search"><i class="bi bi-search" aria-hidden="true"></i><input id="q" type="search" value="'+esc(FILTER.q)+'" placeholder="جستجوی نام، تخصص، مهارت یا شهر…" autocomplete="off"></label>'+
            '<label class="ec-directory-filter" id="ecDirectoryProfessionField"><span>حرفه</span><select id="directoryProfession" aria-label="فیلتر بر اساس حرفه">'+professions.map(label=>'<option value="'+esc(label)+'" '+(label===FILTER.profession?"selected":"")+'>'+esc(label==="همه"?"همهٔ حرفه‌ها":label)+'</option>').join("")+'</select></label>'+
            '<label class="ec-directory-filter"><span>مرتب‌سازی</span><select id="directorySort" class="directory-sort" aria-label="مرتب‌سازی فهرست"></select></label>'+
          '</div>'+
          '<div class="ec-directory-results" id="elist"><div class="ec-loading">در حال دریافت فهرست اعضا…</div></div>'+
        '</section>'+
        '<div class="ec-directory-bottom-note"><i class="bi bi-shield-check" aria-hidden="true"></i><span>پروفایل ادیتورها و کارفرماهای نمایش‌داده‌شده از حساب‌های تأییدشدهٔ انجمن هستند.</span></div>'+
      '</main>';

    const typeSelect=document.getElementById("directoryType");
    typeSelect.value=directoryMode;
    updateDirectorySortOptions(directoryMode);
    syncDirectoryTypeControls();
    renderDirectory();
    updateDirectorySnapshot();

    document.querySelectorAll("[data-directory-type-button]").forEach(button=>{
      button.addEventListener("click",()=>{
        if(!typeSelect)return;
        typeSelect.value=button.dataset.directoryTypeButton;
        typeSelect.dispatchEvent(new Event("change",{bubbles:true}));
      });
    });

    typeSelect.addEventListener("change",()=>{
      directoryMode=typeSelect.value==="employers"?"employers":"editors";
      updateDirectorySortOptions(directoryMode);
      syncDirectoryTypeControls();
      renderDirectory();
    });

    loadEmployers();
  }

  function renderProjectsPage(){
    VIEW="projects";
    const currentEditor=ROLE==="editor"?EDS.find(editor=>editor.id===MY_ID):null;
    const editorProfessions=currentEditor?professionLabels(currentEditor.professions||[]):[];
    let pageContent="";

    if(ROLE==="employer"){
      pageContent=
        '<section class="ec-project-gate ec-project-gate-employer">'+
          '<span class="ec-project-gate-icon"><i class="bi bi-kanban" aria-hidden="true"></i></span>'+
          '<span class="ec-home-v3-eyebrow">پنل کارفرما</span><h2>پروژه‌هایت را از پنل خودت مدیریت کن.</h2>'+
          '<p>از آنجا می‌توانی درخواست تازه ثبت کنی، پیشنهادهای ادیتورها را بررسی کنی و سفارش‌هایت را مدیریت کنی.</p>'+
          '<a class="ec-home-v3-primary" href="#/employer-panel">رفتن به پنل کارفرما <i class="bi bi-arrow-left" aria-hidden="true"></i></a>'+
        '</section>';
    }else if(ROLE!=="editor"&&ROLE!=="admin"){
      pageContent=
        '<section class="ec-project-gate">'+
          '<span class="ec-project-gate-icon"><i class="bi bi-lock" aria-hidden="true"></i></span>'+
          '<span class="ec-home-v3-eyebrow">دسترسی اعضا</span><h2>فرصت‌های همکاری منتظر تخصص تو هستند.</h2>'+
          '<p>تابلوی پروژه‌ها برای ادیتوران تأییدشدهٔ انجمن در دسترس است. برای دیدن سفارش‌های متناسب با تخصصت، وارد حساب ادیتور شو یا درخواست عضویت ثبت کن.</p>'+
          '<div class="ec-project-gate-actions"><a class="ec-home-v3-primary" href="#/account">ورود به حساب <i class="bi bi-arrow-left" aria-hidden="true"></i></a><a class="ec-home-v3-secondary" href="#/join/editor">درخواست عضویت</a></div>'+
        '</section>';
    }else{
      const roleLabel=ROLE==="admin"?"دسترسی مدیریت":"حساب ادیتور تأییدشده";
      const professionText=ROLE==="admin"?"مدیر انجمن به همهٔ پروژه‌های منتشرشده دسترسی دارد.":editorProfessions.length?editorProfessions.join("، "):"حرفه‌ای برای پروفایل تو ثبت نشده است.";
      pageContent=
        '<section class="ec-project-member-strip">'+
          '<div class="ec-project-member-icon"><i class="bi '+(ROLE==="admin"?"bi-shield-check":"bi-person-check")+'" aria-hidden="true"></i></div>'+
          '<div><span>'+esc(roleLabel)+'</span><strong>'+(ROLE==="admin"?"مشاهدهٔ همهٔ پروژه‌ها":"پروژه‌های مرتبط با تخصص تو")+'</strong><small>'+esc(professionText)+'</small></div>'+
          (ROLE==="editor"&&MY_ID?'<a href="#/editor/'+encodeURIComponent(MY_ID)+'">پروفایل من <i class="bi bi-arrow-left" aria-hidden="true"></i></a>':"")+
        '</section>'+
        '<section class="ec-project-feed">'+
          '<div class="ec-project-feed-head"><div><span class="ec-home-v3-eyebrow">تابلوی فرصت‌ها</span><h2>پروژه‌های منتشرشده</h2><p>پروژه‌ها را بررسی کن و برای سفارش‌های متناسب با حرفه‌ات پیشنهاد بفرست.</p></div><span class="ec-project-live-count" id="ecProjectCount">در حال دریافت…</span></div>'+
          '<div id="employerRequestsBoard" class="ec-project-grid" aria-live="polite"><div class="ec-loading">در حال دریافت پروژه‌های منتشرشده…</div></div>'+
        '</section>';
    }

    app().innerHTML=
      '<main class="ec-page-v2 ec-project-page">'+
        '<header class="ec-project-hero">'+
          '<div><span class="ec-page-v2-kicker"><i class="bi bi-briefcase" aria-hidden="true"></i> فرصت‌های همکاری انجمن</span><h1>پروژهٔ بعدی<br><em>می‌تواند شروع تو باشد.</em></h1><p>سفارش‌های منتشرشده را بررسی کن، زمان و بودجه را ببین و در صورت تناسب، پیشنهاد همکاری خودت را ثبت کن.</p></div>'+
          '<div class="ec-project-hero-mark"><i class="bi bi-kanban" aria-hidden="true"></i><span>فرصت‌های واقعی<br>برای تخصص‌های واقعی</span></div>'+
        '</header>'+
        pageContent+
      '</main>';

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

  function updateDirectoryStatsAndResults(){
    updateDirectorySnapshot();
    updateDirectoryResultCount();
  }

  const originalRenderList=renderList;
  renderList=function(){
    originalRenderList();
    updateDirectoryResultCount();
  };

  const originalRenderEmployers=renderEmployers;
  renderEmployers=function(){
    originalRenderEmployers();
    updateDirectoryResultCount();
  };

  edRow=function(editor){
    const avatar=editor.avatar_url
      ?'<img src="'+esc(editor.avatar_url)+'" alt="" loading="lazy" decoding="async">'
      :'<span>'+esc(editor.avatar_emoji||ini(editor.name))+'</span>';
    const tags=professionLabels(editor.professions||[]).slice(0,3);
    const meta=[];
    if(editor.city)meta.push('<span><i class="bi bi-geo-alt" aria-hidden="true"></i>'+esc(editor.city)+'</span>');
    if(Number(editor.exp)>0)meta.push('<span><i class="bi bi-clock" aria-hidden="true"></i>'+fa(editor.exp)+' سال سابقه</span>');
    if(Number(editor.projects)>0)meta.push('<span><i class="bi bi-collection" aria-hidden="true"></i>'+fa(editor.projects)+' پروژه</span>');
    return '<article class="erow ec-member-card ec-member-editor" data-go="#/editor/'+encodeURIComponent(editor.id)+'" tabindex="0" role="link" aria-label="مشاهدهٔ پروفایل '+esc(editor.name)+'">'+
      '<span class="ec-member-avatar">'+avatar+'</span>'+
      '<span class="ec-member-main">'+
        '<span class="ec-member-title"><strong>'+esc(editor.name)+'</strong>'+(editor.is_verified===true?'<i class="bi bi-patch-check-fill verified-badge" role="img" aria-label="هویت تأییدشده" title="هویت تأییدشده"></i>':'')+'</span>'+
        '<span class="ec-member-role">'+esc(editor.role||"ادیتور انجمن")+'</span>'+
        (editor.short?'<span class="ec-member-description">'+esc(editor.short)+'</span>':"")+
        '<span class="ec-member-tags">'+(tags.length?tags.map(tag=>'<em>'+esc(tag)+'</em>').join(""):'<em>عضو انجمن</em>')+'</span>'+
      '</span>'+
      '<span class="ec-member-aside">'+
        (meta.length?'<span class="ec-member-meta">'+meta.join("")+'</span>':'<span class="ec-member-meta"><span><i class="bi bi-person-check" aria-hidden="true"></i> پروفایل فعال</span></span>')+
        (ROLE==="admin"?'<button class="ec-member-admin" type="button" data-admin-edit="'+esc(editor.id)+'">ویرایش <i class="bi bi-pencil" aria-hidden="true"></i></button>':'<span class="ec-member-open">مشاهدهٔ پروفایل <i class="bi bi-arrow-up-left" aria-hidden="true"></i></span>')+
      '</span>'+
    '</article>';
  };

  employerRow=function(employer){
    const displayName=employer.display_name||"کارفرما";
    return '<article class="erow employer-row ec-member-card ec-member-employer" data-go="#/employer/'+encodeURIComponent(employer.id)+'" tabindex="0" role="link" aria-label="مشاهدهٔ پروفایل '+esc(displayName)+'">'+
      '<span class="ec-member-avatar ec-member-employer-avatar"><i class="bi bi-building" aria-hidden="true"></i></span>'+
      '<span class="ec-member-main">'+
        '<span class="ec-member-title"><strong>'+esc(displayName)+'</strong></span>'+
        '<span class="ec-member-role">کارفرمای انجمن</span>'+
        '<span class="ec-member-description">'+(employer.city?'فعال در '+esc(employer.city):"پروفایل کارفرمای تأییدشده")+'</span>'+
        '<span class="ec-member-tags"><em>کارفرما</em></span>'+
      '</span>'+
      '<span class="ec-member-aside">'+
        '<span class="ec-member-meta"><span><i class="bi bi-calendar-check" aria-hidden="true"></i> عضو انجمن</span></span>'+
        '<span class="ec-member-open">مشاهدهٔ پروفایل <i class="bi bi-arrow-up-left" aria-hidden="true"></i></span>'+
      '</span>'+
    '</article>';
  };

  employerRequestCard=function(request,alreadyOffered=false){
    const employer=Array.isArray(request.employers)?request.employers[0]:request.employers;
    const profession=PROFESSIONS.find(item=>item.id===request.profession_id)?.label||"حرفه نامشخص";
    const amount=Number(request.price_amount||0);
    const price=amount>0?amount.toLocaleString("fa-IR")+" تومان":"بودجه توافقی";
    const deadlineDate=formatIranDateTime(request.deadline,{dateStyle:"medium",timeStyle:"short"});
    const days=Number(request.deadline_days);
    const deadline=Number.isInteger(days)&&days>0?fa(days)+" روز · تا "+deadlineDate:deadlineDate;
    const created=formatIranDateTime(request.created_at,{dateStyle:"medium"});
    const offerAction=ROLE==="editor"
      ?(alreadyOffered
        ?'<div class="order-offer-submitted"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> پیشنهادت برای این پروژه ثبت شده است.</div>'
        :'<button type="button" class="ec-project-apply" data-order-offer-start data-request-id="'+esc(request.id)+'" data-request-title="'+esc(request.title)+'" data-employer-id="'+esc(request.employer_id)+'">ارسال پیشنهاد همکاری <i class="bi bi-arrow-left" aria-hidden="true"></i></button>')
      :"";
    return '<article class="employer-request-card ec-project-card">'+
      '<div class="ec-project-card-top"><span class="ec-project-profession"><i class="bi bi-tag" aria-hidden="true"></i>'+esc(profession)+'</span><time>'+esc(created)+'</time></div>'+
      '<h3>'+esc(request.title)+'</h3>'+
      '<p class="ec-project-description">'+esc(request.description)+'</p>'+
      '<div class="ec-project-facts">'+
        '<div><small>بودجهٔ پیشنهادی</small><strong>'+esc(price)+'</strong></div>'+
        '<div><small>مهلت انجام</small><strong>'+esc(deadline)+'</strong></div>'+
      '</div>'+
      '<div class="ec-project-owner"><span><i class="bi bi-building" aria-hidden="true"></i> '+esc(employer?.display_name||"کارفرما")+'</span>'+(employer?.city?'<span><i class="bi bi-geo-alt" aria-hidden="true"></i> '+esc(employer.city)+'</span>':"")+'</div>'+
      offerAction+
    '</article>';
  };

  const originalLoadEmployerRequests=loadEmployerRequests;
  loadEmployerRequests=async function(){
    await originalLoadEmployerRequests();
    const host=document.getElementById("employerRequestsBoard");
    const count=document.getElementById("ecProjectCount");
    if(host&&count){
      const total=host.querySelectorAll(".employer-request-card").length;
      count.textContent=fa(total)+" پروژه";
    }
  };

  const originalLoadEmployers=loadEmployers;
  loadEmployers=async function(){
    await originalLoadEmployers();
    if(VIEW==="directory"){
      updateDirectorySnapshot();
      if(document.getElementById("directoryType")?.value==="employers")renderEmployers();
    }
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
    nav.querySelectorAll('a[href="#about"],a[href="#services"],a[href="#/directory"],a[href="#/projects"],a[href="academy.html"],a[href="academy.html?view=teachers"],a[href="#/news"],a[href="#/leaderboard"]').forEach(link=>link.remove());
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
    let active="#/";
    if(hash.startsWith("#/directory")||hash.startsWith("#/editor/")||hash.startsWith("#/employer/")||hash==="#editors"||hash==="#/#editors")active="#/directory";
    else if(hash.startsWith("#/projects")||hash==="#announcements"||hash.startsWith("#/employer-panel"))active="#/projects";
    else if(hash.startsWith("#/news"))active="#/news";
    else if(hash.startsWith("#/leaderboard"))active="#/leaderboard";
    else if(hash.startsWith("#/join")||hash.startsWith("#/verification"))active="#/join";
    else if(hash==="#"||hash==="#/"||hash==="#about"||hash==="#services"||hash.startsWith("#/account"))active="#/";
    else active=null;
    nav.querySelectorAll("[data-floating-route]").forEach(link=>{
      const current=link.dataset.floatingRoute===active;
      link.classList.toggle("is-active",current);
      if(current)link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    });
    const more=nav.querySelector("[data-more-toggle]");
    const moreActive=active===null;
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

  function syncShellNavigation(){syncFloatingNav();}
  window.addEventListener("hashchange",syncShellNavigation);
  syncShellNavigation();
})();