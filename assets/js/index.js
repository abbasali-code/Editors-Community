
if (!window.supabase || typeof window.supabase.createClient !== "function") {
  const app = document.getElementById("app");
  if (app) app.innerHTML = '<section style="max-width:680px;margin:12vh auto;padding:28px;text-align:center;background:var(--s1,#FFFFFF);border:1px solid var(--pri,#E7B84B);border-radius:16px;color:var(--tx,#1D2A31)"><h2>اتصال به کتابخانه سرویس ناموفق بود</h2><p>فایل موردنیاز سایت از سرورهای توزیع بارگذاری نشد. اتصال اینترنت را بررسی و صفحه را دوباره بارگذاری کن.</p><button onclick="location.reload()" style="padding:10px 20px;border:0;border-radius:10px;background:var(--pri,#E7B84B);color:var(--tx,#1D2A31);cursor:pointer">تلاش دوباره</button></section>';
  throw new Error("Supabase SDK failed to load from available CDNs.");
}

/* ==================================================
   متن‌های رابط (همه قابل ویرایش از پنل مدیریت)
   ================================================== */
const UI_DEFAULT = {
    navAdmin: 'مدیریت', navAdminIn: 'پنل مدیریت',
    footerQuick: 'دسترسی سریع', footerContact: 'تماس', footerBadge: 'ساخته‌شده با عشق و هنر',
    searchPlaceholder: 'جستجوی نام، تخصص یا مهارت…', noEditors: 'ادیتوری با این مشخصات پیدا نشد',
    cardAdminBtn: 'ویرایش در پنل', backToEditors: '← بازگشت به ادیتورها',
    notFoundTitle: 'ادیتور پیدا نشد', notFoundText: 'این پروفایل وجود ندارد یا حذف شده است.',
    editorWord: 'ادیتور', ofWord: 'از', aboutTitle: 'درباره‌ی', skillsTitle: 'مهارت‌ها', noSkills: 'مهارتی ثبت نشده است.',
    infoTitle: 'اطلاعات', expLabel: 'سابقه‌ی کار', yearsWord: 'سال', projectsLabel: 'تعداد پروژه', cityLabel: 'شهر',
    availLabel: 'وضعیت همکاری', emailLabel: 'ایمیل', instaLabel: 'اینستاگرام', sendBtn: 'ارسال پیام',
    portfolioTitle: 'نمونه‌کارها', viewLinkText: 'مشاهده ↗', soonText: 'به‌زودی', testimonialTitle: 'نظر کارفرما',
    prevLabel: '← ادیتور قبلی', nextLabel: 'ادیتور بعدی →', adminEditLink: 'ویرایش این ادیتور در پنل',
    editorLoginTitle: 'ورود به پنل این ادیتور', editorLoginBtn: 'ورود ادیتور', editorPassLabel: 'رمز پنل این ادیتور',
    editorNoPass: 'این ادیتور هنوز رمز پنل ندارد. از مدیر بخواهید رمز تعیین کند.', editorWrongPass: 'رمز اشتباه است',
    editorPanelTitle: 'پنل ویرایش پروفایل', editorSaveBtn: 'ذخیره‌ی پروفایل', editorLogoutBtn: 'خروج از پنل ادیتور',
    editorSaved: 'پروفایل ذخیره شد ✓',
    loginBadge: 'ورود مدیر', loginTitle: 'پنل مدیریت', passLabel: 'رمز عبور', loginBtn: 'ورود', wrongPass: 'رمز عبور اشتباه است',
    tabEditors: 'ادیتورها', tabContent: 'متن‌ها و بخش‌ها', tabLook: 'رنگ، فونت و جلوه‌ها', viewSiteBtn: 'مشاهده‌ی سایت', logoutBtn: 'خروج',
    saveAllBtn: 'ذخیره‌ی همه‌ی تغییرات', resetBtn: 'بازگشت به پیش‌فرض', saveHint: 'تغییرات متن‌ها و ظاهر را اینجا ذخیره کنید',
    dirtyText: 'تغییرات ذخیره‌نشده دارید', savedText: 'همه‌ی تغییرات ذخیره شده است',
    editorsManageTitle: 'مدیریت ادیتورها', addEditorBtn: '+ افزودن ادیتور جدید',
    editorsHelp: 'نام و تخصص هر ادیتور را مستقیم اینجا تغییر دهید و «ذخیره» را بزنید. نمونه‌کار، شهر و رمز پنل ادیتور از «ویرایش کامل» تنظیم می‌شوند.',
    saveRowBtn: 'ذخیره', fullEditBtn: 'ویرایش کامل', showBtn: 'نمایش', deleteBtn: 'حذف', noEditorsYet: 'هنوز ادیتوری ثبت نشده است',
    addItemBtn: '+ افزودن مورد', removeItemBtn: 'حذف این مورد', itemWord: 'مورد',
    modalEditTitle: 'ویرایش ادیتور', modalNewTitle: 'ادیتور جدید', fName: 'نام و نام خانوادگی', fRole: 'تخصص', fShort: 'معرفی کوتاه',
    fBio: 'بیوگرافی', fExp: 'سابقه (سال)', fProjects: 'تعداد پروژه', fSkills: 'مهارت‌ها (با کاما جدا کنید)', fCity: 'شهر', fAvail: 'وضعیت همکاری',
    fTesti: 'نظر کارفرما (اختیاری)', fPortfolio: 'نمونه‌کارها (هر خط: عنوان | لینک)', fColor: 'رنگ', fPass: 'رمز پنل این ادیتور (خالی = بدون تغییر)',
    saveBtnModal: 'ذخیره', cancelBtn: 'انصراف', nameRequired: 'نام ادیتور الزامی است',
    welcomeBadge: 'ادیتور ویژه‌ی امروز', callBtn: 'تماس تلفنی',
    demoBanner: '',
    connError: 'اتصال به سرور برقرار نشد.', toastLoggedOut: 'از پنل مدیریت خارج شدید', toastSaved: 'همه‌ی تغییرات ذخیره شد ✓',
    toastReset: 'تنظیمات به حالت اولیه برگشت', toastRowSaved: 'ذخیره شد ✓', toastDeleted: 'ادیتور حذف شد',
    toastEdSaved: 'ادیتور به‌روز شد ✓', toastEdAdded: 'ادیتور اضافه شد ✓',
    resetConfirm: 'همه‌ی متن‌ها و تنظیمات ظاهر به حالت اولیه برگردد؟ (ادیتورها تغییر نمی‌کنند)',
    deleteConfirm: 'حذف شود؟'
  };

/* برچسب فارسی هر متن در پنل مدیریت */
const UI_LBL = {
  navAdmin:"دکمه‌ی مدیریت در منو", navAdminIn:"دکمه‌ی پنل (وقتی وارد شده‌اید)", footerQuick:"تیتر لینک‌های فوتر", footerContact:"تیتر تماس فوتر", footerBadge:"متن کنار کپی‌رایت",
  searchPlaceholder:"متن جستجو", noEditors:"پیام نبودن نتیجه", cardAdminBtn:"دکمه‌ی ویرایش روی ردیف ادیتور", backToEditors:"دکمه‌ی بازگشت",
  notFoundTitle:"تیتر ادیتور پیدا نشد", notFoundText:"متن ادیتور پیدا نشد", editorWord:"کلمه‌ی ادیتور", ofWord:"کلمه‌ی «از»", aboutTitle:"تیتر درباره‌ی ادیتور",
  skillsTitle:"تیتر مهارت‌ها", noSkills:"متن نبودن مهارت", infoTitle:"تیتر اطلاعات", expLabel:"برچسب سابقه", yearsWord:"کلمه‌ی سال", projectsLabel:"برچسب تعداد پروژه",
  cityLabel:"برچسب شهر", availLabel:"برچسب وضعیت همکاری", emailLabel:"برچسب ایمیل", instaLabel:"برچسب اینستاگرام", sendBtn:"دکمه‌ی ارسال پیام",
  portfolioTitle:"تیتر نمونه‌کارها", viewLinkText:"متن لینک نمونه‌کار", soonText:"متن نمونه‌کار بدون لینک", testimonialTitle:"تیتر نظر کارفرما",
  prevLabel:"دکمه‌ی ادیتور قبلی", nextLabel:"دکمه‌ی ادیتور بعدی", adminEditLink:"دکمه‌ی ویرایش در پروفایل",
  editorLoginTitle:"تیتر ورود ادیتور", editorLoginBtn:"دکمه‌ی ورود ادیتور", editorPassLabel:"برچسب رمز ادیتور", editorNoPass:"پیام نداشتن رمز",
  editorWrongPass:"پیام رمز اشتباه", editorPanelTitle:"تیتر پنل ادیتور", editorSaveBtn:"دکمه‌ی ذخیره‌ی پروفایل", editorLogoutBtn:"دکمه‌ی خروج ادیتور", editorSaved:"پیام ذخیره‌ی پروفایل",
  loginBadge:"برچسب صفحه‌ی ورود", loginTitle:"تیتر صفحه‌ی ورود", passLabel:"برچسب رمز عبور", loginBtn:"دکمه‌ی ورود", wrongPass:"پیام رمز اشتباه مدیر",
  tabEditors:"تب ادیتورها", tabContent:"تب متن‌ها", tabLook:"تب ظاهر", viewSiteBtn:"دکمه‌ی مشاهده‌ی سایت", logoutBtn:"دکمه‌ی خروج",
  saveAllBtn:"دکمه‌ی ذخیره", resetBtn:"دکمه‌ی بازگشت به پیش‌فرض", saveHint:"راهنمای ذخیره", dirtyText:"وضعیت: ذخیره‌نشده", savedText:"وضعیت: ذخیره‌شده",
  editorsManageTitle:"تیتر مدیریت ادیتورها", addEditorBtn:"دکمه‌ی افزودن ادیتور", editorsHelp:"راهنمای پنل ادیتورها",
  saveRowBtn:"دکمه‌ی ذخیره‌ی ردیف", fullEditBtn:"دکمه‌ی ویرایش کامل", showBtn:"دکمه‌ی نمایش", deleteBtn:"دکمه‌ی حذف", noEditorsYet:"پیام نبودن ادیتور",
  addItemBtn:"دکمه‌ی افزودن مورد", removeItemBtn:"دکمه‌ی حذف مورد", itemWord:"کلمه‌ی مورد",
  modalEditTitle:"تیتر فرم ویرایش", modalNewTitle:"تیتر فرم ادیتور جدید", fName:"فیلد نام", fRole:"فیلد تخصص", fShort:"فیلد معرفی کوتاه", fBio:"فیلد بیوگرافی",
  fExp:"فیلد سابقه", fProjects:"فیلد تعداد پروژه", fSkills:"فیلد مهارت‌ها", fCity:"فیلد شهر", fAvail:"فیلد وضعیت همکاری", fTesti:"فیلد نظر کارفرما",
  fPortfolio:"فیلد نمونه‌کارها", fColor:"برچسب رنگ", fPass:"فیلد رمز ادیتور", saveBtnModal:"دکمه‌ی ذخیره‌ی فرم", cancelBtn:"دکمه‌ی انصراف", nameRequired:"پیام نام الزامی",
  welcomeBadge:"برچسب ادیتور ویژه", callBtn:"دکمه‌ی تماس تلفنی", demoBanner:"نوار نسخه‌ی نمایشی",
  connError:"پیام قطع اتصال", toastLoggedOut:"پیام خروج", toastSaved:"پیام ذخیره‌ی تنظیمات", toastReset:"پیام بازگشت به پیش‌فرض", toastRowSaved:"پیام ذخیره‌ی ردیف",
  toastDeleted:"پیام حذف", toastEdSaved:"پیام به‌روزرسانی ادیتور", toastEdAdded:"پیام افزودن ادیتور", resetConfirm:"پرسش تأیید بازگشت", deleteConfirm:"پرسش تأیید حذف"
};

/* ==================================================
   داده‌ی پشتیبان (فقط وقتی سرور در دسترس نباشد)
   ================================================== */
const YELLOW_THEME = {bg:"#F5F2EA",surface:"#FFFFFF",surface2:"#EDE8DD",primary:"#E7B84B",primary2:"#E7B84B",accent:"#E7B84B",text:"#1D2A31",muted:"#66777A"};
const FALLBACK_CFG = {
  brand:"انجمن ادیتوران طراحی", brandSub:"جامعه‌ی ادیتورهای حرفه‌ای ایران",
  fonts:{display:"Jomhuria",body:"Vazirmatn"},
  customFonts:[],
  colors:{...YELLOW_THEME},
  effects:{grain:false,aurora:false,reveal:true},
  nav:{about:"درباره",editors:"ادیتورها",services:"خدمات",process:"روند کار",testimonials:"نظرات",faq:"سوالات",contact:"تماس"},
  hero:{show:true,eyebrow:"عضویت در جامعه‌ی ادیتورهای حرفه‌ای",line1:"ادیتورهای",line2:"حرفه‌ای ایران",line3:"را بشناسید",sub:"ادیتورهای برتر را پیدا کنید و نمونه‌کارهایشان را ببینید.",btn1:"مشاهده ادیتورها",btn2:"همکاری با ما"},
  stats:[{label:"ادیتور فعال",value:"20"},{label:"سال میانگین تجربه",value:"4"},{label:"رضایت کارفرماها",value:"96٪"}],
  about:{show:true,title:"درباره‌ی انجمن",text:"انجمن ادیتوران بستری تخصصی برای گردهم‌آوردن ادیتورها، طراحان و فعالان حوزه تولید محتوای دیجیتال است؛ فضایی که در آن هر متخصص می‌تواند با ساخت پروفایل اختصاصی، مهارت‌ها، سوابق و نمونه‌کارهای خود را معرفی کند و مسیر دیده‌شدن و دریافت فرصت‌های حرفه‌ای را هموارتر سازد. در سوی دیگر، کارفرمایان امکان دارند نیازهای خود را در قالب سفارش ثبت کنند، پیشنهادهای قیمتی و زمانی متخصصان را بررسی و فرد مناسب پروژه‌شان را انتخاب کنند. هدف انجمن، ساده‌ترکردن مسیر آشنایی و همکاری میان دو گروه، ایجاد بستری منظم برای معرفی توانمندی‌ها و فراهم‌کردن فرصت رشد و همکاری مؤثر در جامعه طراحی و تولید محتواست.",pillars:[{title:"معرفی تخصص‌ها",text:"پروفایل اختصاصی ادیتورها همراه با مهارت‌ها، سوابق و نمونه‌کارها."},{title:"فرصت‌های همکاری",text:"انتشار سفارش توسط کارفرما و دریافت پیشنهاد قیمت و زمان از ادیتورها."},{title:"ارتباط و همکاری",text:"مقایسه‌ی پیشنهادها، انتخاب ادیتور و گفت‌وگوی اختصاصی برای هماهنگی و تبادل فایل."}]},
  editors:{show:true,title:"ادیتورهای انجمن",sub:"روی هر ردیف کلیک کنید تا پروفایل ادیتور را ببینید."},
  leaderboards:{},
  services:{show:true,title:"چه کارهایی انجام می‌دهیم",sub:"از تدوین کلیپ تا پروژه‌ی سینمایی.",items:[{title:"تامنیل",text:"طراحی کاورهای جذاب و حرفه‌ای برای ویدیوها و محتوای شبکه‌های اجتماعی."},{title:"پروفایل معاملاتی",text:"طراحی گرافیکی پروفایل‌های معاملاتی با چیدمانی منظم و متناسب با هویت بصری."},{title:"پوستر تبلیغات",text:"طراحی پوسترهای تبلیغاتی برای معرفی محصولات، خدمات و کمپین‌های برندها."},{title:"طراحی لوگو",text:"خلق نشان اختصاصی و ماندگار برای معرفی هویت بصری کسب‌وکارها."},{title:"تایپوگرافی",text:"طراحی خلاقانه حروف و ترکیب‌بندی نوشته‌ها برای انتقال بهتر پیام."},{title:"موشن گرافیک",text:"ساخت انیمیشن‌های گرافیکی و تیزرهای کوتاه برای معرفی ایده‌ها و برندها."}]},
  process:{show:true,title:"از ایده تا تحویل",sub:"چهار گام ساده.",steps:[{title:"گفتگو",text:"نیاز و بودجه را مشخص می‌کنیم."},{title:"انتخاب ادیتور",text:"بهترین گزینه را پیشنهاد می‌دهیم."},{title:"ساخت",text:"نسخه‌ی اولیه را می‌بینید."},{title:"تحویل",text:"فایل نهایی تحویل می‌شود."}]},
  testimonials:{show:true,title:"نظر کارفرماها",sub:"تجربه‌ی همکاران.",items:[{name:"مهرداد ک.",role:"مدیر برند",text:"کیفیت تحویل از انتظار بالاتر بود."}]},
  faq:{show:true,title:"سوالات متداول",items:[{q:"چطور عضو شوم؟",a:"با ما تماس بگیرید و نمونه‌کار بفرستید."}]},
  contact:{show:true,title:"آماده‌ی شروع هستید؟",text:"ادیتور مناسب پروژه‌ی خود را پیدا کنید.",email:"info@editors-association.ir",phone:"۰۲۱-۱۲۳۴۵۶۷۸",rubika:"",address:"تهران، ایران",btn:"ارسال ایمیل"},
  popup:{show:false,title:"",text:"",btn:"",delaySec:3},
  footer:{about:"انجمن ادیتوران؛ جامعه‌ای برای ادیتورهای حرفه‌ای ایران.",copy:"تمامی حقوق محفوظ است."},
  ui: UI_DEFAULT
};
const FALLBACK_NAMES = ["علی رضایی","سارا محمدی","امیر حسینی","نرگس کریمی","مهدی احمدی","زهرا جعفری","رضا نوروزی","پریسا اکبری","حامد صادقی","الهام یوسفی","کامران فلاحی","مریم قاسمی","بابک شریفی","سپیده امینی","آرش موسوی"];
const FALLBACK_ROLES = ["ادیتور ویدیو","ادیتور عکس","موشن‌گرافیک","تدوین صدا","ادیتور متن","ادیتور یوتیوب","ادیتور تبلیغاتی","کالریست","ادیتور مستند","ادیتور کلیپ کوتاه","تدوین سینمایی","ادیتور پادکست","طراح تیزر","ادیتور وبینار","ادیتور رویداد"];
const FALLBACK_ED = FALLBACK_NAMES.map((name,i)=>({
  id:"ed"+(i+1), name, role:FALLBACK_ROLES[i],
  short:"متخصص در پروژه‌های برند و تولید محتوای حرفه‌ای.", bio:"نام "+name+" از ادیتورهای فعال انجمن است.",
  exp:3+(i%9), projects:20+i*7, email:"editor"+(i+1)+"@example.ir", insta:"@editor_"+(i+1),
  skills:["Premiere Pro","DaVinci Resolve","Color Grading"], color:"#E7B84B",
  city:"تهران", availability:"آماده‌ی همکاری", testimonial:"", portfolio:[]
}));

/* ==================================================
   وضعیت و ثابت‌ها
   ================================================== */
let CFG = null, EDS = [], EMPLOYERS = [], ROLE = null, MY_ID = null, MY_EMPLOYER_NAME = "", MY_NAV_PROFILE = null, OFFLINE = false;
let editorNotificationChannel = null;
const seenEditorNotifications = new Set();
let DRAFT = null, DIRTY = false, VIEW = "", FILTER = {profession:"همه", q:""}, FCOLOR = "#E7B84B";
let DIRECTORY_SORT = "newest";
const SECS = ["about","editors","services","process","contact"];
const FONTS = ["Jomhuria","Vazirmatn","Lalezar","Rakkas","Mirza","Amiri","Reem Kufi"];
const PROFESSIONS = [
  {id:"thumbnail",label:"تامنیل"},{id:"trading-profile",label:"پروفایل معاملاتی"},
  {id:"ad-poster",label:"پوستر تبلیغات"},{id:"logo",label:"طراحی لوگو"},
  {id:"typography",label:"تایپوگرافی"},{id:"motion-graphics",label:"موشن گرافیک"},
  {id:"web-developer",label:"توسعه‌دهنده وب"},{id:"programmer",label:"برنامه‌نویس"},
  {id:"game-developer",label:"توسعه‌دهنده بازی"},{id:"ui-ux",label:"طراحی رابط کاربری (UI/UX)"}
];
function professionLabels(values){return (Array.isArray(values)?values:[]).map(id=>PROFESSIONS.find(item=>item.id===id)?.label).filter(Boolean);}
function professionPicker(selected=[]){
  const ids=Array.isArray(selected)?selected.slice(0,4):[];
  return '<details class="profession-picker"><summary><span>انتخاب حرفه‌ها</span><small data-profession-count>'+fa(ids.length)+' از ۴</small></summary><div class="profession-picker-options">'+PROFESSIONS.map(item=>'<label><input type="checkbox" data-profession-choice value="'+item.id+'" '+(ids.includes(item.id)?"checked":"")+'><span>'+esc(item.label)+'</span></label>').join("")+'</div></details>';
}
function readProfessionSelection(root){return [...(root||document).querySelectorAll("[data-profession-choice]:checked")].map(input=>input.value).slice(0,4);}
function syncProfessionPicker(picker){if(!picker)return;const checks=[...picker.querySelectorAll("[data-profession-choice]")],count=checks.filter(x=>x.checked).length;const label=picker.querySelector("[data-profession-count]");if(label)label.textContent=fa(count)+" از ۴";checks.forEach(input=>{input.disabled=count>=4&&!input.checked;});}
const COLORS = ["#E7B84B","#C9942B","#F5DF9B","#FFFFFF"];
const LONG = ["text","sub","about","a","bio","short","copy","footer","line3","eyebrow","testimonial","about","sub","editorsHelp","saveHint","demoBanner"];
const LABELS = {
  brand:"نام برند", brandSub:"زیرعنوان برند", fonts:"فونت‌ها", display:"فونت تیتر و عنوان‌ها", body:"فونت متن‌ها",
  colors:"رنگ‌ها", bg:"پس‌زمینه", surface:"سطح کارت‌ها", surface2:"سطح دوم", primary:"رنگ اصلی", primary2:"رنگ دوم", accent:"رنگ تاکیدی", text:"رنگ متن", muted:"رنگ متن کم‌رنگ",
  effects:"جلوه‌ها", grain:"دانه‌ی فیلم", aurora:"درخشش پس‌زمینه", reveal:"انیمیشن ورود بخش‌ها",
  nav:"متن منو", hero:"بخش اول (هیرو)", eyebrow:"برچسب بالای تیتر", line1:"خط اول تیتر", line2:"خط دوم تیتر", line3:"خط سوم تیتر", sub:"متن زیر تیتر", btn1:"دکمه‌ی اول", btn2:"دکمه‌ی دوم",
  show:"نمایش این بخش", stats:"آمار", label:"عنوان", value:"مقدار", about:"درباره", title:"عنوان", text:"متن", pillars:"ستون‌ها",
  editors:"ادیتورها", services:"خدمات", items:"موارد", process:"روند کار", steps:"مراحل", faq:"سوالات متداول", q:"سوال", a:"پاسخ",
  testimonials:"نظرات کارفرماها", name:"نام", role:"عنوان یا نقش", contact:"تماس", email:"ایمیل", phone:"تلفن", address:"نشانی", btn:"متن دکمه",
  popup:"پنجره‌ی خوش‌آمد", delaySec:"تأخیر نمایش (ثانیه)", footer:"فوتر", copy:"متن کپی‌رایت", ui:"متن‌های رابط کاربری (همه‌ی نوشته‌های سایت)"
};
const L = k => LABELS[k] || UI_LBL[k] || k;
/* هر نوشته‌ی رابط از تنظیمات خوانده می‌شود؛ اگر نباشد، پیش‌فرض */
const T = k => (CFG && CFG.ui && CFG.ui[k] != null && CFG.ui[k] !== "") ? CFG.ui[k] : (UI_DEFAULT[k] != null ? UI_DEFAULT[k] : k);

/* ==================================================
   ابزارها
   ================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fa = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
const ini = n => String(n || "").trim().split(/\s+/).map(w => w[0] || "").join("").slice(0, 2);
const clone = o => JSON.parse(JSON.stringify(o));
const el = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
const activeTab = () => { const b = $(".tabs .on"); return b ? b.dataset.tab : "editors"; };
const app = () => $("#app");

function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ==================================================
   اتصال امن به Supabase
   ================================================== */
const SUPABASE_URL = "https://vtjgszcsmlwjtmebwqnp.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_veS_CVztSF6t5f1b-TaLwQ_9nXFaHz1";
const publicSb=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{storageKey:"ec-public-readonly-v1",persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const AUTH_ROLE_KEYS={admin:"admin",editor:"editor",employer:"employer",community_user:"community"};
const AUTH_ACTIVE_KEY="ec_active_auth_role_v1";
function readActiveAuthRole(){try{const value=localStorage.getItem(AUTH_ACTIVE_KEY);return ["admin","editor","employer","community"].includes(value)?value:"community";}catch{return "community";}}
let ACTIVE_AUTH_ROLE=readActiveAuthRole();
const authClients=Object.fromEntries(["admin","editor","employer","community"].map(role=>[role,window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{storageKey:"ec-auth-v1-"+role,persistSession:true,autoRefreshToken:true,detectSessionInUrl:role==="community"&&ACTIVE_AUTH_ROLE==="community"}})]));
let sb=authClients[ACTIVE_AUTH_ROLE]||authClients.community;
function authSlotForRole(role){return AUTH_ROLE_KEYS[role]||role;}
function setActiveAuthRole(role,reload=false){const slot=authSlotForRole(role);if(!authClients[slot])throw new Error("نوع حساب نامعتبر است.");ACTIVE_AUTH_ROLE=slot;sb=authClients[slot];try{localStorage.setItem(AUTH_ACTIVE_KEY,slot);}catch{}if(reload)location.reload();}
async function inspectAuthSlot(slot){
  const client=authClients[slot];if(!client)return null;
  const {data,error}=await client.auth.getUser();const user=data&&data.user;if(error||!user)return null;
  let account=null;
  if(slot==="community"){
    const {data:row,error:rowError}=await client.from("community_users").select("first_name,last_name").eq("id",user.id).maybeSingle();
    if(rowError||!row)return null;
    account={slot,role:"community_user",id:user.id,name:[row.first_name,row.last_name].filter(Boolean).join(" ")||user.user_metadata?.full_name||"حساب انجمن",avatar_url:user.user_metadata?.avatar_url||user.user_metadata?.picture||"",user};
  }else{
    const {data:profile,error:profileError}=await client.from("profiles").select("role").eq("id",user.id).maybeSingle();
    if(profileError||!profile||profile.role!==slot)return null;
    if(slot==="editor"){
      const {data:row,error:rowError}=await client.from("editors").select("id,name,avatar_url,avatar_emoji").eq("id",user.id).maybeSingle();
      if(rowError||!row)return null;
      account={slot,role:slot,id:user.id,name:row.name||"ادیتور",avatar_url:row.avatar_url||"",avatar_emoji:row.avatar_emoji||"",user};
    }else if(slot==="employer"){
      const {data:row,error:rowError}=await client.from("employers").select("id,display_name").eq("id",user.id).maybeSingle();
      if(rowError||!row)return null;
      account={slot,role:slot,id:user.id,name:row.display_name||"کارفرما",avatar_url:"",user};
    }else account={slot,role:slot,id:user.id,name:"مدیریت سایت",avatar_url:"",user};
  }
  const tracking=await ensureAccountDeviceHistory(client,user);
  account.deviceHistory=tracking.devices;account.deviceHistorySaved=tracking.saved;
  return account;
}
async function migrateLegacyAuthSession(){const legacyKey="sb-vtjgszcsmlwjtmebwqnp-auth-token";let raw=null;try{raw=localStorage.getItem(legacyKey);}catch{}if(!raw)return;const legacy=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{storageKey:legacyKey,persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});const {data:{user},error}=await legacy.auth.getUser();if(error||!user)return;let slot="community";const {data:profile}=await legacy.from("profiles").select("role").eq("id",user.id).maybeSingle();if(profile?.role&&authClients[profile.role])slot=profile.role;else{const {data:community}=await legacy.from("community_users").select("id").eq("id",user.id).maybeSingle();if(!community)return;}const target=authClients[slot];const {data:{session:existing}}=await target.auth.getSession();if(!existing){const {data:{session},error:sessionError}=await legacy.auth.getSession();if(session&&!sessionError){const {error:setError}=await target.auth.setSession({access_token:session.access_token,refresh_token:session.refresh_token});if(setError)throw setError;}}try{localStorage.removeItem(legacyKey);}catch{}}
async function initializeAuthSlots(){await migrateLegacyAuthSession().catch(error=>console.warn("Legacy session migration:",error));const preferred=readActiveAuthRole();if(await inspectAuthSlot(preferred)){ACTIVE_AUTH_ROLE=preferred;sb=authClients[preferred];return;}for(const slot of ["admin","editor","employer","community"]){if(await inspectAuthSlot(slot)){ACTIVE_AUTH_ROLE=slot;sb=authClients[slot];try{localStorage.setItem(AUTH_ACTIVE_KEY,slot);}catch{}return;}}ACTIVE_AUTH_ROLE="community";sb=authClients.community;try{localStorage.setItem(AUTH_ACTIVE_KEY,"community");}catch{}}
function dbError(error){ throw new Error(error?.message || T("connError")); }
function portfolioToDb(value){
  const normalized = String(value || "").replace(/(?:\\r)?\\n/g, "\n").replace(/\r\n?/g, "\n");
  const rows = Array.isArray(value) ? value : normalized.split("\n").map(line => {
    const parts = line.split("|").map(part => part.trim());
    return {title:parts[0],link:parts[1]||"",type:parts[2]||"",language:parts[3]||"",id:parts[4]||"",description:(()=>{try{return decodeURIComponent(parts.slice(5).join(" | "))}catch{return parts.slice(5).join(" | ")}})()};
  });
  return rows.map(x => {
    let link = String(x.link || x.url || "").trim();
    if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
    const item = {title:String(x.title || "").trim(),link};
    const id = String(x.id || "").trim(), description = String(x.description || "").trim().slice(0,1000);
    if (id) item.id = id;
    if (description) item.description = description;
    if (x.type === "code" || x.kind === "code") {
      item.type = "code";
      item.language = String(x.language || "").trim().toLowerCase();
    }
    return item;
  }).filter(x => x.title && x.link);
}
function dbEditor(row){
  return {
    ...row,
    name: row.name || "",
    role: row.role || "",
    short: row.short || "",
    bio: row.bio || "",
    email: row.email || "",
    phone: row.phone || "",
    rubika: row.rubika || "",
    insta: row.insta || row.instagram || "",
    instagram: row.instagram || row.insta || "",
    city: row.city || "",
    availability: row.availability || "",
    testimonial: row.testimonial || "",
    color: COLORS.includes(row.color) ? row.color : YELLOW_THEME.primary,
    exp: Number(row.exp) || 0,
    projects: Number(row.projects) || 0,
    skills: Array.isArray(row.skills) ? row.skills : [],
    portfolio: Array.isArray(row.portfolio) ? row.portfolio : [],
    professions: Array.isArray(row.professions) ? row.professions.slice(0,4) : [],
    is_verified: row.is_verified === true
  };
}
async function api(method, url, body){
  body = body || {};
  if (method === "GET" && url === "/api/state") {
    const editorQuery = ROLE === "admin"
      ? sb.from("editors").select("*").order("created_at", {ascending:true})
      : publicSb.from("public_editors").select("*").order("created_at", {ascending:true});
    const [cfgRes, edRes] = await Promise.all([
      sb.from("site_config").select("data").eq("id", true).maybeSingle(),
      editorQuery
    ]);
    if (cfgRes.error) dbError(cfgRes.error);
    if (edRes.error) dbError(edRes.error);
    const editors = (edRes.data || []).map(dbEditor);
    if (ROLE === "editor" && MY_ID) {
      const {data:privateFields,error:privateError} = await sb.from("editors")
        .select("email,phone,gender").eq("id",MY_ID).maybeSingle();
      if (privateError) dbError(privateError);
      const ownEditor = editors.find(editor => editor.id === MY_ID);
      if (ownEditor && privateFields) Object.assign(ownEditor,privateFields);
    }
    return {config:cfgRes.data?.data || clone(FALLBACK_CFG), editors};
  }
  if (method === "POST" && (url === "/api/login" || url === "/api/editor-login" || url === "/api/employer-login")) {
    const expectedRole = url === "/api/login" ? "admin" : url === "/api/editor-login" ? "editor" : "employer";
    const loginClient=authClients[expectedRole];
    const {data, error} = await loginClient.auth.signInWithPassword({email:String(body.email || "").trim().toLowerCase(), password:String(body.password || "")});
    if (error || !data.user) throw new Error(error?.message || T("wrongPass"));
    const {data:profile, error:profileError} = await loginClient.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    if (profileError || !profile || profile.role !== expectedRole) { await loginClient.auth.signOut({scope:"local"}); throw new Error(expectedRole === "employer" ? "حساب کارفرما هنوز توسط مدیر تأیید نشده است یا اجازه ورود ندارد." : "این حساب اجازه‌ی ورود به این بخش را ندارد."); }
    if (expectedRole === "editor") { const {data:editor,error:editorError}=await loginClient.from("editors").select("id").eq("id",data.user.id).maybeSingle(); if(editorError||!editor||(body.expectedId&&editor.id!==body.expectedId)){await loginClient.auth.signOut({scope:"local"});throw new Error(body.expectedId&&editor?.id!==body.expectedId?"این ایمیل متعلق به پروفایل انتخاب‌شده نیست.":"پروفایل ادیتور پیدا نشد.");} }
    if (expectedRole === "employer") { const {data:employer,error:employerError}=await loginClient.from("employers").select("id").eq("id",data.user.id).maybeSingle(); if(employerError||!employer||(body.expectedId&&employer.id!==body.expectedId)){await loginClient.auth.signOut({scope:"local"});throw new Error(body.expectedId&&employer?.id!==body.expectedId?"ایمیل و رمز واردشده متعلق به این کارفرما نیست.":"پروفایل کارفرمای تأییدشده پیدا نشد.");} }
    setActiveAuthRole(expectedRole);
    return {ok:true};
  }
  if (method === "POST" && url === "/api/logout") {
    const {error} = await sb.auth.signOut({scope:"local"}); if (error) dbError(error); return {ok:true};
  }
  if (method === "GET" && url === "/api/me") {
    const {data:{user}, error} = await sb.auth.getUser();
    if (error || !user) throw new Error("دسترسی مجاز نیست");
    const {data:profile, error:profileError} = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profileError) throw profileError;
    if (profile) {
      if(profile.role==="employer"){
        const {data:employer,error:employerError}=await sb.from("employers").select("id").eq("id",user.id).maybeSingle();
        if(employerError)throw employerError;
        if(!employer){await sb.auth.signOut({scope:"local"});throw new Error("حساب کارفرما هنوز توسط مدیر تأیید نشده است.");}
      }
      return {ok:true, role:profile.role, id:user.id, name:user.user_metadata?.full_name||user.user_metadata?.name||"", avatar_url:user.user_metadata?.avatar_url||user.user_metadata?.picture||""};
    }

    let {data:community,error:communityError}=await sb.from("community_users").select("id").eq("id",user.id).maybeSingle();
    if(communityError)throw communityError;
    if(!community){
      const providers=user.app_metadata?.providers||[];
      if(user.app_metadata?.provider!=="google"&&!providers.includes("google")){await sb.auth.signOut({scope:"local"});throw new Error("حساب شما هنوز به‌عنوان ادیتور تأیید نشده است. پس از تأیید مدیر می‌توانید وارد شوید.");}
      const meta=user.user_metadata||{};
      const fullName=String(meta.full_name||meta.name||[meta.given_name,meta.family_name].filter(Boolean).join(" ")||user.email?.split("@")[0]||"کاربر گوگل").trim();
      const parts=fullName.split(/\s+/);
      const firstName=parts.shift()||"کاربر";
      const lastName=parts.join(" ")||"گوگل";
      const {error:saveError}=await sb.from("community_users").upsert({id:user.id,first_name:firstName,last_name:lastName,city:"ثبت نشده"},{onConflict:"id"});
      if(saveError)throw saveError;
      community={id:user.id};
    }
    return {ok:true,role:"community_user",id:user.id,name:user.user_metadata?.full_name||user.user_metadata?.name||"",avatar_url:user.user_metadata?.avatar_url||user.user_metadata?.picture||""};
  }
  if (method === "PUT" && url === "/api/config") {
    const {error} = await sb.from("site_config").upsert({id:true, data:body, updated_at:new Date().toISOString()});
    if (error) dbError(error); return {ok:true, config:body};
  }
  if (method === "POST" && url === "/api/config/reset") {
    const config = clone(FALLBACK_CFG);
    const {error} = await sb.from("site_config").upsert({id:true, data:config, updated_at:new Date().toISOString()});
    if (error) dbError(error); return {ok:true, config};
  }
  if (method === "POST" && url === "/api/editors") {
    const email = String(body.loginEmail || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || password.length < 12) throw new Error("برای ساخت ادیتور، ایمیل ورود و رمز حداقل ۱۲ کاراکتری وارد کن.");
    const {data, error} = await sb.functions.invoke("manage-editors", {body:{action:"create", email, password, name:body.name}});
    if (error) throw new Error(error.message || "ساخت حساب ادیتور ناموفق بود.");
    if (data?.error) throw new Error(data.error);
    const id = data?.editor?.id;
    if (!id) throw new Error("حساب ساخته شد اما شناسه‌ی ادیتور دریافت نشد.");
    const row = {...body, id}; delete row.password; delete row.loginEmail;
    const {error:updateError} = await sb.from("editors").update(editorPayload(row)).eq("id", id);
    if (updateError) { await sb.functions.invoke("manage-editors", {body:{action:"delete", editorId:id}}); dbError(updateError); }
    return {ok:true, id};
  }
  const match = url.match(/^\/api\/editors\/(.+)$/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    if (method === "DELETE") {
      const {data, error} = await sb.functions.invoke("manage-editors", {body:{action:"delete", editorId:id}});
      if (error) throw new Error(error.message || "حذف ادیتور ناموفق بود.");
      if (data?.error) throw new Error(data.error); return {ok:true};
    }
    if (method === "PUT") {
      const row = {...body}; delete row.password; delete row.loginEmail;
      const {error} = await sb.from("editors").update(editorPayload(row)).eq("id", id);
      if (error) dbError(error); return {ok:true};
    }
  }
  throw new Error("درخواست نامعتبر است.");
}
function editorPayload(b){
  const out = {};

  [
    "name", "username", "gender", "avatar_url", "avatar_emoji", "role", "short", "bio",
    "email", "phone", "rubika", "insta", "city", "availability",
    "testimonial", "color", "professions"
  ].forEach(k => {
    if (b[k] !== undefined) out[k] = b[k];
  });

  // تبدیل فیلدهای عددی به عدد صحیح
  ["exp", "projects"].forEach(k => {
    if (b[k] !== undefined) {
      const value = String(b[k]).trim();
      out[k] = value === "" ? 0 : Math.max(0, Math.floor(Number(value) || 0));
    }
  });

  if (b.skills !== undefined) {
    out.skills = Array.isArray(b.skills)
      ? b.skills
      : String(b.skills || "").split(",").map(x => x.trim()).filter(Boolean);
  }

  if (b.portfolio !== undefined) {
    out.portfolio = portfolioToDb(b.portfolio);
  }

  return out;
}
async function load(){
  const d = await api("GET", "/api/state");
  CFG = d.config || clone(FALLBACK_CFG); EDS = d.editors || [];
  CFG.leaderboards = CFG.leaderboards && typeof CFG.leaderboards === "object" ? CFG.leaderboards : {};
  const validEditorIds = new Set(EDS.map(editor => editor.id));
  Object.keys(CFG.leaderboards).forEach(category => { CFG.leaderboards[category] = Array.isArray(CFG.leaderboards[category]) ? CFG.leaderboards[category].slice(0,10).map(id => validEditorIds.has(id) ? id : "") : []; });
  // مهاجرت خودکار فهرست خدمات قدیمی به دسته‌بندی جدید، بدون دست‌زدن به تنظیمات سفارشی مدیر
  const previousServices = [
    {title:"تدوین ویدیو",text:"ریلز، شورت، مستند و فیلم بلند."},
    {title:"ادیت عکس",text:"رتوش و کالربندی تصاویر."},
    {title:"موشن‌گرافیک",text:"انیمیشن و تیزر برای برند."},
    {title:"تدوین صدا",text:"پادکست، میکس و مسترینگ."}
  ];
  const isPreviousServices = Array.isArray(CFG.services?.items)
    && CFG.services.items.length === previousServices.length
    && previousServices.every((item, index) =>
      CFG.services.items[index]?.title === item.title &&
      CFG.services.items[index]?.text === item.text
    );
  if (isPreviousServices) {
    CFG.services.sub = "از طراحی تامنیل تا هویت بصری و موشن‌گرافیک.";
    CFG.services.items = [{"title":"تامنیل","text":"طراحی کاورهای جذاب و حرفه‌ای برای ویدیوها و محتوای شبکه‌های اجتماعی."},{"title":"پروفایل معاملاتی","text":"طراحی گرافیکی پروفایل‌های معاملاتی با چیدمانی منظم و متناسب با هویت بصری."},{"title":"پوستر تبلیغات","text":"طراحی پوسترهای تبلیغاتی برای معرفی محصولات، خدمات و کمپین‌های برندها."},{"title":"طراحی لوگو","text":"خلق نشان اختصاصی و ماندگار برای معرفی هویت بصری کسب‌وکارها."},{"title":"تایپوگرافی","text":"طراحی خلاقانه حروف و ترکیب‌بندی نوشته‌ها برای انتقال بهتر پیام."},{"title":"موشن گرافیک","text":"ساخت انیمیشن‌های گرافیکی و تیزرهای کوتاه برای معرفی ایده‌ها و برندها."}];
  }
  CFG.ui = Object.assign({}, UI_DEFAULT, CFG.ui || {});
  CFG.customFonts = Array.isArray(CFG.customFonts) ? CFG.customFonts : [];
  saveCachedHomeState();
}
const HOME_STATE_CACHE_KEY = "ec_redesigned_public_home_v2";
const HOME_STATE_CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function restoreCachedHomeState(){
  try {
    const raw = localStorage.getItem(HOME_STATE_CACHE_KEY);
    if (!raw) return false;
    const cached = JSON.parse(raw);
    if (cached?.version !== 1 || !Number.isFinite(cached.savedAt) ||
        Date.now() - cached.savedAt > HOME_STATE_CACHE_MAX_AGE ||
        !cached.config || !Array.isArray(cached.editors)) return false;
    CFG = clone(cached.config);
    EDS = cached.editors;
    CFG.leaderboards = CFG.leaderboards && typeof CFG.leaderboards === "object" ? CFG.leaderboards : {};
    CFG.ui = Object.assign({}, UI_DEFAULT, CFG.ui || {});
    CFG.customFonts = Array.isArray(CFG.customFonts) ? CFG.customFonts : [];
    return true;
  } catch (error) {
    return false;
  }
}

function saveCachedHomeState(){
  try {
    const value = JSON.stringify({version:1,savedAt:Date.now(),config:CFG,editors:EDS});
    // Avoid filling local storage with an oversized public snapshot.
    if (value.length > 3 * 1024 * 1024) return;
    localStorage.setItem(HOME_STATE_CACHE_KEY, value);
  } catch (error) {
    // The site remains fully usable when storage is disabled or full.
  }
}

async function checkSession(){
  MY_EMPLOYER_NAME = ""; MY_NAV_PROFILE = null;
  try { const me = await api("GET", "/api/me"); if(authSlotForRole(me.role)!==ACTIVE_AUTH_ROLE){await sb.auth.signOut({scope:"local"});throw new Error("نقش نشست با حساب فعال مطابقت ندارد.");} ROLE = me.role; MY_ID = me.id || null; MY_NAV_PROFILE={name:me.name||"",avatar_url:me.avatar_url||""}; }
  catch (e) { ROLE = null; MY_ID = null; MY_NAV_PROFILE=null; }
  if(ROLE==="employer"&&MY_ID){
    const {data:employer,error}=await sb.from("employers").select("display_name").eq("id",MY_ID).maybeSingle();
    if(error||!employer){ROLE=null;MY_ID=null;MY_NAV_PROFILE=null;await sb.auth.signOut({scope:"local"}).catch(()=>{});}
    else {MY_EMPLOYER_NAME=employer.display_name||"پنل کارفرما";MY_NAV_PROFILE={...(MY_NAV_PROFILE||{}),name:MY_EMPLOYER_NAME};}
  }
  if(ROLE==="editor"&&MY_ID){const editor=EDS.find(item=>item.id===MY_ID);if(editor)MY_NAV_PROFILE={name:editor.name||MY_NAV_PROFILE?.name||"ادیتور",avatar_url:editor.avatar_url||"",avatar_emoji:editor.avatar_emoji||"",gender:editor.gender||""};startEditorNotificationRealtime(MY_ID);if("Notification" in window&&Notification.permission==="granted")syncEditorPushSubscription().catch(error=>console.warn("Web Push registration:",error));}
  else if(editorNotificationChannel){sb.removeChannel(editorNotificationChannel);editorNotificationChannel=null;}
}

/* ==================================================
   اعمال تنظیمات روی صفحه
   ================================================== */
function applyTheme(){
  CFG.colors = {...YELLOW_THEME, ...(CFG.colors && typeof CFG.colors === "object" ? CFG.colors : {})};
  CFG.customFonts = Array.isArray(CFG.customFonts) ? CFG.customFonts : [];
  const c = CFG.colors, s = document.documentElement.style;
  s.setProperty("--bg", c.bg); s.setProperty("--s1", c.surface); s.setProperty("--s2", c.surface2);
  s.setProperty("--pri", c.primary); s.setProperty("--pri2", c.primary2); s.setProperty("--acc", c.accent);
  s.setProperty("--tx", c.text); s.setProperty("--mu", c.muted); s.setProperty("--navy", "#173C43");
  document.querySelector('meta[name="theme-color"]').content = c.primary;
  if (typeof window.applyECColorTheme === "function") window.applyECColorTheme();
  $("#brand").textContent = CFG.brand; $("#brandSub").textContent = CFG.brandSub;
  $("#fBrand").textContent = CFG.brand; $("#fAbout").textContent = CFG.footer.about;
  $("#fQuickT").textContent = T("footerQuick"); $("#fContactT").textContent = T("footerContact");
  $("#fCopy").textContent = "© " + fa(new Date().getFullYear()) + " " + CFG.brand + " — " + CFG.footer.copy;
  $("#fBadge").textContent = T("footerBadge");
  $("#fContact").innerHTML = "";
  $("#fContact").insertAdjacentHTML("beforeend", `<a href="https://rubika.ir/Sobhan12546" target="_blank" rel="noopener noreferrer"><span class="ec-contact-link-title">پشتیبانی اصلی در روبیکا</span><b class="ec-contact-link-handle">@Sobhan12546</b></a><a href="https://rubika.ir/Mr_Rezu" target="_blank" rel="noopener noreferrer"><span class="ec-contact-link-title">پشتیبان دوم در روبیکا</span><b class="ec-contact-link-handle">@Mr_Rezu</b></a><a href="https://eitaa.com/Abbas_agha4933" target="_blank" rel="noopener noreferrer"><span class="ec-contact-link-title">پشتیبانی فنی سایت در ایتا</span><b class="ec-contact-link-handle">@Abbas_agha4933</b></a>`);
  document.title = CFG.brand + " | " + CFG.brandSub;
  renderNav();
}
function accountAvatarMarkup(account){
  if(account.avatar_url)return '<img src="'+esc(account.avatar_url)+'" alt="" referrerpolicy="no-referrer">';
  if(account.avatar_emoji)return esc(account.avatar_emoji);
  if(account.slot==="admin")return '<i class="bi bi-sliders" aria-hidden="true"></i>';
  if(account.slot==="employer")return '<i class="bi bi-briefcase-fill" aria-hidden="true"></i>';
  if(account.slot==="community")return '<span class="account-google-mark">G</span>';
  return esc(ini(account.name));
}

const ACCOUNT_DEVICE_ID_KEY="ec_account_device_id_v1";
function getAccountDeviceId(){
  try{
    let id=localStorage.getItem(ACCOUNT_DEVICE_ID_KEY);
    if(!id){
      id=window.crypto&&typeof window.crypto.randomUUID==="function"
        ?window.crypto.randomUUID()
        :"device-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
      localStorage.setItem(ACCOUNT_DEVICE_ID_KEY,id);
    }
    return id;
  }catch{return "temporary-"+Date.now().toString(36);}
}
function accountDeviceSnapshot(){
  const ua=String(navigator.userAgent||"");
  const modelToken=(ua.match(/SM-[A-Z0-9]+/i)||[])[0]||"";
  const modelMap={"SM-A135F":"Galaxy A13","SM-A135M":"Galaxy A13","SM-A137F":"Galaxy A13","SM-A136B":"Galaxy A13 5G"};
  const model=modelMap[modelToken.toUpperCase()]||(modelToken?"Samsung "+modelToken:"");
  const android=ua.match(/Android\\s+([0-9.]+)/i);
  let os=android?"Android "+android[1]:ua.includes("Windows NT")?"Windows":ua.includes("iPhone")?"iOS":ua.includes("iPad")?"iPadOS":ua.includes("Mac OS X")?"macOS":ua.includes("CrOS")?"ChromeOS":ua.includes("Linux")?"Linux":"نامشخص";
  const kind=/(Android|iPhone|iPad|Mobile)/i.test(ua)?"mobile":"desktop";
  const major=token=>{
    const at=ua.indexOf(token);if(at<0)return"";
    const part=ua.slice(at+token.length).split(/[; )]/)[0];
    return part.split(".")[0]||"";
  };
  let browser="مرورگر نامشخص",version="";
  if(ua.includes("Edg/")||ua.includes("EdgA/")){browser="Microsoft Edge";version=major(ua.includes("EdgA/")?"EdgA/":"Edg/");}
  else if(ua.includes("OPR/")){browser="Opera";version=major("OPR/");}
  else if(ua.includes("SamsungBrowser/")){browser="Samsung Internet";version=major("SamsungBrowser/");}
  else if(ua.includes("Firefox/")){browser="Firefox";version=major("Firefox/");}
  else if(ua.includes("Chrome/")){browser="Chrome";version=major("Chrome/");}
  else if(ua.includes("Safari/")){browser="Safari";version=major("Version/");}
  return {id:getAccountDeviceId(),name:model||(kind==="mobile"?"گوشی همراه":"رایانه"),model,kind,os,browser,browser_version:version};
}
function sortAccountDevices(devices){
  return (Array.isArray(devices)?devices:[]).slice().sort((a,b)=>{
    const timeOf=item=>Date.parse(item?.last_seen_at||item?.first_seen_at||"")||0;
    return timeOf(b)-timeOf(a);
  }).slice(0,12);
}
function readAccountDeviceHistory(user){
  const rows=user&&user.user_metadata&&user.user_metadata.ec_login_devices;
  return sortAccountDevices(Array.isArray(rows)?rows.filter(item=>item&&typeof item.id==="string"):[]);
}
async function ensureAccountDeviceHistory(client,user){
  const current=accountDeviceSnapshot();
  const devices=readAccountDeviceHistory(user);
  const now=new Date().toISOString();
  const nowMs=Date.now();
  const existingIndex=devices.findIndex(item=>item.id===current.id);
  if(existingIndex>=0){
    const old=devices[existingIndex];
    const lastSeen=Date.parse(old.last_seen_at||old.first_seen_at||"");
    if(Number.isFinite(lastSeen)&&nowMs-lastSeen<30*60*1000)return {devices,saved:true};
    const updated=sortAccountDevices(devices.map((item,index)=>index===existingIndex
      ?Object.assign({},item,{os:current.os,browser:current.browser,browser_version:current.browser_version,kind:current.kind,model:current.model,last_seen_at:now})
      :item));
    try{
      const {error}=await client.auth.updateUser({data:{ec_login_devices:updated}});
      if(error)throw error;
      return {devices:updated,saved:true};
    }catch(error){console.warn("Device activity update:",error);return {devices,saved:false};}
  }
  const record=Object.assign({},current,{first_seen_at:now,last_seen_at:now});
  const updated=sortAccountDevices([record].concat(devices));
  try{
    const {error}=await client.auth.updateUser({data:{ec_login_devices:updated}});
    if(error)throw error;
    return {devices:updated,saved:true};
  }catch(error){console.warn("Device history registration:",error);return {devices:updated,saved:false};}
}
function formatAccountSessionDate(value){
  if(!value)return "—";
  const date=new Date(value);
  return Number.isNaN(date.getTime())?"—":date.toLocaleString("fa-IR",{dateStyle:"medium",timeStyle:"short"});
}
function accountDeviceMarkup(device,slot){
  const deviceName=device.name||device.model||(device.kind==="mobile"?"گوشی":"رایانه");
  const browser=[device.browser,device.browser_version].filter(Boolean).join(" ");
  const lastSeen=device.last_seen_at||device.first_seen_at;
  return '<li class="account-device-entry"><div class="account-device-info"><b>'+esc(deviceName)+'</b><small>'+esc([device.os,browser].filter(Boolean).join(" · ")||"مشخصات نامشخص")+'</small><time>'+esc(formatAccountSessionDate(lastSeen))+'</time></div><button type="button" class="account-device-edit" data-account-device-rename-role="'+slot+'" data-account-device-id="'+esc(device.id)+'" title="Edit device name" aria-label="Edit device name"><i class="bi bi-pencil" aria-hidden="true"></i><span>Edit</span></button></li>';
}
function accountSessionDetailsMarkup(account){
  const devices=sortAccountDevices(account.deviceHistory);
  return '<div class="account-device-toolbar"><span>دستگاه‌ها</span><button type="button" class="account-device-refresh" data-account-device-refresh-role="'+account.slot+'" title="تازه‌سازی و مرتب‌سازی" aria-label="تازه‌سازی دستگاه‌ها"><i class="bi bi-arrow-clockwise" aria-hidden="true"></i></button></div>'
    +(devices.length?'<ul class="account-device-list">'+devices.map(device=>accountDeviceMarkup(device,account.slot)).join("")+'</ul>':'<p class="account-switcher-empty">دستگاهی ثبت نشده</p>')
    +'<div class="account-switcher-signout-wrap"><button type="button" class="account-switcher-signout" data-account-signout-role="'+account.slot+'"><i class="bi bi-box-arrow-right" aria-hidden="true"></i><span>Sign out</span></button></div>'
    +(account.deviceHistorySaved===false?'<p class="account-device-save-warning">ذخیرهٔ دستگاه‌ها انجام نشد.</p>':'');
}
async function refreshAccountDeviceHistory(slot,button){
  const client=authClients[slot];
  if(!client)throw new Error("نوع حساب نامعتبر است.");
  const panel=$("#accountDeviceDetails-"+slot);
  if(!panel)throw new Error("بخش دستگاه‌ها پیدا نشد.");
  if(button){button.disabled=true;button.classList.add("is-loading");}
  try{
    const {data,error}=await client.auth.getUser();
    const user=data&&data.user;
    if(error||!user)throw new Error("نشست این حساب پیدا نشد.");
    const tracking=await ensureAccountDeviceHistory(client,user);
    const {data:latestData,error:latestError}=await client.auth.getUser();
    if(latestError)throw latestError;
    const latestUser=latestData&&latestData.user||user;
    const devices=sortAccountDevices(readAccountDeviceHistory(latestUser));
    panel.innerHTML=accountSessionDetailsMarkup({slot,deviceHistory:devices,deviceHistorySaved:tracking.saved});
    toast("فهرست دستگاه‌ها به‌روز شد.");
  }finally{
    if(button&&button.isConnected){button.disabled=false;button.classList.remove("is-loading");}
  }
}
async function renameAccountDevice(slot,deviceId){
  const client=authClients[slot];
  if(!client)throw new Error("نوع حساب نامعتبر است.");
  const {data,error}=await client.auth.getUser();
  const user=data&&data.user;
  if(error||!user)throw new Error("نشست این حساب پیدا نشد.");
  const devices=readAccountDeviceHistory(user);
  const device=devices.find(item=>item.id===deviceId);
  if(!device)throw new Error("دستگاه موردنظر پیدا نشد.");
  const entered=window.prompt("نام دستگاه:",device.name||"");
  if(entered===null)return;
  const name=entered.trim().slice(0,60);
  if(!name)throw new Error("نام دستگاه نمی‌تواند خالی باشد.");
  const updated=sortAccountDevices(devices.map(item=>item.id===deviceId?Object.assign({},item,{name}):item));
  const {error:updateError}=await client.auth.updateUser({data:{ec_login_devices:updated}});
  if(updateError)throw updateError;
  const {data:latestData}=await client.auth.getUser();
  const panel=$("#accountDeviceDetails-"+slot);
  if(panel){
    const latestUser=latestData&&latestData.user;
    panel.innerHTML=accountSessionDetailsMarkup({slot,deviceHistory:readAccountDeviceHistory(latestUser||{user_metadata:{ec_login_devices:updated}}),deviceHistorySaved:true});
  }
  toast("نام دستگاه تغییر کرد.");
}
async function signOutAccountSlot(slot){
  if(!["admin","editor","employer","community"].includes(slot))throw new Error("نوع حساب نامعتبر است.");
  if(slot==="admin"){
    await api("POST","/api/logout");
    const {error}=await authClients.admin.auth.signOut({scope:"local"});
    if(error)throw error;
  }else{
    const {error}=await authClients[slot].auth.signOut({scope:"local"});
    if(error)throw error;
  }
  if(slot===ACTIVE_AUTH_ROLE){
    try{localStorage.removeItem(AUTH_ACTIVE_KEY);}catch{}
    location.reload();
    return;
  }
  const menu=$("#accountSwitcherMenu");
  if(menu){
    menu.remove();
    const trigger=$("[data-account-switcher-toggle]");
    if(trigger)trigger.setAttribute("aria-expanded","false");
    await toggleAccountSwitcher();
  }
  toast("از این حساب خارج شدی.");
}
async function toggleAccountSwitcher(){
  const host=$("#navUserSlot");
  if(!host)return;
  const current=$("#accountSwitcherMenu");
  if(current){
    current.remove();
    const trigger=$("[data-account-switcher-toggle]");
    if(trigger)trigger.setAttribute("aria-expanded","false");
    return;
  }
  const trigger=$("[data-account-switcher-toggle]");
  if(trigger)trigger.setAttribute("aria-expanded","true");
  const menu=document.createElement("div");
  menu.id="accountSwitcherMenu";
  menu.className="account-switcher-menu";
  menu.innerHTML='<div class="account-switcher-heading">حساب‌ها</div><div class="account-switcher-loading">...</div>';
  host.appendChild(menu);
  const accounts=[];
  for(const slot of ["admin","editor","employer","community"]){
    try{const account=await inspectAuthSlot(slot);if(account)accounts.push(account);}
    catch(error){console.warn("Account slot check:",slot,error);}
  }
  if(!menu.isConnected)return;
  menu.innerHTML='<div class="account-switcher-heading">حساب‌ها</div>'
    +(accounts.length?accounts.map(account=>{
      const active=account.slot===ACTIVE_AUTH_ROLE;
      const displayName=account.slot==="admin"?"مدیریت سایت":account.name;
      return '<section class="account-switcher-card" data-account-card="'+account.slot+'">'
        +'<div class="account-switcher-row">'
        +'<button type="button" class="account-switcher-item '+(active?"active":"")+'" data-account-details-role="'+account.slot+'" aria-expanded="false" aria-controls="accountDeviceDetails-'+account.slot+'">'
        +'<span class="account-switcher-avatar '+(account.slot==="admin"?"is-admin":"")+'">'+accountAvatarMarkup(account)+'</span>'
        +'<span class="account-switcher-copy"><b>'+esc(displayName)+'</b></span>'
        +'<i class="bi bi-chevron-down account-switcher-arrow" aria-hidden="true"></i></button>'
        +(active?'<span class="account-switcher-active">فعال</span>':'<button type="button" class="account-switcher-enter" data-account-switch-role="'+account.slot+'">ورود</button>')
        +'</div>'
        +'<div class="account-switcher-details" id="accountDeviceDetails-'+account.slot+'" data-account-details-panel="'+account.slot+'" hidden>'
        +accountSessionDetailsMarkup(account)+'</div></section>';
    }).join(""):'<p class="account-switcher-empty">حساب دیگری نیست</p>');
}
function renderNavUser(){
  const loginAction=$("#ec-shell-login");if(loginAction)loginAction.hidden=!!ROLE;
  const dockLoginAction=$("#ec-shell-login-dock");if(dockLoginAction)dockLoginAction.hidden=!!ROLE;
  const host=$("#navUserSlot");if(!host)return;
  if(!ROLE){host.innerHTML="";host.classList.remove("has-user");return;}
  let profile=MY_NAV_PROFILE||{};
  if(ROLE==="editor"){
    const editor=EDS.find(item=>item.id===MY_ID);
    if(editor)profile={...profile,name:editor.name||profile.name,avatar_url:editor.avatar_url||"",avatar_emoji:editor.avatar_emoji||""};
  }
  if(ROLE==="employer"){
    const employer=EMPLOYERS.find(item=>item.id===MY_ID);
    profile={...profile,name:MY_EMPLOYER_NAME||employer?.display_name||profile.name,avatar_url:employer?.avatar_url||profile.avatar_url||""};
  }
  const name=ROLE==="admin"?"مدیریت سایت":profile.name||(ROLE==="community_user"?"کاربر انجمن":ROLE==="employer"?"کارفرما":"ادیتور");
  const avatar=ROLE==="admin"?'<i class="bi bi-sliders" aria-hidden="true"></i>':profile.avatar_url?'<img src="'+esc(profile.avatar_url)+'" alt="" referrerpolicy="no-referrer">':profile.avatar_emoji?esc(profile.avatar_emoji):ROLE==="employer"?'<i class="bi bi-briefcase-fill" aria-hidden="true"></i>':ROLE==="community_user"?'<span class="account-google-mark">G</span>':esc(ini(name));
  host.innerHTML='<button type="button" class="nav-user-pill '+(ROLE==="admin"?"nav-admin-pill":"")+'" data-account-switcher-toggle aria-label="حساب‌های واردشده" aria-haspopup="true" aria-expanded="false"><span class="nav-user-avatar '+(ROLE==="admin"?"nav-admin-avatar":"")+'">'+avatar+'</span><span class="nav-user-name">'+esc(name)+'</span><i class="bi bi-chevron-down nav-user-chevron" aria-hidden="true"></i></button>';
  host.classList.add("has-user");
}
function renderNav(){
  renderNavUser();
  $("#nav").innerHTML = `<div class="nav-head"><strong>منوی انجمن</strong><button class="menu-close" type="button" aria-label="بستن منو" data-menu-close>×</button></div>` + SECS.filter(k => k !== "contact" && CFG[k] && CFG[k].show).map(k => `<a href="#${k}" data-sec="${k}">${esc(CFG.nav[k] || k)}</a>`).join("") + `<a href="#/join">درخواست عضویت در انجمن</a>`
    + `<a href="#/verification">درخواست تیک آبی</a>`
    + `<a href="#announcements">تابلو اعلانات</a>`
    + `<a href="academy.html"><i class="bi bi-mortarboard"></i> آموزش‌های انجمن</a>`
    + `<a href="academy.html?view=teachers"><i class="bi bi-person-video3"></i> مدرس‌های انجمن</a>`
    + (ROLE === "employer" ? "" : `<a href="#/account">${ROLE === "community_user" || ROLE === "editor" ? "حساب من" : "ورود با گوگل"}</a>`)
    + (ROLE === "community_user" ? `<a href="#/" data-act="communityLogout">خروج</a>` : "")
    + (ROLE === "editor" ? `<a href="#/editor/${esc(MY_ID)}">پروفایل و پنل من</a>` : "")
    + (ROLE === "employer" ? `<a href="#/employer-panel">${esc(MY_EMPLOYER_NAME || "پنل کارفرما")}</a><a href="#/" data-act="employerLogout">خروج از حساب کارفرما</a>` : "")
    + `<a class="admlink" href="#/admin">${ROLE === "admin" ? T("navAdminIn") : T("navAdmin")}</a>`
    + (ROLE === "admin" ? `<a href="#/admin/members">درخواست‌های ادیتورها <span id="membershipMenuCount"></span></a><a href="#/admin/employer-requests">درخواست‌های کارفرما <span id="employerMenuCount"></span></a><a href="#/admin/academy-instructors">درخواست‌های مدرسی <span id="academyInstructorMenuCount"></span></a><a href="#/admin/editors">مدیریت ادیتورها</a><a href="#/admin/content">مدیریت محتوا</a><a href="#/admin/look">ظاهر سایت</a><a href="#/admin/verification">درخواست‌های تیک آبی</a><a href="#/admin/reports">گزارش نظرات</a><a href="#/" data-act="logout">خروج مدیریت</a>` : "");
  $("#fNav").innerHTML = SECS.filter(k => CFG[k] && CFG[k].show).map(k => `<a href="#${k}">${esc(CFG.nav[k] || k)}</a>`).join("");
  $("#banner").innerHTML = OFFLINE ? `<div class="notice err">${esc(T("connError"))}</div>` : "";
  if(ROLE==="admin"){const refreshBadge=(type,selector)=>sb.from("membership_applications").select("id",{count:"exact",head:true}).eq("member_type",type).eq("status","pending").then(({count,error})=>{const badge=$(selector);if(badge&&!error)badge.textContent=count?"("+fa(count)+")":"";});refreshBadge("editor","#membershipMenuCount");refreshBadge("employer","#employerMenuCount");sb.from("academy_instructor_applications").select("id",{count:"exact",head:true}).eq("status","pending").then(({count,error})=>{const badge=$("#academyInstructorMenuCount");if(badge&&!error)badge.textContent=count?"("+fa(count)+")":"";});}
}

/* ==================================================
   بخش‌های صفحه‌ی اصلی
   ================================================== */
function edRow(e){
  return `<article class="erow" style="--c:${esc(e.color)}" data-go="#/editor/${esc(e.id)}" tabindex="0" role="link" aria-label="${esc(e.name)}">
    <span class="av">${e.avatar_url ? `<img src="${esc(e.avatar_url)}" alt="" loading="lazy" decoding="async">` : esc(e.avatar_emoji || (e.gender==="female"?"👩":e.gender==="male"?"👨":"👤"))}</span>
    <span class="nm"><b>${esc(e.name)} ${e.is_verified ? '<i class="bi bi-patch-check-fill verified-badge" role="img" aria-label="هویت تأیید شده" title="هویت تأیید شده"></i>' : ''}</b><i>${esc(e.role)}</i><small>${esc(e.short)}</small></span>
    <span class="tg">${professionLabels(e.professions).slice(0, 3).map(label => `<em>${esc(label)}</em>`).join("")}</span>
    ${ROLE === "admin" ? `<button class="btn sm g" data-admin-edit="${esc(e.id)}">${esc(T("cardAdminBtn"))}</button>` : `<span></span>`}
    <span class="go">←</span>
  </article>`;
}
function employerRow(e){
  const initials=ini(e.display_name||"کارفرما");
  return '<article class="erow employer-row" data-go="#/employer/'+encodeURIComponent(e.id)+'" tabindex="0" role="link" aria-label="'+esc(e.display_name)+'"><span class="av">'+esc(initials)+'</span><span class="nm"><b>'+esc(e.display_name)+'</b><i>کارفرما · '+esc(e.city||"")+'</i><small>راه ارتباطی: '+(e.contact_platform==="eitaa"?"ایتا":"روبیکا")+'</small></span><span class="tg"><em>کارفرما</em></span><span></span><span class="go">←</span></article>';
}
async function loadEmployers(){
  try{const {data,error}=await sb.from("employers").select("id,display_name,city,contact_platform,contact_id,created_at").order("created_at",{ascending:false}).limit(200);if(error)throw error;EMPLOYERS=data||[];if(VIEW==="home"&&$("#directoryType")?.value==="employers")renderEmployers();}
  catch(error){console.warn("Employers could not be loaded:",error);}
}
function renderEmployers(){
  const q=String(FILTER.q||"").trim().toLowerCase();
  const filtered=EMPLOYERS.filter(e=>!q||[e.display_name,e.first_name,e.last_name,e.city].join(" ").toLowerCase().includes(q));
  const list=sortDirectoryItems(filtered,"employers");
  const host=$("#elist");if(host)host.innerHTML=list.length?list.map(employerRow).join(""):'<div class="empty">هنوز کارفرمایی ثبت نشده است.</div>';
}
function renderEmployer(id){
  VIEW="employer";
  const e=EMPLOYERS.find(x=>x.id===id);
  if(!e){app().innerHTML='<div class="wrap"><a class="back" href="#/#editors">بازگشت به فهرست</a><div class="card" style="margin-top:20px"><h3>پروفایل کارفرما پیدا نشد</h3></div></div>';return;}
  const platform=e.contact_platform==="eitaa"?"ایتا":"روبیکا",base=e.contact_platform==="eitaa"?"https://eitaa.com/":"https://rubika.ir/",url=base+encodeURIComponent(String(e.contact_id||"").replace(/^@/,""));
  const isOwner=ROLE==="employer"&&MY_ID===e.id;
  const otherEmployer=ROLE==="employer"&&MY_ID!==e.id;
  app().innerHTML=`<div class="wrap employer-profile-wrap">
    <a class="back" href="#/#editors">← بازگشت به فهرست کارفرمایان</a>
    <div class="ph employer-profile"><div class="big">♙</div><div class="inf"><span class="eyebrow">پروفایل کارفرما</span><h1>${esc(e.display_name)}</h1><div class="role">کارفرمای تأییدشده</div><p class="short">${esc(e.city||"")}</p></div></div>
    <div class="blk"><h3>اطلاعات تماس</h3><div class="kv"><div><span>نام نمایشی</span><span>${esc(e.display_name)}</span></div><div><span>شهر</span><span>${esc(e.city||"—")}</span></div><div><span>پیام‌رسان</span><span>${platform}</span></div><div><span>آیدی</span><span>@${esc(e.contact_id)}</span></div></div><a class="btn full" style="margin-top:18px" href="${esc(url)}" target="_blank" rel="noopener">ارتباط با کارفرما در ${platform}</a></div>
    ${isOwner ? '<div class="employer-access-card"><h2>پنل اختصاصی شما</h2><p>برای مدیریت و ثبت درخواست‌های پروژه وارد پنل خودت شو.</p><a class="btn full" href="#/employer-panel">ورود به پنل کارفرما</a></div>' : otherEmployer ? '<div class="employer-access-card"><h2>حساب کارفرمای دیگری فعال است</h2><p>برای ورود به این حساب، ابتدا از حساب فعلی خارج شو.</p><button class="btn full" type="button" data-act="employerLogout">خروج از حساب فعلی</button></div>' : `
      <div class="employer-access-card">
        <span class="eyebrow">ورود امن کارفرما</span><h2>ورود به حساب کارفرما</h2>
        <p>برای ورود به پنل <strong>${esc(e.display_name)}</strong>، ایمیل و رمز عبور همین حساب را وارد کن. فقط حساب‌های تأییدشده امکان ورود دارند.</p>
        <form id="employerProfileLoginForm" class="employer-profile-login">
          <div class="field"><label for="employerProfileEmail">ایمیل حساب</label><input id="employerProfileEmail" type="email" autocomplete="username" required></div>
          <div class="field"><label for="employerProfilePassword">رمز عبور</label><input id="employerProfilePassword" type="password" autocomplete="current-password" required></div>
          <div class="field full"><button class="btn full" id="employerProfileLoginSubmit" type="submit">ورود به پنل من</button><div class="err" id="employerProfileLoginError"></div></div>
        </form>
        <small>هنوز عضو نیستی؟ <a href="#/join">درخواست عضویت کارفرما</a></small>
      </div>`}
  </div>`;
  const loginForm=$("#employerProfileLoginForm");
  if(loginForm)loginForm.addEventListener("submit",async ev=>{
    ev.preventDefault();
    const button=$("#employerProfileLoginSubmit"),errorBox=$("#employerProfileLoginError");
    button.disabled=true;button.textContent="در حال ورود...";errorBox.textContent="";
    try{
      await api("POST","/api/employer-login",{email:$("#employerProfileEmail").value.trim(),password:$("#employerProfilePassword").value,expectedId:e.id});
      location.reload();
    }catch(error){errorBox.textContent=error.message||"ورود ناموفق بود.";}
    finally{if($("#employerProfileLoginSubmit")){button.disabled=false;button.textContent="ورود به پنل من";}}
  });
}

function formatIranDateTime(value,options={}){
  const date=value instanceof Date?value:new Date(value);
  if(Number.isNaN(date.getTime()))return "—";
  return new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",...options}).format(date);
}
function deadlineFromDays(days,baseTime=Date.now()){
  return new Date(baseTime+days*24*60*60*1000);
}
function employerRequestCard(request,alreadyOffered=false){
  const employer=Array.isArray(request.employers)?request.employers[0]:request.employers;
  const profession=PROFESSIONS.find(item=>item.id===request.profession_id)?.label||"حرفه نامشخص";
  const price=Number(request.price_amount||0).toLocaleString("fa-IR")+" تومان";
  const deadlineDate=formatIranDateTime(request.deadline,{dateStyle:"medium",timeStyle:"short"});
  const days=Number(request.deadline_days);
  const deadline=Number.isInteger(days)&&days>0?fa(days)+" روز فرصت · تا "+deadlineDate:deadlineDate;
  const created=formatIranDateTime(request.created_at,{dateStyle:"medium"});
  const offerAction=ROLE==="editor"
    ?(alreadyOffered?'<div class="order-offer-submitted">✓ پیشنهادت برای این سفارش ثبت شده است.</div>':'<button type="button" class="btn sm order-offer-start" data-order-offer-start data-request-id="'+esc(request.id)+'" data-request-title="'+esc(request.title)+'" data-employer-id="'+esc(request.employer_id)+'">ثبت درخواست سفارش</button>')
    :"";
  return '<article class="employer-request-card"><div class="employer-request-top"><span class="employer-request-profession">'+esc(profession)+'</span><time>'+esc(created)+'</time></div><h3>'+esc(request.title)+'</h3><p class="employer-request-description">'+esc(request.description)+'</p><div class="employer-request-meta"><span><small>بودجه پیشنهادی</small><b>'+esc(price)+'</b></span><span><small>مهلت انجام</small><b>'+esc(deadline)+'</b></span></div><div class="employer-request-footer"><span>ثبت‌کننده: <b>'+esc(employer?.display_name||"کارفرما")+'</b></span><span>'+esc(employer?.city||"")+'</span></div>'+offerAction+'</article>';
}
async function loadEmployerRequests(){
  const host=$("#employerRequestsBoard");if(!host)return;

  // تابلو فقط برای ادیتور تأییدشده و مدیر قابل مشاهده است.
  if(ROLE!=="editor"&&ROLE!=="admin"){
    host.innerHTML='<div class="empty">این تابلو مخصوص ادیتوران تأییدشده‌ی انجمن است. برای دیدن فرصت‌های کاری، با حساب ادیتور وارد شو.</div>';
    return;
  }

  const currentEditor=ROLE==="editor"?EDS.find(editor=>editor.id===MY_ID):null;
  if(ROLE==="editor"&&!currentEditor){
    host.innerHTML='<div class="empty">اطلاعات پروفایل ادیتورت پیدا نشد. یک بار صفحه را تازه‌سازی کن.</div>';
    return;
  }

  const editorProfessions=new Set(
    (currentEditor?.professions||[])
      .filter(id=>PROFESSIONS.some(item=>item.id===id))
      .slice(0,4)
  );
  if(ROLE==="editor"&&!editorProfessions.size){
    host.innerHTML='<div class="empty">برای نمایش درخواست‌های مرتبط، ابتدا حرفه‌هایت را در پروفایل ثبت کن.</div>';
    return;
  }

  host.innerHTML='<div class="empty">در حال دریافت درخواست‌های مرتبط...</div>';
  try{
    const {data,error}=await sb.from("employer_requests")
      .select("id,title,description,price_amount,deadline,deadline_days,profession_id,created_at,employer_id,employers(display_name,city)")
      .eq("status","published")
      .order("created_at",{ascending:false})
      .limit(100);
    if(error)throw error;

    // پیشنهادهای قبلی ادیتور را مشخص می‌کنیم تا برای یک سفارش دوباره پیشنهاد تکراری ثبت نکند.
    let existingOfferIds=new Set();
    if(ROLE==="editor"){
      const {data:offers,error:offersError}=await sb.from("employer_order_offers")
        .select("request_id,status")
        .eq("editor_id",MY_ID)
        .in("status",["pending","accepted"]);
      if(offersError)throw offersError;
      existingOfferIds=new Set((offers||[]).map(offer=>offer.request_id));
    }
    const visibleRequests=ROLE==="editor"
      ?(data||[]).filter(request=>editorProfessions.has(request.profession_id))
      :(data||[]);
    host.innerHTML=visibleRequests.length
      ?visibleRequests.map(request=>employerRequestCard(request,existingOfferIds.has(request.id))).join("")
      :'<div class="empty">فعلاً پروژه‌ای متناسب با حرفه‌های ثبت‌شده‌ی تو منتشر نشده است.</div>';
  }catch(error){
    host.innerHTML='<div class="empty">دریافت تابلو اعلانات ناموفق بود: '+esc(error.message)+'</div>';
  }
}
async function renderEmployerDashboard(){
  if(ROLE!=="employer"||!MY_ID){location.hash="#/employer-panel";return;}
  VIEW="employer-dashboard";
  app().innerHTML='<div class="verification-wrap"><a class="back" href="#/">بازگشت به سایت</a><div class="card"><span class="eyebrow">پنل اختصاصی کارفرما</span><h1>سلام '+esc(MY_EMPLOYER_NAME||"کارفرما")+' 👋</h1><p class="muted">از این بخش می‌توانی درخواست پروژه ثبت کنی تا در تابلو اعلانات نمایش داده شود.</p><div class="notification-dropdown-wrap"><details class="account-dropdown notifications-dropdown" id="employerNotifications"><summary>اعلان‌ها <span id="employerUnreadCount" class="notification-count"></span></summary><div class="account-dropdown-content" id="employerNotificationsContent"><p class="notification-empty">در حال دریافت اعلان‌ها...</p></div></details></div><form id="employerRequestForm" class="verification-form"><div class="field full"><label for="er_title">عنوان درخواست</label><input id="er_title" maxlength="120" minlength="5" required placeholder="مثلاً طراحی لوگو برای برند"></div><div class="field full"><label for="er_description">توضیحات تکمیلی درخواست</label><textarea id="er_description" rows="5" maxlength="4000" minlength="20" required placeholder="جزئیات پروژه و موارد موردنیاز را توضیح بده..."></textarea></div><div class="field"><label for="er_price">قیمت پیشنهادی (تومان)</label><input id="er_price" type="number" min="1" step="1" required placeholder="مثلاً ۵۰۰۰۰۰"></div><div class="field"><label for="er_deadline_days">مدت مهلت انجام (روز)</label><input id="er_deadline_days" type="number" min="1" max="3650" step="1" required placeholder="مثلاً ۱۰۰"><small class="muted" id="er_deadline_preview">مدت را به روز وارد کن؛ موعد نهایی با زمان ایران محاسبه می‌شود.</small></div><div class="field full"><label for="er_profession">حرفه موردنیاز</label><select id="er_profession" required><option value="">انتخاب حرفه</option>'+PROFESSIONS.map(item=>'<option value="'+esc(item.id)+'">'+esc(item.label)+'</option>').join("")+'</select></div><div class="field full"><button class="btn full" id="er_submit" type="submit">ثبت درخواست در تابلو اعلانات</button><div class="err" id="er_error"></div></div></form></div><div class="card employer-orders-panel" style="margin-top:18px"><div class="employer-orders-panel-head"><div><h2>مدیریت سفارش‌ها و پیشنهادها</h2><p class="muted">هر سفارش را باز کن، همه پیشنهادهای ادیتورها را کنار هم ببین و بهترین گزینه را انتخاب کن.</p></div></div><div id="myEmployerRequests" class="employer-board-grid"><div class="empty">در حال دریافت...</div></div></div></div>';
  const form=$("#employerRequestForm");
  const deadlineDaysInput=$("#er_deadline_days"),deadlinePreview=$("#er_deadline_preview");
  const updateDeadlinePreview=()=>{
    const raw=deadlineDaysInput.value.trim(),days=Number(raw);
    if(!raw){deadlinePreview.textContent="مدت را به روز وارد کن؛ مثلاً ۱۰۰ روز.";return;}
    if(!Number.isInteger(days)||days<1||days>3650){deadlinePreview.textContent="مدت مهلت باید بین ۱ تا ۳۶۵۰ روز باشد.";return;}
    const deadline=deadlineFromDays(days);
    deadlinePreview.textContent=fa(days)+" روز فرصت · موعد نهایی به وقت ایران: "+formatIranDateTime(deadline,{dateStyle:"medium",timeStyle:"short"});
  };
  deadlineDaysInput.addEventListener("input",updateDeadlinePreview);
  updateDeadlinePreview();
  form.addEventListener("submit",async ev=>{
    ev.preventDefault();const button=$("#er_submit"),errorBox=$("#er_error");button.disabled=true;button.textContent="در حال ثبت...";errorBox.textContent="";
    try{
      if(ROLE!=="employer"||!MY_ID)throw new Error("برای ثبت درخواست باید با حساب کارفرمای تأییدشده وارد شوی.");
      const title=$("#er_title").value.trim(),description=$("#er_description").value.trim(),price=Number($("#er_price").value),durationDays=Number(deadlineDaysInput.value),profession=$("#er_profession").value;
      const deadline=deadlineFromDays(durationDays);
      if(title.length<5||description.length<20)throw new Error("عنوان حداقل ۵ و توضیحات حداقل ۲۰ نویسه باشد.");
      if(!Number.isFinite(price)||price<=0||!Number.isInteger(price))throw new Error("قیمت باید یک عدد صحیح بزرگ‌تر از صفر باشد.");
      if(!Number.isInteger(durationDays)||durationDays<1||durationDays>3650)throw new Error("مدت مهلت باید بین ۱ تا ۳۶۵۰ روز باشد.");
      if(!PROFESSIONS.some(item=>item.id===profession))throw new Error("یک حرفه معتبر انتخاب کن.");
      const {error}=await sb.from("employer_requests").insert({employer_id:MY_ID,title,description,price_amount:price,deadline:deadline.toISOString(),deadline_days:durationDays,profession_id:profession,status:"published"});
      if(error)throw error;
      form.reset();updateDeadlinePreview();toast("درخواست در تابلو اعلانات منتشر شد.");await loadMyEmployerRequests();
      if($("#employerRequestsBoard"))loadEmployerRequests();
    }catch(error){errorBox.textContent=error.message||"ثبت درخواست ناموفق بود.";}
    finally{button.disabled=false;button.textContent="ثبت درخواست در تابلو اعلانات";}
  });
  await loadMyEmployerRequests();
  await loadEmployerOrderNotifications();
  startEmployerOrderRealtime();
}
function calculateOrderOfferRanking(offers){
  const pending=(offers||[]).filter(offer=>offer.status==="pending");
  if(!pending.length)return {ranked:[],cheapest:null,fastest:null,best:null};
  const prices=pending.map(offer=>Number(offer.proposed_price));
  const days=pending.map(offer=>Number(offer.proposed_days));
  const minPrice=Math.min(...prices),maxPrice=Math.max(...prices);
  const minDays=Math.min(...days),maxDays=Math.max(...days);
  const ranked=pending.map(offer=>{
    const price=Number(offer.proposed_price),duration=Number(offer.proposed_days);
    const priceScore=(price-minPrice)/(maxPrice-minPrice||1);
    const timeScore=(duration-minDays)/(maxDays-minDays||1);
    return {...offer,recommendationScore:priceScore+timeScore};
  }).sort((a,b)=>a.recommendationScore-b.recommendationScore||
    Number(a.proposed_price)-Number(b.proposed_price)||
    Number(a.proposed_days)-Number(b.proposed_days));
  const cheapest=[...pending].sort((a,b)=>Number(a.proposed_price)-Number(b.proposed_price)||Number(a.proposed_days)-Number(b.proposed_days))[0];
  const fastest=[...pending].sort((a,b)=>Number(a.proposed_days)-Number(b.proposed_days)||Number(a.proposed_price)-Number(b.proposed_price))[0];
  return {ranked,cheapest,fastest,best:ranked[0]||null};
}
function employerOwnRequestCard(request,offers){
  const list=offers||[];
  const ranking=calculateOrderOfferRanking(list);
  const isClosed=request.status==="closed";
  const accepted=list.find(offer=>offer.status==="accepted");
  const profession=PROFESSIONS.find(item=>item.id===request.profession_id)?.label||"حرفه نامشخص";
  const state=isClosed?"سفارش بسته شده":"در انتظار انتخاب ادیتور";
  const lowest=ranking.cheapest?Number(ranking.cheapest.proposed_price).toLocaleString("fa-IR")+" تومان":"هنوز پیشنهادی نیست";
  const fastest=ranking.fastest?fa(ranking.fastest.proposed_days)+" روز":"—";
  const acceptedEditor=accepted?"<small class=\"employer-order-winner\">انتخاب نهایی انجام شد</small>":"";
  return '<article class="employer-request-card employer-order-card">'+
    '<div class="employer-request-top"><span class="employer-request-profession">'+esc(profession)+'</span><span class="employer-order-state '+(isClosed?"closed":"open")+'">'+esc(state)+'</span></div>'+
    '<h3>'+esc(request.title)+'</h3>'+
    '<p class="employer-request-description">'+esc(request.description)+'</p>'+
    '<div class="employer-request-meta employer-order-meta">'+
      '<span><small>تعداد پیشنهادها</small><b>'+fa(list.length)+' پیشنهاد</b></span>'+
      '<span><small>کمترین قیمت پیشنهادی</small><b>'+esc(lowest)+'</b></span>'+
      '<span><small>سریع‌ترین زمان</small><b>'+esc(fastest)+'</b></span>'+
    '</div>'+
    (accepted?'<div class="employer-order-winner">پیشنهاد انتخاب‌شده: '+esc(Number(accepted.proposed_price).toLocaleString("fa-IR"))+' تومان · '+esc(fa(accepted.proposed_days))+' روز</div>':"")+
    acceptedEditor+
    '<div class="employer-request-footer"><span>مهلت سفارش: '+esc(formatIranDateTime(request.deadline,{dateStyle:"medium",timeStyle:"short"}))+'</span><span>'+esc(formatIranDateTime(request.created_at,{dateStyle:"medium"}))+'</span></div>'+
    '<div class="employer-order-card-actions"><button type="button" class="btn sm employer-order-review" data-employer-request-offers="'+esc(request.id)+'">بررسی پیشنهادهای ادیتورها <span>›</span></button><button type="button" class="btn sm dg employer-order-delete" data-employer-request-delete="'+esc(request.id)+'">حذف سفارش</button></div>'+
  '</article>';
}
async function loadMyEmployerRequests(){
  const host=$("#myEmployerRequests");if(!host||ROLE!=="employer"||!MY_ID)return;
  try{
    const [requestResult,offerResult]=await Promise.all([
      sb.from("employer_requests")
        .select("id,title,description,price_amount,deadline,deadline_days,profession_id,created_at,employer_id,status")
        .eq("employer_id",MY_ID).order("created_at",{ascending:false}).limit(100),
      sb.from("employer_order_offers")
        .select("id,request_id,proposed_price,proposed_days,status,created_at")
        .eq("employer_id",MY_ID).order("created_at",{ascending:false}).limit(500)
    ]);
    if(requestResult.error)throw requestResult.error;
    if(offerResult.error)throw offerResult.error;
    const offersByRequest=new Map();
    (offerResult.data||[]).forEach(offer=>{
      if(!offersByRequest.has(offer.request_id))offersByRequest.set(offer.request_id,[]);
      offersByRequest.get(offer.request_id).push(offer);
    });
    const requests=requestResult.data||[];
    host.innerHTML=requests.length
      ?requests.map(request=>employerOwnRequestCard(request,offersByRequest.get(request.id)||[])).join("")
      :'<div class="empty">هنوز سفارشی ثبت نکرده‌ای.</div>';
  }catch(error){
    host.innerHTML='<div class="empty">دریافت سفارش‌ها ناموفق بود: '+esc(error.message)+'</div>';
  }
}
async function deleteEmployerRequest(button){
  if(ROLE!=="employer"||!MY_ID)throw new Error("فقط صاحب سفارش می‌تواند آن را حذف کند.");
  const requestId=button.dataset.employerRequestDelete;
  if(!requestId)throw new Error("شناسه سفارش معتبر نیست.");
  const card=button.closest(".employer-order-card");
  const title=card?.querySelector("h3")?.textContent?.trim()||"این سفارش";
  if(!confirm("سفارش «"+title+"» برای همیشه حذف شود؟ تمام پیشنهادهای ثبت‌شده و اعلان‌های کارفرما برای این سفارش هم از دیتابیس پاک می‌شوند."))return;
  const previousText=button.textContent;
  button.disabled=true;
  button.textContent="در حال حذف...";
  try{
    const {data,error}=await sb.from("employer_requests")
      .delete()
      .eq("id",requestId)
      .eq("employer_id",MY_ID)
      .select("id")
      .maybeSingle();
    if(error)throw error;
    if(!data?.id)throw new Error("سفارش حذف نشد؛ ممکن است دیگر وجود نداشته باشد یا دسترسی کافی نداشته باشی.");
    toast("سفارش و پیشنهادها و اعلان‌های وابسته از دیتابیس حذف شدند.");
    await Promise.all([loadMyEmployerRequests(),loadEmployerOrderNotifications()]);
    const openReview=$("#layer .employer-order-dialog");
    if(openReview)$("#layer").innerHTML="";
  }catch(error){
    button.disabled=false;
    button.textContent=previousText;
    throw error;
  }
}

async function openEmployerRequestOffers(requestId){
  if(ROLE!=="employer"||!MY_ID)throw new Error("فقط کارفرما می‌تواند پیشنهادهای سفارش را بررسی کند.");
  const [{data:request,error:requestError},{data:offers,error:offersError}]=await Promise.all([
    sb.from("employer_requests")
      .select("id,title,description,price_amount,deadline,deadline_days,profession_id,created_at,status")
      .eq("id",requestId).eq("employer_id",MY_ID).single(),
    sb.from("employer_order_offers")
      .select("id,request_id,editor_id,employer_id,proposed_price,proposed_days,status,created_at,responded_at")
      .eq("request_id",requestId).eq("employer_id",MY_ID).order("created_at",{ascending:true})
  ]);
  if(requestError)throw requestError;
  if(offersError)throw offersError;
  const offerRows=offers||[];
  const editorIds=[...new Set(offerRows.map(offer=>offer.editor_id).filter(Boolean))];
  const {data:publicEditors,error:publicEditorsError}=editorIds.length
    ?await publicSb.from("public_editors").select("id,name,avatar_url,avatar_emoji,city").in("id",editorIds)
    :{data:[],error:null};
  if(publicEditorsError)throw publicEditorsError;
  const editorMap=new Map((publicEditors||[]).map(editor=>[editor.id,editor]));
  const list=offerRows.map(offer=>({...offer,editor:editorMap.get(offer.editor_id)||null}));
  const ranking=calculateOrderOfferRanking(list);
  const isOpen=request.status==="published";
  const accepted=list.find(offer=>offer.status==="accepted");
  const statusText=isOpen?"این سفارش هنوز باز است و می‌تواند پیشنهاد جدید بگیرد.":"این سفارش پس از انتخاب ادیتور بسته شده است.";
  const summary=ranking.best
    ?'<div class="employer-order-recommendation"><div class="employer-order-recommendation-icon">✦</div><div><small>پیشنهاد متعادل سامانه</small><b>'+esc(ranking.best.editor?.name||"ادیتور")+'</b><p>'+esc(Number(ranking.best.proposed_price).toLocaleString("fa-IR"))+' تومان · '+esc(fa(ranking.best.proposed_days))+' روز</p><span>امتیاز با وزن برابر قیمت و زمان محاسبه شده؛ انتخاب نهایی با توست.</span></div></div>'
    :(accepted?'<div class="employer-order-recommendation"><div class="employer-order-recommendation-icon">✓</div><div><small>ادیتور انتخاب‌شده</small><b>'+esc(accepted.editor?.name||"ادیتور")+'</b><p>'+esc(Number(accepted.proposed_price).toLocaleString("fa-IR"))+' تومان · '+esc(fa(accepted.proposed_days))+' روز</p><span>سفارش با انتخاب این پیشنهاد بسته شده است.</span></div></div>':"");
  const ordered=[...list].sort((a,b)=>{
    const aPending=a.status==="pending",bPending=b.status==="pending";
    if(aPending!==bPending)return aPending?-1:1;
    if(aPending&&bPending){
      return (ranking.ranked.findIndex(item=>item.id===a.id))-(ranking.ranked.findIndex(item=>item.id===b.id));
    }
    if(a.status==="accepted")return -1;
    if(b.status==="accepted")return 1;
    return new Date(b.created_at)-new Date(a.created_at);
  });
  const cards=ordered.map((offer,index)=>{
    const editor=offer.editor||{};
    const price=Number(offer.proposed_price);
    const duration=Number(offer.proposed_days);
    const state=offer.status==="accepted"?"پذیرفته شده":offer.status==="rejected"?"رد شده":"در انتظار بررسی";
    const tags=[];
    if(offer.status==="pending"&&ranking.best?.id===offer.id)tags.push('<span class="employer-offer-tag best">پیشنهاد متعادل</span>');
    if(offer.status==="pending"&&ranking.cheapest?.id===offer.id)tags.push('<span class="employer-offer-tag">کمترین قیمت</span>');
    if(offer.status==="pending"&&ranking.fastest?.id===offer.id)tags.push('<span class="employer-offer-tag">سریع‌ترین زمان</span>');
    const actions=offer.status==="pending"&&isOpen
      ?'<div class="employer-offer-actions"><button type="button" class="btn sm" data-order-offer-decision="accepted" data-offer-id="'+esc(offer.id)+'" data-request-id="'+esc(request.id)+'">پذیرش پیشنهاد</button><button type="button" class="btn sm dg" data-order-offer-decision="rejected" data-offer-id="'+esc(offer.id)+'" data-request-id="'+esc(request.id)+'">رد پیشنهاد</button></div>'
      :"";
    const response=offer.responded_at?'<small class="employer-offer-response">زمان پاسخ: '+esc(formatIranDateTime(offer.responded_at,{dateStyle:"medium",timeStyle:"short"}))+'</small>':"";
    return '<article class="employer-offer-row '+(offer.status==="accepted"?"accepted":offer.status==="rejected"?"rejected":"")+'">'+
      '<div class="employer-offer-row-top"><div><small>ادیتور '+fa(index+1)+'</small><b>'+esc(editor.name||"ادیتور انجمن")+'</b><span>'+esc(editor.city||"")+'</span></div><span class="employer-order-state '+(offer.status==="pending"?"open":offer.status==="accepted"?"closed":"rejected")+'">'+esc(state)+'</span></div>'+
      '<div class="employer-offer-values"><div><small>قیمت پیشنهادی</small><b>'+esc(price.toLocaleString("fa-IR"))+' تومان</b></div><div><small>زمان تحویل</small><b>'+esc(fa(duration))+' روز</b></div></div>'+
      '<div class="employer-offer-tags">'+tags.join("")+'</div>'+
      '<small class="employer-offer-date">ارسال پیشنهاد: '+esc(formatIranDateTime(offer.created_at,{dateStyle:"medium",timeStyle:"short"}))+'</small>'+
      response+actions+
    '</article>';
  }).join("");
  $("#layer").innerHTML='<div class="order-offer-modal" data-order-offer-close><section class="order-offer-dialog employer-order-dialog" role="dialog" aria-modal="true" aria-labelledby="employerOrderReviewTitle">'+
    '<div class="employer-order-review-head"><div><small>مدیریت سفارش</small><h2 id="employerOrderReviewTitle">'+esc(request.title)+'</h2><p>'+esc(statusText)+'</p></div><button type="button" class="leaderboard-close" data-order-offer-close aria-label="بستن">×</button></div>'+
    '<div class="employer-order-detail-summary"><span><small>بودجه اعلام‌شده</small><b>'+esc(Number(request.price_amount||0).toLocaleString("fa-IR"))+' تومان</b></span><span><small>مهلت کل سفارش</small><b>'+esc(fa(request.deadline_days||0))+' روز</b></span><span><small>تعداد پیشنهادها</small><b>'+fa(list.length)+'</b></span></div>'+
    summary+
    '<div class="employer-order-ranking-note">نشان «کمترین قیمت» و «سریع‌ترین زمان» جداگانه مشخص می‌شوند. پیشنهاد متعادل نیز با وزن ۵۰٪ قیمت و ۵۰٪ زمان رتبه‌بندی شده است؛ این فقط پیشنهاد سامانه است و هیچ ادیتوری خودکار انتخاب نمی‌شود.</div>'+
    '<div id="orderReviewError" class="err"></div>'+
    (cards||'<div class="empty">هنوز هیچ ادیتوری برای این سفارش پیشنهادی ثبت نکرده است.</div>')+
    '<div class="order-offer-dialog-actions"><button type="button" class="btn g" data-order-offer-close>بستن</button></div>'+
  '</section></div>';
  bindEmployerOrderDecisionButtons($('#layer'))
}



async function submitEditorOrderOffer(form){
  if(ROLE!=="editor"||!MY_ID)throw new Error("برای ثبت پیشنهاد باید با حساب ادیتور وارد شوی.");
  const requestId=form.elements.request_id.value;
  const employerId=form.elements.employer_id.value;
  const price=Number(form.elements.proposed_price.value);
  const days=Number(form.elements.proposed_days.value);
  if(!Number.isSafeInteger(price)||price<=0)throw new Error("قیمت پیشنهادی باید عدد صحیح و بیشتر از صفر باشد.");
  if(!Number.isInteger(days)||days<1||days>3650)throw new Error("مدت پیشنهادی باید بین ۱ تا ۳۶۵۰ روز باشد.");
  const button=form.querySelector("[type=submit]");button.disabled=true;button.textContent="در حال ارسال...";
  const {error}=await sb.from("employer_order_offers").insert({
    request_id:requestId,editor_id:MY_ID,employer_id:employerId,
    proposed_price:price,proposed_days:days,status:"pending"
  });
  if(error){
    if(error.code==="23505")throw new Error("برای این سفارش قبلاً پیشنهاد فرستاده‌ای.");
    throw error;
  }
  $("#layer").innerHTML="";
  toast("پیشنهادت برای کارفرما ارسال شد.");
  await loadEmployerRequests();
}

function openEditorOrderOfferForm(button){
  if(ROLE!=="editor"||!MY_ID){location.hash="#/account";return;}
  const title=button.dataset.requestTitle||"این سفارش";
  $("#layer").innerHTML='<div class="order-offer-modal" data-order-offer-close><section class="order-offer-dialog" role="dialog" aria-modal="true" aria-labelledby="orderOfferTitle"><h2 id="orderOfferTitle">پیشنهاد همکاری</h2><p class="community-note">برای سفارش «'+esc(title)+'» قیمت و زمان پیشنهادی خودت را وارد کن.</p><form id="editorOrderOfferForm"><input type="hidden" name="request_id" value="'+esc(button.dataset.requestId)+'"><input type="hidden" name="employer_id" value="'+esc(button.dataset.employerId)+'"><div class="field"><label for="orderOfferPrice">قیمت پیشنهادی (تومان)</label><input id="orderOfferPrice" name="proposed_price" type="number" min="1" step="1" required placeholder="مثلاً ۸۰۰۰۰۰"></div><div class="field"><label for="orderOfferDays">مدت پیشنهادی انجام (روز)</label><input id="orderOfferDays" name="proposed_days" type="number" min="1" max="3650" step="1" required placeholder="مثلاً ۷"></div><div class="err" id="orderOfferError"></div><div class="order-offer-dialog-actions"><button class="btn" type="submit">ارسال پیشنهاد به کارفرما</button><button class="btn g" type="button" data-order-offer-close>انصراف</button></div></form></section></div>';
}

let employerOrderRealtimeChannel=null;
async function loadEmployerOrderNotifications(){
  const host=$("#employerNotificationsContent");
  if(!host||ROLE!=="employer"||!MY_ID)return;
  try{
    const {data:notifications,error}=await sb.from("employer_notifications")
      .select("id,offer_id,title,message,is_read,created_at")
      .eq("employer_id",MY_ID).order("created_at",{ascending:false}).limit(40);
    if(error)throw error;
    const items=notifications||[];
    const unread=items.filter(item=>!item.is_read).length;
    const count=$("#employerUnreadCount");if(count)count.textContent=unread?fa(unread):"";
    const offerIds=[...new Set(items.map(item=>item.offer_id).filter(Boolean))];
    let offers=[];
    if(offerIds.length){
      const {data:offersData,error:offerError}=await sb.from("employer_order_offers")
        .select("id,status,proposed_price,proposed_days,editor_id,request:employer_requests(title)")
        .in("id",offerIds);
      if(offerError)throw offerError;
      const offerRows=offersData||[];
      const editorIds=[...new Set(offerRows.map(offer=>offer.editor_id).filter(Boolean))];
      const {data:publicEditors,error:publicEditorsError}=editorIds.length
        ?await publicSb.from("public_editors").select("id,name").in("id",editorIds)
        :{data:[],error:null};
      if(publicEditorsError)throw publicEditorsError;
      const editorMap=new Map((publicEditors||[]).map(editor=>[editor.id,editor]));
      offers=offerRows.map(offer=>({...offer,editor:editorMap.get(offer.editor_id)||null}));
    }
    const offerMap=new Map(offers.map(offer=>[offer.id,offer]));
    host.innerHTML='<div class="editor-notifications-head"><h3>اعلان‌ها</h3><span class="community-note">'+(unread?fa(unread)+" اعلان خوانده‌نشده":"همه اعلان‌ها خوانده شده‌اند")+'</span></div>'+
      (items.length?items.map(item=>{
        const offer=offerMap.get(item.offer_id);
        const status=offer?.status==="accepted"?"پذیرفته شده":offer?.status==="rejected"?"رد شده":"در انتظار بررسی";
        return '<article class="order-offer-notification '+(!item.is_read?"unread":"")+'"><b>'+esc(item.title)+'</b><p>'+esc(item.message)+'</p><small class="community-note">'+esc(formatIranDateTime(item.created_at,{dateStyle:"medium",timeStyle:"short"}))+'</small>'+(item.offer_id?'<div class="notice-actions"><button type="button" class="btn sm" data-order-offer-view="'+esc(item.offer_id)+'">بررسی پیشنهادهای سفارش · '+esc(status)+'</button></div>':"")+'</article>';
      }).join(""):'<p class="notification-empty">هنوز اعلانی نداری.</p>');
    // اعلان فقط پس از مشاهده‌ی پیشنهاد خوانده‌شده محسوب می‌شود؛ badge تا آن زمان باقی می‌ماند.
  }catch(error){host.innerHTML='<p class="err">دریافت اعلان‌ها ناموفق بود: '+esc(error.message)+'</p>';}
}
function startEmployerOrderRealtime(){
  if(ROLE!=="employer"||!MY_ID)return;
  if(employerOrderRealtimeChannel)sb.removeChannel(employerOrderRealtimeChannel);
  employerOrderRealtimeChannel=sb.channel("employer-order-notifications-"+MY_ID)
    .on("postgres_changes",{event:"INSERT",schema:"public",table:"employer_notifications",filter:"employer_id=eq."+MY_ID},payload=>{
      loadEmployerOrderNotifications();
      toast("پیشنهاد همکاری جدید دریافت شد.");
    }).subscribe();
}
async function openEmployerOrderOffer(offerId){
  if(ROLE!=="employer"||!MY_ID)throw new Error("فقط کارفرما می‌تواند پیشنهادها را مشاهده کند.");
  const {data:offer,error}=await sb.from("employer_order_offers")
    .select("id,request_id,editor_id,employer_id,proposed_price,proposed_days,status,created_at,responded_at,request:employer_requests(title,description,price_amount,deadline,deadline_days)")
    .eq("id",offerId).eq("employer_id",MY_ID).single();
  if(error)throw error;
  const [{data:publicEditor,error:publicEditorError},{data:requestData,error:requestError}]=await Promise.all([
    offer.editor_id
      ?publicSb.from("public_editors").select("id,name,avatar_url,avatar_emoji,city").eq("id",offer.editor_id).maybeSingle()
      :Promise.resolve({data:null,error:null}),
    Promise.resolve({data:Array.isArray(offer.request)?offer.request[0]:offer.request,error:null})
  ]);
  if(publicEditorError)throw publicEditorError;
  if(requestError)throw requestError;
  const editor=publicEditor||null;
  const request=requestData||null;
  const status=offer.status==="accepted"?"پذیرفته شده":offer.status==="rejected"?"رد شده":"در انتظار بررسی";
  const responseTime=offer.responded_at
    ?'<div><small>زمان پاسخ</small><b>'+esc(formatIranDateTime(offer.responded_at,{dateStyle:"medium",timeStyle:"short"}))+'</b></div>'
    :"";
  const actions=offer.status==="pending"
    ?'<div class="order-offer-dialog-actions"><button class="btn" type="button" data-order-offer-decision="accepted" data-offer-id="'+esc(offer.id)+'" data-request-id="'+esc(offer.request_id)+'">پذیرش پیشنهاد</button><button class="btn dg" type="button" data-order-offer-decision="rejected" data-offer-id="'+esc(offer.id)+'" data-request-id="'+esc(offer.request_id)+'">رد پیشنهاد</button></div><p class="community-note">با انتخاب «پذیرش پیشنهاد»، پیشنهاد ادیتور را می‌پذیری و اعلان تأیید برای او ارسال می‌شود.</p>'
    :'<p class="community-note">این پیشنهاد قبلاً '+esc(status)+' است.</p>';
  $("#layer").innerHTML='<div class="order-offer-modal" data-order-offer-close><section class="order-offer-dialog" role="dialog" aria-modal="true" aria-labelledby="employerOfferTitle"><h2 id="employerOfferTitle">جزئیات پیشنهاد ادیتور</h2><p class="community-note">سفارش: '+esc(request?.title||"سفارش حذف‌شده")+'</p><div class="order-offer-detail-grid"><div><small>نام ادیتور</small><b>'+esc(editor?.name||"ادیتور")+'</b></div><div><small>قیمت پیشنهادی</small><b>'+esc(Number(offer.proposed_price).toLocaleString("fa-IR"))+' تومان</b></div><div><small>زمان پیشنهادی</small><b>'+esc(fa(offer.proposed_days)+" روز")+'</b></div><div><small>وضعیت</small><b>'+esc(status)+'</b></div>'+responseTime+'</div><div class="order-offer-notice"><b>توضیحات سفارش</b><p>'+esc(request?.description||"—")+'</p></div>'+actions+'<div class="order-offer-dialog-actions"><button class="btn g" type="button" data-order-offer-close>بستن</button></div></section></div>';
  bindEmployerOrderDecisionButtons($('#layer'))
}

function bindEmployerOrderDecisionButtons(root){
  if(!root)return;
  root.querySelectorAll("[data-order-offer-decision]").forEach(button=>{
    if(button.dataset.directDecisionBound==="1")return;
    button.dataset.directDecisionBound="1";
    button.addEventListener("click",ev=>{
      ev.preventDefault();
      ev.stopPropagation();
      if(button.disabled)return;
      decideEmployerOrderOffer(button).catch(error=>{
        const errorBox=button.closest(".order-offer-dialog")?.querySelector("#orderReviewError");
        if(errorBox)errorBox.textContent=error.message||"ثبت تصمیم ناموفق بود.";
        toast(error.message||"ثبت تصمیم ناموفق بود.");
      });
    });
  });
}
async function decideEmployerOrderOffer(button){
  if(ROLE!=="employer"||!MY_ID)throw new Error("دسترسی کارفرما لازم است.");
  const decision=button.dataset.orderOfferDecision,offerId=button.dataset.offerId;
  const requestId=button.dataset.requestId||button.closest("[data-order-review-request]")?.dataset.orderReviewRequest||"";
  if(!["accepted","rejected"].includes(decision))throw new Error("وضعیت انتخاب‌شده معتبر نیست.");
  const previousText=button.textContent;
  button.disabled=true;button.textContent="در حال ثبت...";
  try{
    const {data,error}=await sb.rpc("respond_to_employer_order_offer",{p_offer_id:offerId,p_decision:decision});
    if(error)throw error;
    if(data&&data.ok===false)throw new Error("ثبت تصمیم انجام نشد؛ وضعیت سفارش را دوباره بررسی کن.");
    if(decision==="accepted")toast("پیشنهاد پذیرفته شد و سفارش برای ادیتورهای دیگر بسته شد.");
    else toast("پیشنهاد رد شد؛ سفارش همچنان برای دریافت پیشنهادهای دیگر باز است.");
    await Promise.all([loadEmployerOrderNotifications(),loadMyEmployerRequests()]);
    if(requestId)await openEmployerRequestOffers(requestId);
    else $("#layer").innerHTML="";
  }catch(error){
    button.disabled=false;button.textContent=previousText;
    const errorBox=$("#orderReviewError");if(errorBox)errorBox.textContent=error.message||"ثبت تصمیم ناموفق بود.";
    throw error;
  }
}

function directoryCreatedAt(item){
  const value=Date.parse(item.created_at||"");
  return Number.isFinite(value)?value:0;
}
function sortDirectoryItems(items,type){
  const sorted=[...items];
  const dateDesc=(a,b)=>directoryCreatedAt(b)-directoryCreatedAt(a);
  const textCompare=(a,b,key)=>String(a[key]||"").localeCompare(String(b[key]||""),"fa");
  const mode=DIRECTORY_SORT;
  let compare;
  if(type==="editors"){
    switch(mode){
      case "oldest": compare=(a,b)=>directoryCreatedAt(a)-directoryCreatedAt(b); break;
      case "portfolio": compare=(a,b)=>(b.portfolio?.length||0)-(a.portfolio?.length||0); break;
      case "projects": compare=(a,b)=>(Number(b.projects)||0)-(Number(a.projects)||0); break;
      case "experience": compare=(a,b)=>(Number(b.exp)||0)-(Number(a.exp)||0); break;
      case "verified": compare=(a,b)=>Number(b.is_verified===true)-Number(a.is_verified===true); break;
      case "name": compare=(a,b)=>textCompare(a,b,"name"); break;
      default: compare=dateDesc;
    }
  }else{
    switch(mode){
      case "oldest": compare=(a,b)=>directoryCreatedAt(a)-directoryCreatedAt(b); break;
      case "name": compare=(a,b)=>textCompare(a,b,"display_name"); break;
      case "city": compare=(a,b)=>textCompare(a,b,"city"); break;
      default: compare=dateDesc;
    }
  }
  return sorted.sort((a,b)=>compare(a,b)||dateDesc(a,b));
}
function updateDirectorySortOptions(type){
  const select=$("#directorySort");if(!select)return;
  const options=type==="employers"
    ?[
      ["newest","جدیدترین عضویت"],
      ["oldest","قدیمی‌ترین عضویت"],
      ["name","نام کارفرما (الفبایی)"],
      ["city","شهر (الفبایی)"]
    ]
    :[
      ["newest","جدیدترین عضویت"],
      ["oldest","قدیمی‌ترین عضویت"],
      ["portfolio","بیشترین نمونه‌کار"],
      ["projects","بیشترین پروژه انجام‌شده"],
      ["experience","بیشترین سابقه کاری"],
      ["verified","ادیتوران تأییدشده"],
      ["name","نام ادیتور (الفبایی)"]
    ];
  if(!options.some(([value])=>value===DIRECTORY_SORT))DIRECTORY_SORT="newest";
  select.innerHTML=options.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join("");
  select.value=DIRECTORY_SORT;
}
function renderList(){
  const q = FILTER.q.trim().toLowerCase();
  const selectedProfession=PROFESSIONS.find(item=>item.label===FILTER.profession);
  const filtered = EDS.filter(e => (FILTER.profession === "همه" || (e.professions||[]).includes(selectedProfession?.id)) &&
    (!q || (e.name + " " + e.role + " " + (e.skills || []).join(" ") + " " + professionLabels(e.professions).join(" ")).toLowerCase().includes(q)));
  const list=sortDirectoryItems(filtered,"editors");
  const host = $("#elist");
  if (host) host.innerHTML = list.length ? list.map(edRow).join("") : `<div class="empty">${esc(T("noEditors"))}</div>`;
}
const LEADERBOARD_CATEGORIES = [
  {id:"thumbnail",title:"تامنیل"},{id:"trading-profile",title:"پروفایل معاملاتی"},{id:"ad-poster",title:"پوستر تبلیغات"},
  {id:"logo",title:"طراحی لوگو"},{id:"typography",title:"تایپوگرافی"},{id:"motion-graphics",title:"موشن گرافیک"}
];
let ACTIVE_LEADERBOARD_CATEGORY = "thumbnail";
function renderLeaderboardAdmin(category){
  const panel=$("#panel"); if(!panel)return;
  const selected=LEADERBOARD_CATEGORIES.find(x=>x.id===category)||LEADERBOARD_CATEGORIES[0];
  ACTIVE_LEADERBOARD_CATEGORY=selected.id;
  const ranks=Array.isArray(DRAFT.leaderboards[selected.id])?DRAFT.leaderboards[selected.id]:[];
  panel.innerHTML = '<div class="card"><h3>مدیریت ادیتوران برتر</h3><p style="color:var(--mu);font-size:13px">برای هر رتبه یک ادیتور انتخاب کن؛ رتبه‌ها از ۱ تا ۱۰ نمایش داده می‌شوند.</p><div class="lb-admin-categories">' +
    LEADERBOARD_CATEGORIES.map(item=>'<button class="chip '+(item.id===selected.id?"on":"") + '" data-lb-category="' + item.id + '">' + esc(item.title) + '</button>').join("") + '</div><div class="lb-admin-list">' +
    Array.from({length:10},(_,index)=>{const current=ranks[index]||"";return '<label class="lb-admin-row"><span class="lb-admin-rank">' + fa(index+1) + '</span><select data-lb-rank="' + index + '" aria-label="رتبه ' + (index+1) + '"><option value="">انتخاب ادیتور برای رتبه ' + fa(index+1) + '</option>' +
      EDS.map(editor=>'<option value="' + esc(editor.id) + '" ' + (editor.id===current?"selected":"") + '>' + esc(editor.name) + ' — ' + esc(editor.role||"بدون عنوان") + '</option>').join("") + '</select></label>';}).join("") +
    '</div><p style="margin-top:12px;color:var(--mu);font-size:12px">پس از انتخاب رتبه‌ها، «ذخیره تغییرات» را بزن.</p></div>';
  panel.querySelectorAll("[data-lb-rank]").forEach(select=>select.addEventListener("change",()=>{
    const index=Number(select.dataset.lbRank),value=select.value;
    const current=Array.isArray(DRAFT.leaderboards[selected.id])?[...DRAFT.leaderboards[selected.id]]:[];
    if(value&&current.some((id,i)=>i!==index&&id===value)){toast("هر ادیتور فقط یک رتبه در هر حرفه می‌تواند داشته باشد.");select.value=current[index]||"";return;}
    current[index]=value;DRAFT.leaderboards[selected.id]=current.slice(0,10);markDirty();
  }));
}
function openLeaderboard(category){
  const meta=LEADERBOARD_CATEGORIES.find(x=>x.id===category);if(!meta)return;
  const ids=Array.isArray(CFG.leaderboards?.[category])?CFG.leaderboards[category]:[];
  const ranked=ids.slice(0,10).map((id,index)=>({editor:EDS.find(editor=>editor.id===id),rank:index+1})).filter(item=>item.editor);
  $("#layer").innerHTML = '<div class="leaderboard-modal" id="mdl" data-lb-close><div class="leaderboard-dialog" role="dialog" aria-modal="true"><div class="leaderboard-head"><div><span class="eyebrow">TOP 10 · LEADERBOARD</span><h3>ادیتوران برتر ' + esc(meta.title) + '</h3><p>رتبه‌بندی رسمی انجمن ادیتوران</p></div><button class="leaderboard-close" type="button" data-lb-close>×</button></div>' +
    (ranked.length ? '<div class="leaderboard-list">' + ranked.map(item=>{const editor=item.editor;return '<div class="leaderboard-item"><span class="leaderboard-rank">' + fa(item.rank) + '</span><span class="leaderboard-avatar" style="--c:' + esc(editor.color||YELLOW_THEME.primary) + '">' + (editor.avatar_url ? '<img src="' + esc(editor.avatar_url) + '" alt="" loading="lazy" decoding="async">' : esc(editor.avatar_emoji||ini(editor.name))) + '</span><span><span class="leaderboard-name">' + esc(editor.name) + '</span><span class="leaderboard-role">' + esc(editor.role||"ادیتور انجمن") + '</span></span><a class="leaderboard-profile" href="#/editor/' + encodeURIComponent(editor.id) + '" data-lb-close>مشاهده پروفایل</a></div>';}).join("") + '</div>' : '<div class="leaderboard-empty">هنوز ادیتوری برای این حرفه رتبه‌بندی نشده است.</div>') + '</div></div>';
}
function renderHome(){
  VIEW = "home";
  const root = app();
  if (root) root.setAttribute("aria-busy", "false");
  const c = CFG, h = c.hero;
  const professions = ["همه", ...PROFESSIONS.map(item=>item.label)];
  app().innerHTML = `
  ${h.show ? `<section class="hero" style="padding-top:60px"><div class="wrap">
    <span class="eyebrow">${esc(h.eyebrow)}</span>
    <h1>${esc(h.line1)} <span class="l2">${esc(h.line2)}</span><span class="l3">${esc(h.line3)}</span></h1>
    <p>${esc(h.sub)}</p>
    <div class="acts"><a class="btn" href="#/#editors">${esc(h.btn1)}</a><a class="btn g" href="#/#contact">${esc(h.btn2)}</a><a class="btn gold" href="#/verification">درخواست تیک آبی</a></div>
    ${c.stats.length ? `<div class="stats">${c.stats.map(s => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("")}</div>` : ""}
  </div></section>` : ""}

  ${c.about.show ? `<section id="about"><div class="wrap">
    <div class="sh"><div><span class="n">۰۱</span><h2>${esc(c.about.title)}</h2></div></div>
    <div class="about"><div class="box"><p>${esc(c.about.text)}</p></div>
      <div class="pill">${c.about.pillars.map(p => `<div class="box"><h4>${esc(p.title)}</h4><p>${esc(p.text)}</p></div>`).join("")}</div></div>
  </div></section>` : ""}

  ${c.editors.show ? `<section id="editors"><div class="wrap">
    <div class="sh"><div><span class="n">۰۲</span><h2 id="directoryTitle">${esc(c.editors.title)}</h2></div><p>${esc(c.editors.sub)}</p></div>
    <div class="tools"><select class="srch" id="directoryType" aria-label="نوع فهرست" style="max-width:190px;flex:0 0 190px"><option value="editors">ادیتوران</option><option value="employers">کارفرمایان</option></select><div id="chips"><select class="srch profession-filter-select" id="directoryProfession" aria-label="فیلتر بر اساس حرفه" style="max-width:230px;min-width:190px"><option value="همه" ${FILTER.profession==="همه"?"selected":""}>همه حرفه‌ها</option>${professions.slice(1).map(label=>`<option value="${esc(label)}" ${label===FILTER.profession?"selected":""}>${esc(label)}</option>`).join("")}</select></div>
      <select class="srch directory-sort" id="directorySort" aria-label="مرتب‌سازی فهرست"></select>
      <input class="srch" id="q" type="search" placeholder="${esc(T("searchPlaceholder"))}" value="${esc(FILTER.q)}"></div>
    <div id="elist"></div>
  </div></section>` : ""}

  <section id="announcements"><div class="wrap">
    <div class="sh"><div><span class="n">۰۳</span><h2>تابلو اعلانات</h2></div><p>درخواست‌هایی که با حرفه‌های ثبت‌شده‌ی ادیتور مطابقت دارند</p></div>
    <div class="employer-announcements-frame">
      <div class="employer-announcements-toolbar"><strong>فرصت‌های متناسب با حرفه‌های تو</strong><small>اسکرول مستقل داخل تابلو</small></div>
      <div id="employerRequestsBoard" class="employer-board-grid employer-announcements-scroll" role="region" aria-label="درخواست‌های پروژه‌ای متناسب با حرفه‌های ادیتور"><div class="empty">در حال دریافت درخواست‌ها...</div></div>
    </div>
  </div></section>

  ${c.services.show ? `<section id="services"><div class="wrap">
    <div class="sh"><div><span class="n">۰۴</span><h2>${esc(c.services.title)}</h2></div><p>${esc(c.services.sub)}</p></div>
    ${c.services.items.map((s, i) => { const category = ["thumbnail","trading-profile","ad-poster","logo","typography","motion-graphics"][i]; return `<div class="srow"><span class="k">${fa(String(i + 1).padStart(2, "0"))}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p><a class="service-leaderboard-btn" href="#leaderboard-${category}" data-leaderboard="${category}"><i class="bi bi-trophy"></i> مشاهده‌ی ادیتوران برتر در این حرفه</a></div>`; }).join("")}
  </div></section>` : ""}

  ${c.process.show ? `<section id="process"><div class="wrap">
    <div class="sh"><div><span class="n">۰۵</span><h2>${esc(c.process.title)}</h2></div><p>${esc(c.process.sub)}</p></div>
    <div class="steps">${c.process.steps.map((s, i) => `<div class="step"><div class="n">${fa(i + 1)}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join("")}</div>
  </div></section>` : ""}

  <section id="contact" class="collaboration-section">
    <div class="wrap">
      <div class="sh">
        <div><span class="n">۰۶</span><h2>شروع همکاری با انجمن</h2></div>
        <p>چه کارفرما باشی و چه ادیتور، مسیر شروع همکاری از اینجاست.</p>
      </div>
      <div class="collaboration-grid">
        <article class="collaboration-card collaboration-employer">
          <span class="collaboration-icon" aria-hidden="true"><i class="bi bi-briefcase"></i></span>
          <div class="collaboration-copy">
            <span class="collaboration-kicker">برای کارفرمایان</span>
            <h3>پروژه‌ای برای انجام داری؟</h3>
            <p>درخواست حساب کارفرما ثبت کن. بعد از تأیید، می‌تونی پروژه‌ات رو با بودجه، مهلت و تخصص موردنیاز منتشر کنی و پیشنهاد ادیتورها رو مقایسه کنی.</p>
            <a class="btn collaboration-action" href="#/join/employer">شروع همکاری به‌عنوان کارفرما <i class="bi bi-arrow-left" aria-hidden="true"></i></a>
          </div>
        </article>
        <article class="collaboration-card collaboration-editor">
          <span class="collaboration-icon" aria-hidden="true"><i class="bi bi-palette"></i></span>
          <div class="collaboration-copy">
            <span class="collaboration-kicker">برای ادیتورها</span>
            <h3>می‌خوای به انجمن بپیوندی؟</h3>
            <p>حرفه‌ها و نمونه‌کارهایت رو ارسال کن تا درخواست عضویتت بررسی بشه. بعد از تأیید، پروفایل اختصاصی تو در انجمن فعال می‌شه.</p>
            <a class="btn g collaboration-action" href="#/join/editor">ارسال درخواست عضویت <i class="bi bi-arrow-left" aria-hidden="true"></i></a>
          </div>
        </article>
      </div>
      <p class="collaboration-footnote"><i class="bi bi-info-circle" aria-hidden="true"></i> فعال‌شدن حساب‌ها و پروفایل‌ها پس از بررسی و تأیید مدیر انجام می‌شود.</p>
    </div>
  </section>
`;
  if (c.editors.show) {
    updateDirectorySortOptions("editors");
    renderList();
    $("#directoryType")?.addEventListener("change",()=>{const employers=$("#directoryType").value==="employers";$("#directoryTitle").textContent=employers?"کارفرمایان انجمن":c.editors.title;$("#chips").classList.toggle("hide",employers);updateDirectorySortOptions(employers?"employers":"editors");renderDirectory();});
    loadEmployers();
  }
  loadEmployerRequests();
}
function renderDirectory(){if($("#directoryType")?.value==="employers")renderEmployers();else renderList();}

/* ==================================================
   پروفایل ادیتور (+ پنل ویرایش ادیتور با رمز خودش)
   ================================================== */
function editorForm(e, portfolioTools = ""){
  return `<div class="epanel" id="epanel"><details class="account-dropdown profile-dropdown">
    <summary>${esc(T("editorPanelTitle"))}</summary><div class="account-dropdown-content">
    <div class="grid2">
      ${ROLE === "editor" && MY_ID === e.id ? `<div class="field" style="grid-column:1/-1"><label>ایموجی پروفایل</label><div style="display:flex;gap:8px;align-items:center"><input id="p_avatar_emoji" maxlength="8" value="${esc(e.avatar_emoji||"")}" placeholder="مثلاً 🚀 🎮 💻" style="max-width:220px"><button class="btn sm" type="button" data-act="saveAvatarEmoji" data-id="${esc(e.id)}">ذخیره ایموجی</button></div><small class="community-note">با ذخیره ایموجی، ایموجی به‌جای عکس پروفایل نمایش داده می‌شود. برای برگشت به عکس، ایموجی را پاک و ذخیره کن.</small></div><div class="field" style="grid-column:1/-1"><label>تصویر پروفایل</label><input id="avatar_upload" type="file" accept="image/jpeg,image/png,image/webp"><small class="community-note">JPG، PNG یا WEBP · حداکثر ۵ مگابایت</small><div class="err" id="avatarerr"></div></div>` : ""}
      <div class="field"><label>${esc(T("fRole"))}</label><input id="p_role" value="${esc(e.role)}"></div>
      ${ROLE === "admin" ? `<div class="field full"><label>حرفه‌های ادیتور (حداکثر ۴ مورد)</label>${professionPicker(e.professions)}</div>` : ""}
      <div class="field"><label>${esc(T("fCity"))}</label><input id="p_city" value="${esc(e.city)}"></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fShort"))}</label><textarea id="p_short">${esc(e.short)}</textarea></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fBio"))}</label><textarea id="p_bio">${esc(e.bio)}</textarea></div>
      <div class="field"><label>${esc(T("fAvail"))}</label><input id="p_avail" value="${esc(e.availability)}"></div>
      <div class="field"><label>${esc(T("emailLabel"))}</label><input id="p_email" value="${esc(e.email)}"></div>
      <div class="field"><label>شماره تماس (اختیاری)</label><input id="p_phone" type="tel" value="${esc(e.phone)}"></div>
      <div class="field"><label>آیدی روبیکا (اختیاری)</label><input id="p_rubika" value="${esc(e.rubika)}" placeholder="@username"></div>
      <div class="field"><label>${esc(T("instaLabel"))}</label><input id="p_insta" value="${esc(e.insta)}"></div>
      <div class="field"><label>${esc(T("fProjects"))}</label><input id="p_projects" value="${esc(e.projects)}"></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fSkills"))}</label><input id="p_skills" value="${esc((e.skills || []).join(", "))}"></div>
      <div class="field" style="grid-column:1/-1">
        <textarea id="p_pf" hidden>${esc((e.portfolio || []).map(p => [p.title,p.link||"",p.type==="code"?"code":"",p.language||"",p.id||"",encodeURIComponent(p.description||"")].join(" | ")).join("\n"))}</textarea>
        ${portfolioTools}
      </div>
    </div>
    <div class="err" id="perr"></div>
    <div class="mact"><button class="btn" data-act="saveOwn" data-id="${esc(e.id)}">${esc(T("editorSaveBtn"))}</button><button class="btn g" data-act="editorLogout">${esc(T("editorLogoutBtn"))}</button></div>
    </div></details></div>`;
}

/* Convert profile photos locally before upload: bounded dimensions + WebP. */
async function convertProfileImageToWebP(file, maxDimension = 512, quality = 0.82){
  if(!(file instanceof Blob) || !String(file.type||"").startsWith("image/")) {
    throw new Error("فایل انتخاب‌شده تصویر معتبر نیست.");
  }
  let source = null, objectUrl = "";
  try {
    if(typeof createImageBitmap === "function") {
      source = await createImageBitmap(file);
    } else {
      objectUrl = URL.createObjectURL(file);
      source = await new Promise((resolve,reject)=>{
        const image = new Image();
        image.onload = ()=>resolve(image);
        image.onerror = ()=>reject(new Error("خواندن تصویر ناموفق بود."));
        image.src = objectUrl;
      });
    }
    const width = Number(source.width || source.naturalWidth);
    const height = Number(source.height || source.naturalHeight);
    if(!width || !height) throw new Error("ابعاد تصویر قابل تشخیص نیست.");
    const scale = Math.min(1, maxDimension / Math.max(width,height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1,Math.round(width*scale));
    canvas.height = Math.max(1,Math.round(height*scale));
    const context = canvas.getContext("2d",{alpha:true});
    if(!context) throw new Error("مرورگر امکان پردازش تصویر را ندارد.");
    context.drawImage(source,0,0,canvas.width,canvas.height);
    const blob = await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",quality));
    if(!blob || blob.type!=="image/webp") throw new Error("تبدیل تصویر به WebP در این مرورگر پشتیبانی نمی‌شود.");
    const baseName = String(file.name||"avatar").replace(/\.[^.]+$/,"") || "avatar";
    return new File([blob],baseName+".webp",{type:"image/webp",lastModified:Date.now()});
  } finally {
    if(source && typeof source.close==="function") source.close();
    if(objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

async function uploadEditorAvatar(input){
  const errBox=$("#avatarerr"),file=input.files?.[0];if(!file)return;
  try{
    if(ROLE!=="editor"||!MY_ID)throw new Error("فقط ادیتور می‌تواند تصویر پروفایل خودش را تغییر دهد.");
    if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("فقط JPG، PNG و WEBP مجاز است.");
    if(file.size>5*1024*1024)throw new Error("حجم تصویر باید کمتر از ۵ مگابایت باشد.");
    const webpFile=await convertProfileImageToWebP(file,512,0.82);
    const path=MY_ID+"/avatar/"+crypto.randomUUID()+".webp";
    const {error}=await signupClient.storage.from("portfolio-files").upload(path,webpFile,{contentType:"image/webp",cacheControl:"31536000",upsert:false});if(error)throw error;
    const {data}=sb.storage.from("portfolio-files").getPublicUrl(path);
    const {error:updateError}=await sb.from("editors").update({avatar_url:data.publicUrl,avatar_emoji:""}).eq("id",MY_ID);if(updateError)throw updateError;
    const editor=EDS.find(x=>x.id===MY_ID);if(editor){editor.avatar_url=data.publicUrl;editor.avatar_emoji="";}
    toast("تصویر پروفایل ذخیره شد.");renderEditor(MY_ID);
  }catch(error){if(errBox)errBox.textContent=error.message||"آپلود تصویر ناموفق بود.";}finally{input.value="";}
}

function renderEditor(id){
  VIEW = "editor";
  const i = EDS.findIndex(x => x.id === id);
  if (i < 0) {
    app().innerHTML = `<div class="wrap"><a class="back" href="#/#editors">${esc(T("backToEditors"))}</a><div class="card" style="margin-top:20px"><h3>${esc(T("notFoundTitle"))}</h3><p style="color:var(--mu)">${esc(T("notFoundText"))}</p></div></div>`;
    return;
  }
  const e = EDS[i];
  const prev = EDS[(i - 1 + EDS.length) % EDS.length], next = EDS[(i + 1) % EDS.length];
  const bars = (e.skills || []).map((s, k) => { const v = Math.max(62, 96 - k * 11);
    return `<div class="bar"><div class="h"><span>${esc(s)}</span><span>${fa(v)}٪</span></div><div class="t"><i data-w="${v}"></i></div></div>`; }).join("");
  const pfItems = (e.portfolio || []).map(p => {
    const link = String(p.link || "");
    const ext = link.split(/[?#]/)[0].split(".").pop().toLowerCase();
    const isCode = p.type === "code" || CODE_EXTENSIONS.includes(ext);
    let media = "";
    if (isCode) {
      const language = String(p.language || CODE_LANGUAGE_NAMES[ext] || ext.toUpperCase());
      media = `<div class="pf-code-card"><span class="pf-code-ext">${esc(ext || "CODE")}</span><small>فایل کدنویسی · ${esc(language)}</small><a class="btn sm" href="${esc(link)}" download target="_blank" rel="noopener">دانلود فایل کدنویسی ↓</a></div>`;
    } else if (!link) media = `<div class="pf-empty"><small>${esc(T("soonText"))}</small></div>`;
    else if (/\.(mp4|webm|mov|m4v)(?:[?#].*)?$/i.test(link)) media = `<video class="pf-short-video" data-video-url="${esc(link)}" data-video-title="${esc(p.title)}" controls preload="none" playsinline><source src="${esc(link)}"></video>`;
    else if (/\.(jpe?g|png|webp|gif)(?:[?#].*)?$/i.test(link)) media = `<a href="${esc(link)}" target="_blank" rel="noopener"><img src="${esc(link)}" alt="${esc(p.title)}" loading="lazy" decoding="async"></a>`;
    else media = `<a class="pf-open-link" href="${esc(link)}" target="_blank" rel="noopener"><small>${esc(T("viewLinkText"))}</small></a>`;
    return {title:p.title, media, link, id:String(p.id || p.link || ""), description:String(p.description || "")};
  });
  const pf = pfItems.length ? `<div class="pf-slider" data-pf-slider>
    <div class="pf-slides">${pfItems.map((p,k) => `<article class="pf-slide ${k===0?"active":""}" data-pf-slide="${k}"><b>${esc(p.title)}</b>${p.media}
      <div class="pf-description">${p.description ? esc(p.description) : '<span class="community-note">توضیحی برای این نمونه‌کار ثبت نشده است.</span>'}</div>
      ${ROLE==="editor" && MY_ID===e.id ? `<div class="pf-description-edit"><textarea maxlength="1000" data-portfolio-description placeholder="توضیح این نمونه‌کار را بنویس...">${esc(p.description)}</textarea><button class="btn sm g" type="button" data-act="savePortfolioDescription" data-id="${esc(e.id)}" data-portfolio-id="${esc(p.id)}">ذخیره توضیحات</button></div>` : ""}
      <details class="pf-feedback"><summary>نظرات نمونه‌کار</summary><div class="pf-feedback-content">
        <div class="portfolio-votes" data-portfolio-votes data-editor-id="${esc(e.id)}" data-portfolio-id="${esc(p.id)}"></div>
        <div class="project-comments" data-comments data-editor-id="${esc(e.id)}" data-portfolio-link="${esc(p.link)}"></div>
      </div></details></article>`).join("")}</div>
    ${pfItems.length > 1 ? `<div class="pf-controls">
      <button class="pf-arrow" type="button" data-pf-step="-1" aria-label="نمونه‌کار قبلی">‹</button>
      <span class="pf-count"><span data-pf-current>۱</span> از <span data-pf-total>${fa(pfItems.length)}</span></span>
      <div class="pf-dots">${pfItems.map((p,k) => `<button type="button" class="pf-dot ${k===0?"active":""}" data-pf-go="${k}" aria-label="رفتن به نمونه‌کار ${k+1}"></button>`).join("")}</div>
      <button class="pf-arrow" type="button" data-pf-step="1" aria-label="نمونه‌کار بعدی">›</button>
    </div>` : `<div class="pf-controls"><span class="pf-count">۱ از ۱</span></div>`}
  </div>` : `<div class="empty">هنوز نمونه‌کاری ثبت نشده است.</div>`;
  const membershipLevelLabel = e.membership_level === "professional" ? "حرفه‌ای" : "مبتدی";
  const rubikaName = String(e.rubika || "").trim().replace(/^@/, "");
  const membershipCard = `<section class="membership-id-area" aria-label="کارت و مهر عضویت انجمن">
    <details class="membership-id-accordion">
      <summary>مشاهده کارت عضویت</summary>
      <article class="membership-id-card">
      <div class="membership-id-head"><span class="membership-id-mark">✦</span><div><small>EDITOR COMMUNITY</small><b>عضو انجمن ادیتوران</b></div><span class="membership-id-chip">MEMBER</span></div>
      <div class="membership-id-details">
        <div><small>نام و نام خانوادگی</small><strong>${esc(e.name)}</strong></div>
        <div><small>آیدی روبیکا</small>${rubikaName ? `<a href="https://rubika.ir/${encodeURIComponent(rubikaName)}" target="_blank" rel="noopener" dir="ltr">@${esc(rubikaName)}</a>` : "<strong>ثبت نشده</strong>"}</div>
      </div>
      <div class="membership-id-level"><span>سطح عضویت</span><b>${membershipLevelLabel}</b></div>
      <div class="membership-id-foot"><span>OFFICIAL MEMBERSHIP</span><span>EC · ${esc(e.city || "IRAN")}</span></div>
      </article>
      <div class="membership-id-seal" aria-label="مهر تأیید عضویت"><small>انجمن ادیتوران</small><strong>کارت انجمن ${esc(e.name)}</strong><span>✦ تأیید عضویت ✦</span></div>
    </details>
  </section>`;
  const canEdit = ROLE === "admin" || (ROLE === "editor" && MY_ID === e.id);
  const portfolioTools = ROLE === "editor" && MY_ID === e.id ? `<div class="portfolio-upload-tools"><div class="portfolio-link-entry" style="display:grid;gap:9px;padding:12px;border:1px solid var(--ln);border-radius:10px;background:var(--s2)"><strong>افزودن نمونه‌کار با لینک</strong><input id="p_pf_link_title" type="text" maxlength="120" placeholder="عنوان نمونه‌کار (مثلاً طراحی لوگو)" style="width:100%"><input id="p_pf_link_url" type="url" inputmode="url" placeholder="https://example.com/your-work" style="width:100%;direction:ltr;text-align:left"><button class="btn sm" type="button" data-act="addPortfolioLink">＋ افزودن لینک به فهرست</button><small class="portfolio-upload-note">بعد از افزودن لینک، دکمه «ذخیره تغییرات» پایین پنل را بزن.</small></div>
    <div id="portfolioUsage" style="padding:10px 12px;border:1px solid var(--ln);border-radius:10px;background:var(--s2);font-size:13px;color:var(--mu)">در حال بررسی فضای مصرف‌شده...</div>
    <label class="portfolio-upload-btn" for="p_upload"><span aria-hidden="true">⇧</span> انتخاب و آپلود نمونه‌کار</label>
    <input id="p_upload" type="file" hidden multiple accept="image/*,video/mp4,video/webm,video/quicktime,text/*,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov,.m4v,.js,.mjs,.cjs,.ts,.tsx,.jsx,.py,.html,.htm,.css,.scss,.sass,.json,.md,.txt,.xml,.yml,.yaml,.toml,.ini,.sql,.mysql,.pgsql,.psql,.plsql,.ddl,.dml,.dbml,.prisma,.cql,.cypher,.hql,.jpql,.graphql,.gql,.java,.c,.h,.cpp,.hpp,.cs,.php,.aspx,.rb,.go,.rs,.swift,.kt,.dart,.sh,.bash,.bat,.ps1,.vue,.svelte,.astro,.ipynb,.r,.lua,.pl,.ex,.exs,.erl,.hrl,.clj,.cljs,.scala,.gradle,.dockerfile,.makefile,.gitignore,.env,.f,.for,.f90,.f95,.f03,.f08,.fs,.fsx,.fsi">
    <small class="portfolio-upload-note">تعداد نمونه‌کارها محدود نیست؛ مجموع حجم تمام فایل‌های نمونه‌کار هر حساب حداکثر ۲۰۰ مگابایت است. آپلود و ثبت نمونه‌کار خودکار انجام می‌شود.</small>
    <div class="err" id="uploaderr"></div>
    <button class="pf-delete-btn" type="button" data-pf-delete-open="${esc(e.id)}">حذف نمونه‌کار</button>
  </div>` : "";
  const loginBox = !canEdit ? `<div class="blk" id="elogin"><h3>${esc(T("editorLoginTitle"))}</h3>
      <form id="editorLoginForm" onsubmit="return false">
        <div class="field"><label>ایمیل ورود</label><input id="edemail" type="email" autocomplete="username" required></div>
        <div class="field"><label>${esc(T("editorPassLabel"))}</label><input id="edpass" type="password" autocomplete="current-password" required></div>
      </form>
      <button type="button" class="btn" data-act="editorLogin" data-id="${esc(e.id)}">${esc(T("editorLoginBtn"))}</button>
      <div class="err" id="eerr"></div></div>` : "";

  app().innerHTML = `
  <div class="wrap">
    <a class="back" href="#/#editors">${esc(T("backToEditors"))}</a>
    <div class="ph" style="--c:${esc(e.color)}">
      <div class="big">${e.avatar_url ? `<img src="${esc(e.avatar_url)}" alt="تصویر پروفایل ${esc(e.name)}" loading="lazy" decoding="async">` : esc(e.avatar_emoji || (e.gender==="female"?"👩":e.gender==="male"?"👨":"👤"))}</div>
      <div class="inf">
        <span class="eyebrow" style="font-size:13px">${esc(T("editorWord"))} ${fa(String(i + 1).padStart(2, "0"))} ${esc(T("ofWord"))} ${fa(EDS.length)}</span>
        <h1>${esc(e.name)} ${e.is_verified ? '<i class="bi bi-patch-check-fill verified-badge" role="img" aria-label="هویت تأیید شده" title="هویت تأیید شده"></i>' : ''}</h1>
        <div class="role">${esc(e.role)}</div>${e.username ? `<div class="muted" style="direction:ltr;text-align:right;margin-top:5px">@${esc(e.username)}</div>` : ""}
        <p class="short">${esc(e.short)}</p>
        <div class="chips" style="margin-top:14px">${(e.skills || []).map(s => `<span class="chip" style="cursor:default">${esc(s)}</span>`).join("")}</div>
        ${ROLE === "admin" ? `<div style="margin-top:16px"><a class="btn sm g" href="#/admin/edit/${esc(e.id)}">${esc(T("adminEditLink"))}</a></div>` : ""}
      </div>
    </div>
    ${membershipCard}

    <div class="blk"><h3>${esc(T("aboutTitle"))} ${esc(e.name)}</h3><p>${esc(e.bio)}</p></div>
    <div class="blk"><h3>${esc(T("skillsTitle"))}</h3>${bars || `<p>${esc(T("noSkills"))}</p>`}</div>
    <div class="blk"><h3>${esc(T("infoTitle"))}</h3>
      <div class="kv">
        <div><span>${esc(T("expLabel"))}</span><span>${fa(e.exp)} ${esc(T("yearsWord"))}</span></div>
        <div><span>${esc(T("projectsLabel"))}</span><span>${fa(e.projects)}+</span></div>
        <div><span>${esc(T("cityLabel"))}</span><span>${esc(e.city || "—")}</span></div>
        <div><span>${esc(T("availLabel"))}</span><span>${esc(e.availability || "—")}</span></div>
        ${e.email ? `<div><span>${esc(T("emailLabel"))}</span><span>${esc(e.email)}</span></div>` : ""}
        ${e.phone ? `<div><span>شماره تماس</span><span><a href="tel:${esc(e.phone.replace(/[^\d+]/g, ""))}">${esc(e.phone)}</a></span></div>` : ""}
        ${e.rubika ? `<div><span>روبیکا</span><span><a href="https://rubika.ir/${esc(e.rubika.replace(/^@/, ""))}" target="_blank" rel="noopener">${esc(e.rubika)}</a></span></div>` : ""}
        <div><span>${esc(T("instaLabel"))}</span><span>${esc(e.insta)}</span></div>
      </div>
      ${e.email ? `<a class="btn full" style="margin-top:18px" href="mailto:${esc(e.email)}">${esc(T("sendBtn"))}</a>` : e.rubika ? `<a class="btn full" style="margin-top:18px" href="https://rubika.ir/${esc(e.rubika.replace(/^@/, ""))}" target="_blank" rel="noopener">ارتباط با ادیتور در روبیکا</a>` : ""}
    </div>
    <div class="blk"><h3>${esc(T("portfolioTitle"))}</h3><div class="pf">${pf}</div></div>
    <div class="blk"><div data-comments data-editor-id="${esc(e.id)}" data-portfolio-link=""></div></div>
    ${e.testimonial ? `<div class="blk"><h3>${esc(T("testimonialTitle"))}</h3><p>«${esc(e.testimonial)}»</p></div>` : ""}
    ${ROLE === "editor" && MY_ID === e.id ? `<div class="notification-dropdown-wrap"><details class="account-dropdown notifications-dropdown" id="editorNotifications"><summary>اعلان‌های حساب</summary><div class="account-dropdown-content" id="editorNotificationsContent"><p style="color:var(--mu)">در حال دریافت اعلان‌ها...</p></div></details></div>` : ""}
    ${canEdit ? editorForm(e, portfolioTools) : loginBox}

    <div class="pn">
      <a href="#/editor/${esc(prev.id)}"><small>${esc(T("prevLabel"))}</small><b>${esc(prev.name)}</b></a>
      <a href="#/editor/${esc(next.id)}"><small>${esc(T("nextLabel"))}</small><b>${esc(next.name)}</b></a>
    </div>
  </div>`;
  requestAnimationFrame(() => $$("[data-w]").forEach(x => x.style.width = x.dataset.w + "%"));
  if(ROLE === "editor" && MY_ID === e.id){startEditorNotificationRealtime(e.id);loadEditorNotifications(e.id);}
  $$("[data-comments]").forEach(host => loadComments(host));
  $$("[data-portfolio-votes]").forEach(host => loadPortfolioVotes(host));
  refreshPortfolioUsage();
$$(".pf-short-video").forEach(video => {
    video.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(video.duration) && video.duration > 60) {
        const link = document.createElement("a");
        link.href = video.dataset.videoUrl;
        link.target = "_blank";
        link.rel = "noopener";
        link.innerHTML = `<b>${esc(video.dataset.videoTitle)}</b><small>ویدیو بیشتر از ۱ دقیقه است؛ برای مشاهده کلیک کن.</small>`;
        video.replaceWith(link);
      }
    }, {once:true});
    video.addEventListener("error", () => {
      const link = document.createElement("a");
      link.href = video.dataset.videoUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.innerHTML = `<b>${esc(video.dataset.videoTitle)}</b><small>پخش مستقیم ممکن نیست؛ مشاهده ویدیو</small>`;
      video.replaceWith(link);
    }, {once:true});
  });
  window.scrollTo({top: 0});
}

function renderCommunityAuth(){
  VIEW="community-auth";
  if(ROLE==="community_user"){
    app().innerHTML='<div class="wrap community-auth"><div class="card" id="communityAccountInfo">در حال دریافت اطلاعات حساب...</div></div>';
    sb.from("community_users").select("first_name,last_name,city").eq("id",MY_ID).maybeSingle().then(({data,error})=>{
      const host=$("#communityAccountInfo");if(!host)return;
      if(error||!data){host.textContent="دریافت اطلاعات حساب ناموفق بود.";return;}
      host.innerHTML='<h2>سلام '+esc(data.first_name)+' '+esc(data.last_name)+' 👋</h2><p>شهر: '+esc(data.city)+'</p><p class="community-note">با حساب گوگل وارد شدی و می‌تونی زیر پروفایل ادیتورها و نمونه‌کارها نظر بذاری.</p><button class="btn g" data-act="communityLogout">خروج از حساب</button>';
    });
    return;
  }
  if(ROLE==="editor"){app().innerHTML='<div class="wrap community-auth"><div class="card"><h2>حساب انجمن ادیتور</h2><p>با حساب ادیتوری خودت وارد شدی؛ نیازی به ورود گوگل نیست.</p><p class="community-note">می‌تونی زیر پروفایل ادیتورهای دیگر و زیر نمونه‌کارهایشان نظر ثبت کنی، پاسخ بدهی و نمونه‌کارهایشان را لایک یا دیسلایک کنی. روی نمونه‌کارهای خودت امکان رأی دادن نداری.</p><a class="btn" href="#/editor/'+encodeURIComponent(MY_ID)+'">رفتن به پروفایل من</a></div></div>';return;} if(ROLE==="admin"){app().innerHTML='<div class="wrap community-auth"><div class="card"><h2>حساب مدیریت</h2><p>حساب مدیر برای مدیریت انجمن است و امکان ثبت رأی یا نظر عمومی ندارد.</p></div></div>';return;}
  app().innerHTML='<div class="wrap community-auth"><a class="back" href="#/">بازگشت</a><div class="card"><span class="eyebrow">حساب کاربری انجمن</span><h2>ورود یا عضویت با گوگل</h2><p class="community-note">برای ثبت نظر و پاسخ، فقط با حساب گوگل وارد شو. نام و ایمیل حساب گوگل برای ساخت پروفایل استفاده می‌شود؛ شماره موبایل لازم نیست.</p><button class="btn full" data-act="communityGoogleLogin"><span style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#fff;color:#4285f4;font:700 20px Arial">G</span> ورود با گوگل</button><div class="err" id="cu_error"></div><p class="community-note" style="margin-top:14px">با ورود، حساب کاربری انجمن به‌صورت خودکار ساخته می‌شود.</p></div></div>';
}
async function signInCommunityWithGoogle(){
  setActiveAuthRole("community");
  const redirectTo=window.location.origin+window.location.pathname;
  const {error}=await authClients.community.auth.signInWithOAuth({provider:"google",options:{redirectTo}});
  if(error)throw error;
}
async function loadPortfolioVotes(host){
  if(!host || !host.isConnected) return;
  const editorId=host.dataset.editorId, portfolioId=host.dataset.portfolioId;
  host.innerHTML='<span class="community-note">در حال دریافت رأی‌ها...</span>';
  try{
    const {data,error}=await sb.rpc("get_portfolio_vote_counts",{p_editor_id:editorId,p_portfolio_id:portfolioId});
    if(error)throw error;
    const row=Array.isArray(data)?data[0]:(data||{});
    const likes=Number(row.likes||0), dislikes=Number(row.dislikes||0), myVote=Number(row.my_vote||0);
    const own=ROLE==="editor"&&MY_ID===editorId;
    host.innerHTML=(own?'<p class="community-note">این نمونه‌کار متعلق به خودته؛ برای آثار ادیتورهای دیگر می‌تونی رأی ثبت کنی.</p>':'')+'<div class="vote-actions"><button type="button" class="vote-btn '+(myVote===1?'active like':'')+'" data-portfolio-vote="1" aria-label="پسندیدن" '+(own?'disabled':'')+'>👍 <span>'+fa(likes)+'</span></button><button type="button" class="vote-btn '+(myVote===-1?'active dislike':'')+'" data-portfolio-vote="-1" aria-label="نپسندیدن" '+(own?'disabled':'')+'>👎 <span>'+fa(dislikes)+'</span></button></div>';
  }catch(error){host.innerHTML='<span class="community-note">دریافت رأی‌ها ممکن نشد: '+esc(error.message)+'</span>';}
}
async function handlePortfolioVote(button){
  if(!ROLE){location.hash="#/account";return;}
  const host=button.closest("[data-portfolio-votes]"),editorId=host?.dataset.editorId,portfolioId=host?.dataset.portfolioId;
  if(ROLE==="admin")throw new Error("حساب مدیر برای رأی دادن استفاده نمی‌شود.");
  if(ROLE==="editor"&&MY_ID===editorId)throw new Error("نمی‌توانی به نمونه‌کار خودت رأی بدهی.");
  const vote=button.classList.contains("active")?0:Number(button.dataset.portfolioVote);
  button.disabled=true;
  try{const {error}=await sb.rpc("cast_portfolio_vote",{p_editor_id:editorId,p_portfolio_id:portfolioId,p_vote:vote});if(error)throw error;await loadPortfolioVotes(host);}
  finally{button.disabled=false;}
}
async function savePortfolioDescription(button){
  if(ROLE!=="editor"||MY_ID!==button.dataset.id)throw new Error("فقط صاحب پروفایل می‌تواند توضیحات نمونه‌کار را ویرایش کند.");
  const slide=button.closest("[data-pf-slide]"),description=slide?.querySelector("[data-portfolio-description]")?.value.trim()||"";
  if(description.length>1000)throw new Error("توضیحات حداکثر ۱۰۰۰ کاراکتر باشد.");
  const editor=EDS.find(e=>e.id===MY_ID);if(!editor)throw new Error("پروفایل ادیتور پیدا نشد.");
  const portfolio=(editor.portfolio||[]).map(p=>String(p.id||p.link||"")===button.dataset.portfolioId?{...p,description}:p);
  const {error}=await sb.from("editors").update({portfolio}).eq("id",MY_ID);if(error)throw error;
  editor.portfolio=portfolio;toast("توضیحات نمونه‌کار ذخیره شد.");renderEditor(MY_ID);
}
async function loadComments(host){
  if(!host||!host.isConnected)return;
  const editorId=host.dataset.editorId,portfolioLink=host.dataset.portfolioLink||null;
  host.innerHTML='<div class="comment-box"><p class="community-note">در حال دریافت نظرات...</p></div>';
  try{
    let query=sb.from("comments").select("id,author_id,editor_id,portfolio_link,parent_id,body,created_at").eq("editor_id",editorId).order("created_at",{ascending:true});
    query=portfolioLink?query.eq("portfolio_link",portfolioLink):query.is("portfolio_link",null);
    const {data,error}=await query;if(error)throw error;const comments=data||[],ids=[...new Set(comments.map(c=>c.author_id))];
    let users=[];if(ids.length){const {data:u,error:ue}=await sb.from("community_users").select("id,first_name,last_name,city").in("id",ids);if(ue)throw ue;users=u||[];}
    const userMap=new Map(users.map(u=>[u.id,u])),children=new Map();
    comments.forEach(c=>{if(c.parent_id){if(!children.has(c.parent_id))children.set(c.parent_id,[]);children.get(c.parent_id).push(c);}});
    const nameOf=c=>{const ed=EDS.find(e=>e.id===c.author_id);if(ed)return ed.name;const u=userMap.get(c.author_id);return u?(u.first_name+" "+u.last_name).trim():"کاربر انجمن";};
    const renderOne=c=>'<article class="comment-item" data-comment-item="'+c.id+'" data-editor-id="'+esc(editorId)+'" data-portfolio-link="'+esc(portfolioLink||"")+'"><div class="comment-meta"><b>'+esc(nameOf(c))+'</b><span>'+new Date(c.created_at).toLocaleDateString("fa-IR")+'</span></div><div class="comment-body">'+esc(c.body)+'</div><div class="comment-actions"><button data-comment-reply="'+c.id+'">پاسخ</button>'+(MY_ID&&ROLE!=="admin"&&MY_ID!==c.author_id?'<button data-comment-report="'+c.id+'">گزارش</button>':"")+'</div><div class="comment-replies">'+(children.get(c.id)||[]).map(renderOne).join("")+'</div></article>';
    const top=comments.filter(c=>!c.parent_id),canTop=ROLE==="community_user"||(ROLE==="editor"&&MY_ID!==editorId);
    let composer="";
    if(canTop)composer='<div class="comment-compose"><textarea maxlength="2000" placeholder="نظرت رو محترمانه بنویس..." data-comment-input></textarea><button class="btn sm" data-comment-send data-editor-id="'+esc(editorId)+'" data-portfolio-link="'+esc(portfolioLink||"")+'">ثبت نظر</button></div>';
    else if(!ROLE)composer='<p class="community-note">برای ثبت نظر، <a href="#/account">وارد حساب کاربری شو یا ثبت‌نام کن.</a></p>';
    else if(ROLE==="editor"&&MY_ID===editorId)composer='<p class="community-note">نمی‌تونی درباره پروفایل یا نمونه‌کار خودت نظر ثبت کنی؛ اما می‌تونی به نظرهای دیگران پاسخ بدی.</p>';
    else composer='<p class="community-note">برای ثبت نظر با حساب کاربری عمومی وارد شو.</p>';
    host.innerHTML='<div class="comment-box"><h3>'+(portfolioLink?"نظرات این نمونه‌کار":"نظرات درباره ادیتور")+'</h3><span class="community-note">'+fa(comments.length)+' نظر و پاسخ</span>'+composer+'<div class="comment-list">'+(top.map(renderOne).join("")||'<p class="community-note">هنوز نظری ثبت نشده؛ اولین نفر باش!</p>')+'</div></div>';
  }catch(error){host.innerHTML='<div class="comment-box"><p class="err">دریافت نظرات ناموفق بود: '+esc(error.message)+'</p></div>';}
}
async function submitComment(button){
  if(!ROLE){location.hash="#/account";return;}
  const editorId=button.dataset.editorId,portfolioLink=button.dataset.portfolioLink||null,parentId=button.dataset.parentId||null;
  const area=button.closest(".comment-compose,.comment-reply-form")?.querySelector("textarea"),body=area?.value.trim();
  if(!body)throw new Error("متن نظر را بنویس.");if(body.length>2000)throw new Error("نظر حداکثر ۲۰۰۰ کاراکتر باشد.");
  const {error}=await sb.from("comments").insert({author_id:MY_ID,editor_id:editorId,portfolio_link:portfolioLink,parent_id:parentId,body});if(error)throw error;
  $$("[data-comments]").filter(h=>h.dataset.editorId===editorId&&(h.dataset.portfolioLink||"")===(portfolioLink||"")).forEach(loadComments);
  toast(parentId?"پاسخت ثبت شد.":"نظرت منتشر شد.");
}
/* ==================================================
   ورود مدیر و پنل مدیریت
   ================================================== */
function renderLogin(){
  VIEW = "login";
  app().innerHTML = `<div class="wrap"><div class="login">
    <span class="eyebrow" style="font-size:13px">${esc(T("loginBadge"))}</span>
    <h2>${esc(T("loginTitle"))}</h2>
    <div class="card">
      <div class="field"><label for="adminemail">ایمیل مدیر</label><input id="adminemail" type="email" autocomplete="username" required></div>
      <div class="field"><label for="pw">${esc(T("passLabel"))}</label><input id="pw" type="password" autocomplete="current-password" required></div>
      <button class="btn full" data-act="login">${esc(T("loginBtn"))}</button>
      <div class="err" id="lerr"></div>
    </div>
  </div></div>`;
  setTimeout(() => { const p = $("#pw"); if (p) p.focus(); }, 50);
}
function renderAdmin(initialTab="editors"){
  VIEW = "admin";
  DRAFT = clone(CFG); DIRTY = false;
  app().innerHTML = `
  <div class="wrap adm">
    <div class="tabs">
      <button class="chip on" data-tab="editors">${esc(T("tabEditors"))} (${fa(EDS.length)})</button>
      <button class="chip" data-tab="content">${esc(T("tabContent"))}</button>
      <button class="chip" data-tab="look">${esc(T("tabLook"))}</button>
      <button class="chip" data-tab="members">درخواست ادیتورها <span id="membershipCount"></span></button>
      <button class="chip" data-tab="employer-requests">درخواست کارفرما <span id="employerRequestCount"></span></button>
      <button class="chip" data-tab="academy-instructors">درخواست مدرسی <span id="academyInstructorCount"></span></button>
      <button class="chip" data-tab="employers">کارفرماهای تأییدشده</button>
      <button class="chip" data-tab="verification">تیک آبی <span id="verificationCount"></span></button>
      <button class="chip" data-tab="reports">گزارش نظرات</button>
      <button class="chip" data-tab="leaderboard"><i class="bi bi-trophy"></i> مدیریت ادیتوران برتر</button>
      <span style="margin-right:auto"></span>
      <a class="chip" href="#/">${esc(T("viewSiteBtn"))}</a>
      <button class="chip" data-act="logout">${esc(T("logoutBtn"))}</button>
    </div>
    <div id="panel"></div>
    <div class="savebar" id="savebar">
      <span class="st" id="dstate"></span>
      <div class="mact" style="margin:0">
        <button class="btn sm g" data-act="reset">${esc(T("resetBtn"))}</button>
        <button class="btn sm gold" data-act="savecfg">${esc(T("saveAllBtn"))}</button>
      </div>
    </div>
  </div>`;
  setTab(initialTab);
}
function setTab(name){
  $$(".tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === name));
  const panel = $("#panel"), bar = $("#savebar");
  if (name === "editors") {
    if (bar) bar.classList.add("hide");
    panel.innerHTML = `<div class="card">
      <div class="tools" style="margin-bottom:12px"><h3 style="margin:0">${esc(T("editorsManageTitle"))}</h3>
        <button class="btn sm" data-act="addEd">${esc(T("addEditorBtn"))}</button></div>
      <p style="color:var(--mu);font-size:14px;margin:0 0 12px">${esc(T("editorsHelp"))}</p>
      <div id="alist">${EDS.map((e, i) => `<div class="arow" style="--c:${esc(e.color)}">
        <span class="ix">${fa(i + 1)}</span><span class="av">${esc(ini(e.name))}</span>
        <input class="n" data-f="name" value="${esc(e.name)}">
        <input class="r" data-f="role" value="${esc(e.role)}">
        <details class="profession-picker admin-profession-picker"><summary><span>حرفه‌ها</span><small data-profession-count>${fa((e.professions||[]).length)} از ۴</small></summary><div class="profession-picker-options">${PROFESSIONS.map(item=>`<label><input type="checkbox" data-profession-choice value="${item.id}" ${(e.professions||[]).includes(item.id)?"checked":""}><span>${esc(item.label)}</span></label>`).join("")}</div></details>
        <button class="btn sm" data-act="saveRow" data-id="${esc(e.id)}">${esc(T("saveRowBtn"))}</button>
        <button class="btn sm g" data-act="full" data-id="${esc(e.id)}">${esc(T("fullEditBtn"))}</button>
        <a class="btn sm g" href="#/editor/${esc(e.id)}">${esc(T("showBtn"))}</a>
        <button class="btn sm dg" data-act="del" data-id="${esc(e.id)}">${esc(T("deleteBtn"))}</button>
      </div>`).join("") || `<div class="empty">${esc(T("noEditorsYet"))}</div>`}</div>
    </div>`;
  } else if (name === "leaderboard") {
    if (bar) bar.classList.remove("hide");
    DRAFT.leaderboards = DRAFT.leaderboards && typeof DRAFT.leaderboards === "object" ? DRAFT.leaderboards : {};
    renderLeaderboardAdmin(ACTIVE_LEADERBOARD_CATEGORY);
  } else if (name === "members") {
    if (bar) bar.classList.add("hide");
    loadMembershipApplications();
  } else if (name === "employer-requests") {
    if (bar) bar.classList.add("hide");
    loadEmployerApplications();
  } else if (name === "academy-instructors") {
    if (bar) bar.classList.add("hide");
    loadAcademyInstructorApplications();
  } else if (name === "employers") {
    if (bar) bar.classList.add("hide");
    loadEmployerAdmin();
  } else if (name === "verification") {
    if (bar) bar.classList.add("hide");
    loadVerificationRequests();
  } else if (name === "reports") {
    if (bar) bar.classList.add("hide");
    loadCommentReports();
  } else if (name === "content") {
    if (bar) bar.classList.remove("hide");
    panel.innerHTML = ""; build(DRAFT, panel, "", ["colors", "fonts", "effects"]);
  } else {
    if (bar) bar.classList.remove("hide");
    DRAFT.customFonts = Array.isArray(DRAFT.customFonts) ? DRAFT.customFonts : [];
    panel.innerHTML = ""; build({fonts: DRAFT.fonts}, panel, ""); build({colors: DRAFT.colors}, panel, ""); build({effects: DRAFT.effects}, panel, "");
    const fontBox = el("fieldset", "grp");
    fontBox.innerHTML = `<legend>فونت‌های دلخواه</legend>
      <p style="color:var(--mu);font-size:13px;margin:0 0 12px">فایل فونت را آپلود کن تا به فهرست فونت تیتر و متن اضافه شود. فرمت‌های WOFF2، WOFF، TTF و OTF؛ حداکثر ۸ مگابایت.</p>
      <div class="field"><label for="custom_font_upload">انتخاب فایل فونت</label><input id="custom_font_upload" type="file" accept=".woff2,.woff,.ttf,.otf,font/woff2,font/woff,font/ttf,font/otf"></div>
      <div id="fontUploadStatus" class="muted" style="font-size:13px;margin-top:8px"></div>
      <div class="arr" style="margin-top:12px"><div class="arr-h"><strong>فونت‌های آپلودشده</strong><span>${fa(DRAFT.customFonts.length)} فونت</span></div>
      ${DRAFT.customFonts.length ? DRAFT.customFonts.map(x => `<div class="item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><span>${esc(x.name)}</span><span class="muted" style="font-size:12px">${esc(x.format || "")}</span></div>`).join("") : `<p class="muted" style="font-size:13px">هنوز فونتی آپلود نشده است.</p>`}</div>`;
    panel.appendChild(fontBox);
    $("#custom_font_upload").addEventListener("change", ev => uploadSiteFont(ev.target));
  }
  markState();
}
async function uploadSiteFont(input){
  const file = input.files?.[0], status = $("#fontUploadStatus");
  if (!file) return;
  if (ROLE !== "admin" || !MY_ID) { if(status)status.textContent="فقط مدیر سایت می‌تواند فونت آپلود کند."; input.value=""; return; }
  try {
    const ext = file.name.split(".").pop().toLowerCase();
    const mime = {woff2:"font/woff2",woff:"font/woff",ttf:"font/ttf",otf:"font/otf"};
    if (!mime[ext]) throw new Error("فرمت مجاز نیست؛ فقط WOFF2، WOFF، TTF یا OTF.");
    if (file.size > 8 * 1024 * 1024) throw new Error("حجم فونت نباید بیشتر از ۸ مگابایت باشد.");
    const head = new Uint8Array(await file.slice(0,4).arrayBuffer());
    const signature = String.fromCharCode(...head);
    const valid = ext==="woff2" ? signature==="wOF2" : ext==="woff" ? signature==="wOFF" : ext==="otf" ? signature==="OTTO" : (head[0]===0 && head[1]===1 && head[2]===0 && head[3]===0) || signature==="true";
    if (!valid) throw new Error("محتوای فایل با پسوند فونت مطابقت ندارد.");
    if(status)status.textContent="در حال آپلود فونت...";
    const base = file.name.replace(/\.[^.]+$/,"").normalize("NFKD").replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,32) || "Font";
    const family = "EC_" + base + "_" + crypto.randomUUID().slice(0,8).replace(/-/g,"");
    const path = MY_ID + "/" + crypto.randomUUID() + "." + ext;
    const {error} = await sb.storage.from("site-fonts").upload(path,file,{contentType:mime[ext],upsert:false,cacheControl:"31536000"});
    if(error)throw error;
    const {data} = sb.storage.from("site-fonts").getPublicUrl(path);
    DRAFT.customFonts = Array.isArray(DRAFT.customFonts) ? DRAFT.customFonts : [];
    DRAFT.customFonts.push({name:file.name,family,url:data.publicUrl,path,format:ext});
    markDirty();
    setTab("look");
    toast("فونت آپلود شد؛ حالا از فهرست فونت تیتر یا متن انتخابش کن و تغییرات را ذخیره کن.");
  } catch(error) {
    if(status)status.textContent=error.message || "آپلود فونت ناموفق بود.";
    else toast(error.message || "آپلود فونت ناموفق بود.");
  } finally { input.value=""; }
}
function markDirty(){ DIRTY = true; markState(); }
function markState(){
  const s = $("#dstate"); if (!s) return;
  s.textContent = DIRTY ? T("dirtyText") : T("savedText");
  s.classList.toggle("dirty", DIRTY);
}
function blank(sample){
  const o = {};
  Object.keys(sample || {}).forEach(k => {
    const v = sample[k];
    o[k] = typeof v === "boolean" ? false : typeof v === "number" ? 0 : Array.isArray(v) ? [] : "";
  });
  return o;
}
/* سازنده‌ی فرم از روی تنظیمات: هر چیزی در تنظیمات باشد اینجا قابل تغییر است */
function build(obj, host, group, skip){
  Object.keys(obj).forEach(k => {
    if (!group && skip && skip.includes(k)) return;
    const v = obj[k], gk = group ? group + "." + k : k;
    if (Array.isArray(v)) {
      const wrap = el("div", "arr");
      wrap.innerHTML = `<div class="arr-h"><strong>${esc(L(k))}</strong><span>${fa(v.length)} ${esc(T("itemWord"))}</span></div>`;
      v.forEach((item, i) => {
        const box = el("div", "item"); build(item, box, "");
        const rm = el("button", "btn sm dg"); rm.textContent = T("removeItemBtn");
        rm.onclick = () => { v.splice(i, 1); markDirty(); setTab(activeTab()); };
        box.appendChild(rm); wrap.appendChild(box);
      });
      const add = el("button", "btn sm g"); add.textContent = T("addItemBtn");
      add.onclick = () => { v.push(blank(v[0] || {title: "", text: ""})); markDirty(); setTab(activeTab()); };
      wrap.appendChild(add); host.appendChild(wrap);
    } else if (v && typeof v === "object") {
      const g = el("fieldset", "grp"); const lg = el("legend"); lg.textContent = L(k); g.appendChild(lg);
      build(v, g, gk); host.appendChild(g);
    } else if (typeof v === "boolean") {
      const lab = el("label", "check"); const cb = el("input"); cb.type = "checkbox"; cb.checked = v;
      cb.onchange = () => { obj[k] = cb.checked; markDirty(); };
      lab.appendChild(cb); lab.append(" " + L(k)); host.appendChild(lab);
    } else {
      const w = el("div", "field"); const lb = el("label"); lb.textContent = L(k); w.appendChild(lb);
      let inp;
      if (gk.startsWith("colors.")) {
        inp = el("input"); inp.type = "color"; inp.value = v;
        inp.oninput = () => { obj[k] = inp.value; markDirty(); };
      } else if (gk === "fonts.display" || gk === "fonts.body") {
        inp = el("select");
        FONTS.forEach(f => { const o = el("option"); o.value = f; o.textContent = f; o.selected = f === v; inp.appendChild(o); });
        (DRAFT.customFonts || []).forEach(f => { const o = el("option"); o.value = "custom:" + f.family; o.textContent = "آپلودشده: " + f.name; o.selected = o.value === v; inp.appendChild(o); });
        inp.onchange = () => { obj[k] = inp.value; markDirty(); };
      } else if (LONG.includes(k) || String(v).length > 70) {
        inp = el("textarea"); inp.value = v;
        inp.oninput = () => { obj[k] = inp.value; markDirty(); };
      } else {
        inp = el("input"); inp.value = v;
        if (typeof v === "number") { inp.type = "number"; inp.oninput = () => { obj[k] = Number(inp.value) || 0; markDirty(); }; }
        else inp.oninput = () => { obj[k] = inp.value; markDirty(); };
      }
      w.appendChild(inp); host.appendChild(w);
    }
  });
}

/* فرم ادیتور (افزودن و ویرایش کامل، با رمز پنل ادیتور) */
function openEditor(id){
  const e = id ? EDS.find(x => x.id === id) : null;
  if (id && !e) { toast(T("notFoundTitle")); return; }
  FCOLOR = e && COLORS.includes(e.color) ? e.color : COLORS[EDS.length % COLORS.length];
  const v = x => esc(x ?? "");
  $("#layer").innerHTML = `<div class="modal" id="mdl"><div class="mbox">
    <h3>${esc(e ? T("modalEditTitle") : T("modalNewTitle"))}</h3>
    <div class="grid2">
      <div class="field"><label>${esc(T("fName"))}</label><input id="f_name" value="${v(e && e.name)}"></div>
      <div class="field"><label>${esc(T("fRole"))}</label><input id="f_role" value="${v(e && e.role)}"></div>
      ${!e ? `<div class="field"><label>ایمیل ورود ادیتور</label><input id="f_login_email" type="email" autocomplete="off" required></div>` : ""}
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fShort"))}</label><textarea id="f_short">${v(e && e.short)}</textarea></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fBio"))}</label><textarea id="f_bio">${v(e && e.bio)}</textarea></div>
      <div class="field"><label>${esc(T("fExp"))}</label><input type="number" id="f_exp" value="${v(e && e.exp)}"></div>
      <div class="field"><label>${esc(T("fProjects"))}</label><input type="number" id="f_projects" value="${v(e && e.projects)}"></div>
      <div class="field"><label>${esc(T("emailLabel"))}</label><input id="f_email" value="${v(e && e.email)}"></div>
      <div class="field"><label>${esc(T("instaLabel"))}</label><input id="f_insta" value="${v(e && e.insta)}"></div>
      <div class="field"><label>${esc(T("fCity"))}</label><input id="f_city" value="${v(e && e.city)}"></div>
      <div class="field"><label>${esc(T("fAvail"))}</label><input id="f_avail" value="${v(e && e.availability)}"></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fSkills"))}</label><input id="f_skills" value="${v(e ? (e.skills || []).join(", ") : "")}"></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fTesti"))}</label><textarea id="f_testi">${v(e && e.testimonial)}</textarea></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fPortfolio"))}</label><textarea id="f_pf">${v(e ? (e.portfolio || []).map(p => [p.title,p.link||"",p.type==="code"?"code":"",p.language||"",p.id||"",encodeURIComponent(p.description||"")].join(" | ")).join("\n") : "")}</textarea></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fPass"))}</label><input id="f_pass" type="password" autocomplete="new-password" placeholder="${e ? "تغییر رمز از این فرم فعلاً پشتیبانی نمی‌شود" : "حداقل ۱۲ کاراکتر"}" ${e ? "disabled" : "required"}></div>
      <div class="field" style="grid-column:1/-1"><label>${esc(T("fColor"))}</label><div class="sw" id="sw">${COLORS.map(c => `<button type="button" data-sw="${c}" style="background:${c}" class="${c === FCOLOR ? "on" : ""}" aria-label="${c}"></button>`).join("")}</div></div>
    </div>
    <div class="err" id="ferr"></div>
    <div class="mact"><button class="btn" data-act="saveEd" data-id="${v(id || "")}">${esc(T("saveBtnModal"))}</button><button class="btn g" data-act="closeModal">${esc(T("cancelBtn"))}</button></div>
  </div></div>`;
}
function closeModal(){ $("#layer").innerHTML = ""; }
function openPortfolioDelete(editorId){
  if (ROLE !== "editor" || MY_ID !== editorId) return;
  const editor = EDS.find(x => x.id === editorId);
  const items = editor && Array.isArray(editor.portfolio) ? editor.portfolio : [];
  if (!items.length) { toast("نمونه‌کاری برای حذف وجود ندارد."); return; }
  const rows = items.map((p,i) => {
    const link = String(p.link || "");
    const video = /\.(mp4|webm|mov|m4v)(?:[?#].*)?$/i.test(link);
    const image = /\.(jpe?g|png|webp|gif)(?:[?#].*)?$/i.test(link);
    let preview = '<span class="pf-delete-preview" style="display:grid;place-items:center">↗</span>';
    if (video) preview = '<video class="pf-delete-preview" src="' + esc(link) + '" muted preload="metadata"></video>';
    else if (image) preview = '<img class="pf-delete-preview" src="' + esc(link) + '" alt="">';
    return '<label class="pf-delete-item">' + preview + '<input type="radio" name="pf-delete-choice" value="' + i + '"' + (i===0?' checked':'') + '><span class="pf-delete-name">' + esc(p.title || "نمونه‌کار بدون عنوان") + '</span></label>';
  }).join("");
  $("#layer").innerHTML = '<div class="pf-delete-modal" id="pfDeleteLayer"><div class="pf-delete-dialog" role="dialog" aria-modal="true"><h3>کدام نمونه‌کار حذف شود؟</h3><p style="color:var(--mu);font-size:13px">یک مورد را انتخاب کن. پیش‌نمایش هر نمونه‌کار کنار عنوانش نمایش داده می‌شود.</p><div class="pf-delete-list">' + rows + '</div><div class="pf-delete-actions"><button class="btn" type="button" data-act="deletePortfolioConfirm" data-id="' + esc(editorId) + '">حذف انتخاب‌شده</button><button class="btn g" type="button" data-act="closePortfolioDelete">انصراف</button></div><div class="err" id="pfDeleteError"></div></div></div>';
}

const PORTFOLIO_LIMITS = { total: 200 * 1024 * 1024 };
const CODE_EXTENSIONS = ["js","mjs","cjs","ts","tsx","jsx","py","html","htm","css","scss","sass","json","md","txt","xml","yml","yaml","toml","ini","sql","mysql","pgsql","psql","plsql","ddl","dml","dbml","prisma","cql","cypher","hql","jpql","graphql","gql","java","c","h","cpp","hpp","cs","php","aspx","rb","go","rs","swift","kt","dart","sh","bash","bat","ps1","vue","svelte","astro","ipynb","r","lua","pl","ex","exs","erl","hrl","clj","cljs","scala","gradle","dockerfile","makefile","gitignore","env","f","for","f90","f95","f03","f08","fs","fsx","fsi"];
const CODE_LANGUAGE_NAMES = {js:"JavaScript",mjs:"JavaScript",cjs:"JavaScript",ts:"TypeScript",tsx:"TSX",jsx:"JSX",py:"Python",html:"HTML",htm:"HTML",css:"CSS",scss:"SCSS",sass:"Sass",json:"JSON",md:"Markdown",txt:"Text",xml:"XML",yml:"YAML",yaml:"YAML",sql:"SQL",mysql:"MySQL",pgsql:"PostgreSQL",psql:"PostgreSQL",plsql:"PL/SQL",ddl:"DDL",dml:"DML",dbml:"DBML",prisma:"Prisma Schema",cql:"CQL",cypher:"Cypher",hql:"HQL",jpql:"JPQL",graphql:"GraphQL",gql:"GraphQL",java:"Java",c:"C",cpp:"C++",cs:"C#",php:"PHP",aspx:"ASP.NET Web Forms",rb:"Ruby",go:"Go",rs:"Rust",swift:"Swift",kt:"Kotlin",dart:"Dart",sh:"Shell",ps1:"PowerShell",vue:"Vue",svelte:"Svelte",astro:"Astro",ipynb:"Jupyter Notebook",r:"R",lua:"Lua",scala:"Scala",dockerfile:"Dockerfile",makefile:"Makefile",gitignore:"Git Ignore",env:"ENV",f:"Fortran",for:"Fortran",f90:"Fortran",f95:"Fortran",f03:"Fortran",f08:"Fortran",fs:"F#",fsx:"F#",fsi:"F#"};
async function getPortfolioUsage(){
  const pageSize = 1000;
  let offset = 0, bytes = 0;
  while (true) {
    const {data,error} = await sb.storage.from("portfolio-files").list(MY_ID,{limit:pageSize,offset});
    if(error) throw error;
    const files = (data || []).filter(x => x.name && x.id);
    bytes += files.reduce((sum,x) => sum + Number(x.metadata?.size || 0),0);
    if (!data || data.length < pageSize) break;
    offset += pageSize;
  }
  return {bytes};
}
function formatFileSize(bytes){
  return (bytes / (1024*1024)).toLocaleString("fa-IR",{maximumFractionDigits:1}) + " مگابایت";
}
async function refreshPortfolioUsage(){
  const box = $("#portfolioUsage");
  if(!box || ROLE !== "editor" || !MY_ID) return;
  try{
    const usage = await getPortfolioUsage();
    box.textContent = `فضای مصرف‌شده نمونه‌کارها: ${formatFileSize(usage.bytes)} از ۲۰۰ مگابایت`;
  }catch(error){
    box.textContent = "نمایش سهمیه ممکن نیست؛ محدودیت‌های آپلود همچنان در سرور بررسی می‌شوند.";
  }
}
async function uploadEditorPortfolio(input){
  const errBox = $("#uploaderr");
  const files = [...(input.files || [])];
  if (!files.length) return;
  if (ROLE !== "editor" || !MY_ID) {
    if (errBox) errBox.textContent = "آپلود فقط از پروفایل و حساب خود ادیتور امکان‌پذیر است.";
    input.value = "";
    return;
  }
  const imageTypes = {jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif"};
  const videoTypes = {mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime",m4v:"video/mp4"};
  const uploadedPaths = [];
  let field = null;
  let originalPortfolioText = "";
  try {
    let usage = await getPortfolioUsage();
    field = $("#p_pf");
    if (!field) throw new Error("فرم مدیریت نمونه‌کار پیدا نشد.");
    originalPortfolioText = field.value;
    const newLines = [];
    for (const file of files) {
      const ext = file.name.split(".").pop().toLowerCase();
      const mappedImageType = imageTypes[ext] || "";
      const mappedVideoType = videoTypes[ext] || "";
      const isImage = Boolean(mappedImageType) && (!file.type || file.type === mappedImageType);
      const isVideo = Boolean(mappedVideoType) && (!file.type || file.type === mappedVideoType || (ext === "m4v" && file.type === "video/x-m4v"));
      const isCode = CODE_EXTENSIONS.includes(ext);
      if (!isVideo && !isImage && !isCode) throw new Error("این فرمت پشتیبانی نمی‌شود. تصویر JPG/PNG/WEBP/GIF، ویدیو MP4/WebM/MOV/M4V یا فایل کدنویسی مجاز است.");
      if (usage.bytes + file.size > PORTFOLIO_LIMITS.total) throw new Error("سهمیه کل نمونه‌کار شما ۲۰۰ مگابایت است؛ ابتدا بعضی فایل‌ها را حذف کنید.");
      const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g,"-").slice(-90) || "portfolio";
      const storageName = file.name.includes(".") ? safeName : safeName + "." + ext;
      const path = MY_ID + "/" + crypto.randomUUID() + "-" + storageName;
      const contentType = isCode ? "text/plain" : (isImage ? imageTypes[ext] : videoTypes[ext]) || file.type || "application/octet-stream";
      const {error} = await sb.storage.from("portfolio-files").upload(path,file,{contentType,upsert:false});
      if(error) throw error;
      uploadedPaths.push(path);
      const {data} = sb.storage.from("portfolio-files").getPublicUrl(path,isCode ? {download:true} : undefined);
      const title = file.name.replace(/\.[^.]+$/,"").replace(/[|\n]/g," ").trim() || "نمونه‌کار";
      newLines.push([title,data.publicUrl,isCode?"code":"",isCode?ext:"",crypto.randomUUID(),""].join(" | "));
      usage.bytes += file.size;
    }
    field.value = [originalPortfolioText.trim(),...newLines].filter(Boolean).join("\n");
    const portfolio = portfolioToDb(field.value);
    const {error:portfolioError} = await sb.from("editors").update({portfolio}).eq("id",MY_ID);
    if(portfolioError) throw portfolioError;
    const ownEditor = EDS.find(x=>x.id===MY_ID);
    if(ownEditor) ownEditor.portfolio = portfolio;
    if(errBox) errBox.textContent = "فایل‌ها آپلود و به نمونه‌کارهای پروفایل اضافه شدند.";
    toast("نمونه‌کارها با موفقیت آپلود شدند.");
  } catch(error) {
    if(field) field.value = originalPortfolioText;
    if(uploadedPaths.length) await sb.storage.from("portfolio-files").remove(uploadedPaths);
    if(errBox) errBox.textContent = error.message || "آپلود ناموفق بود.";
  } finally {
    input.value = "";
    await refreshPortfolioUsage();
  }
}
/* ==================================================
   رویدادها (تفویض‌شده)
   ================================================== */


function renderMembershipForm(initialType = "editor"){
  app().innerHTML = `
  <div class="verification-wrap"><a class="back" href="#/">بازگشت به سایت</a><div class="card">
    <span class="eyebrow">عضویت در انجمن</span><h1>ساخت درخواست عضویت</h1>
    <p class="muted">نوع حساب را انتخاب کن. پس از بررسی مدیر، حساب و پروفایل عمومی فعال می‌شود.</p>
    <div class="membership-type-switch"><button type="button" class="chip on" data-member-type="editor">ادیتور</button><button type="button" class="chip" data-member-type="employer">کارفرما</button></div>
    <form id="membershipForm" class="verification-form">
      <div id="editorMembershipFields">
      <div class="field"><label for="m_fullname">نام و نام خانوادگی</label><input id="m_fullname" maxlength="140" required></div>
      <div class="field"><label for="m_username">نام کاربری (منحصر‌به‌فرد)</label><input id="m_username" maxlength="32" pattern="[A-Za-z0-9_\\u0600-\\u06FF]+" placeholder="مثلاً abbas_dev" required><small class="muted">فقط حروف، عدد و زیرخط؛ بعداً قابل تغییر است.</small></div>
      <div class="field"><label for="m_gender">جنسیت</label><select id="m_gender" required><option value="male">مرد</option><option value="female">زن</option></select></div>
      <div class="field"><label for="m_phone">شماره تماس</label><input id="m_phone" type="tel" maxlength="30" required></div>
      <div class="field"><label for="m_rubika">آیدی روبیکا</label><input id="m_rubika" maxlength="80" placeholder="@username" required></div>
      <div class="field"><label for="m_city">شهر</label><input id="m_city" maxlength="80" required></div>
      <div class="field full"><label>حرفه‌ها (حداکثر ۴ مورد)</label>${professionPicker([])}<small class="muted">می‌توانی از بین ۱۰ حرفه، حداکثر ۴ مورد را انتخاب کنی.</small></div>
      <div class="field full"><label>تصویر پروفایل یا ایموجی</label>
        <div class="avatar-choice">
          <label class="avatar-file-btn" for="m_avatar"> <span>＋</span> انتخاب عکس پروفایل</label>
          <input id="m_avatar" type="file" accept="image/png,image/jpeg,image/webp" hidden>
          <span id="m_avatar_name" class="muted">بدون عکس؛ آواتار پیش‌فرض جنسیت انتخاب می‌شود.</span>
        </div>
        <div class="emoji-picker" id="m_emoji_picker">
          <button type="button" class="emoji-option active" data-emoji="">بدون ایموجی</button>
          <button type="button" class="emoji-option" data-emoji="😀">😀</button><button type="button" class="emoji-option" data-emoji="😎">😎</button><button type="button" class="emoji-option" data-emoji="👨‍💻">👨‍💻</button><button type="button" class="emoji-option" data-emoji="👩‍💻">👩‍💻</button><button type="button" class="emoji-option" data-emoji="🎨">🎨</button><button type="button" class="emoji-option" data-emoji="🚀">🚀</button><button type="button" class="emoji-option" data-emoji="💻">💻</button><button type="button" class="emoji-option" data-emoji="🧑‍🎨">🧑‍🎨</button>
        </div><small class="muted">عکس انتخاب کنی، عکس استفاده می‌شود؛ در غیر این صورت ایموجی یا آواتار پیش‌فرض نمایش داده می‌شود.</small>
      </div>
      <div class="field full"><label for="m_bio">بیوگرافی (اختیاری)</label><textarea id="m_bio" maxlength="2000" rows="4" placeholder="کمی درباره خودت و مهارت‌هایت..."></textarea></div>
      <div class="field full"><label>نمونه‌کارها (۵ تا ۸ مورد)</label><p class="muted">برای هر نمونه‌کار، فقط یکی از لینک یا فایل را وارد کن. هر فایل حداکثر ۲۰ مگابایت.</p><div id="m_portfolio_items" class="membership-portfolio-list"></div><div class="membership-portfolio-controls"><span id="m_portfolio_count" class="muted"></span><button type="button" class="btn sm g" id="m_add_portfolio">＋ افزودن نمونه‌کار</button></div></div>
      </div>
      <div id="employerMembershipFields" class="hide">
        <div class="field"><label for="emp_display">نام نمایشی / نام کاربری</label><input id="emp_display" maxlength="60" placeholder="مثلاً X DARK"></div>
        <div class="field"><label for="emp_first">نام</label><input id="emp_first" maxlength="60"></div>
        <div class="field"><label for="emp_last">نام خانوادگی</label><input id="emp_last" maxlength="80"></div>
        <div class="field"><label for="emp_gender">جنسیت</label><select id="emp_gender"><option value="male">مرد</option><option value="female">زن</option></select></div>
        <div class="field"><label for="emp_age">سن</label><input id="emp_age" type="number" min="10" max="100"></div>
        <div class="field"><label for="emp_phone">شماره تماس</label><input id="emp_phone" type="tel" maxlength="30"></div>
        <div class="field"><label for="emp_platform">انتخاب پیام‌رسان</label><select id="emp_platform" required><option value="rubika">روبیکا</option><option value="eitaa">ایتا</option></select></div>
        <div class="field"><label id="emp_contact_label" for="emp_contact">آیدی روبیکا</label><input id="emp_contact" maxlength="80" placeholder="@username" required></div>
        <div class="field full"><label for="emp_city">شهر</label><input id="emp_city" maxlength="80"></div>
      </div>
      <div class="field"><label for="m_email">ایمیل ثبت‌نام</label><input id="m_email" type="email" maxlength="180" autocomplete="email" required></div>
      <div class="field"><label for="m_password">رمز عبور حساب</label><input id="m_password" type="password" minlength="7" autocomplete="new-password" required><small class="muted">حداقل ۷ کاراکتر.</small></div>
      <div class="field full"><button class="btn full" id="m_submit" type="submit">ثبت درخواست عضویت</button><div class="err" id="m_error"></div></div>
    </form><div id="m_result"></div>
  </div></div>`;
  let selectedEmoji = "";
  let membershipType = "editor";
  const membershipTypeSwitch=$(".membership-type-switch");
  const setMembershipType=type=>{
    membershipType=type==="employer"?"employer":"editor";
    const form=$("#membershipForm");
    const editorFields=$("#editorMembershipFields");
    const employerFields=$("#employerMembershipFields");
    const editorButton=membershipTypeSwitch.querySelector('[data-member-type="editor"]');
    const employerButton=membershipTypeSwitch.querySelector('[data-member-type="employer"]');
    form.dataset.memberType=membershipType;
    editorButton.classList.toggle("on",membershipType==="editor");
    employerButton.classList.toggle("on",membershipType==="employer");
    editorButton.setAttribute("aria-pressed",String(membershipType==="editor"));
    employerButton.setAttribute("aria-pressed",String(membershipType==="employer"));
    editorFields.classList.toggle("hide",membershipType!=="editor");
    editorFields.querySelectorAll("input,select,textarea").forEach(input=>input.disabled=membershipType!=="editor");
    employerFields.classList.toggle("hide",membershipType!=="employer");
    employerFields.querySelectorAll("input,select,textarea").forEach(input=>input.disabled=membershipType!=="employer");
    $("#m_submit").textContent=membershipType==="employer"?"ثبت درخواست کارفرما":"ثبت درخواست عضویت";
  };
  membershipTypeSwitch.addEventListener("click",ev=>{
    const button=ev.target.closest("[data-member-type]");
    if(!button||!membershipTypeSwitch.contains(button))return;
    ev.preventDefault();
    setMembershipType(button.dataset.memberType);
  });
  setMembershipType(initialType);
  const employerPlatform=$("#emp_platform");
  const employerContactLabel=$("#emp_contact_label");
  const employerContactInput=$("#emp_contact");
  const updateEmployerContactLabel=()=>{
    const isEitaa=employerPlatform.value==="eitaa";
    employerContactLabel.textContent=isEitaa?"آیدی ایتا":"آیدی روبیکا";
    employerContactInput.placeholder=isEitaa?"آیدی ایتا، مثلاً @username":"آیدی روبیکا، مثلاً @username";
  };
  employerPlatform.addEventListener("change",updateEmployerContactLabel);
  updateEmployerContactLabel();
  let portfolioItemCount = 0;
  const portfolioHost = $("#m_portfolio_items");
  const updatePortfolioCount = () => {
    $("#m_portfolio_count").textContent = fa(portfolioItemCount) + " از ۸ نمونه‌کار";
    $("#m_add_portfolio").disabled = portfolioItemCount >= 8;
  };
  const addPortfolioRow = () => {
    if (portfolioItemCount >= 8) return;
    portfolioItemCount++;
    const row = document.createElement("div");
    row.className = "membership-portfolio-item";
    row.setAttribute("data-portfolio-item", "");
    row.innerHTML = '<div class="membership-portfolio-head"><b data-portfolio-title>نمونه‌کار ' + fa(portfolioItemCount) + '</b><button type="button" class="btn sm g" data-remove-portfolio>حذف</button></div><div class="field"><label>لینک نمونه‌کار</label><input type="url" data-portfolio-url maxlength="1000" placeholder="https://..."></div><div class="field"><label>یا فایل نمونه‌کار</label><input type="file" data-portfolio-file accept="image/*,video/mp4,video/webm,application/pdf"><small class="muted">تصویر، ویدیو یا PDF</small></div>';
    portfolioHost.appendChild(row);
    updatePortfolioCount();
  };
  for (let i = 0; i < 5; i++) addPortfolioRow();
  $("#m_add_portfolio").addEventListener("click", addPortfolioRow);
  portfolioHost.addEventListener("click", ev => {
    const remove = ev.target.closest("[data-remove-portfolio]");
    if (!remove || portfolioItemCount <= 5) return;
    remove.closest("[data-portfolio-item]").remove();
    portfolioItemCount--;
    [...portfolioHost.querySelectorAll("[data-portfolio-item]")].forEach((row, index) => {
      row.querySelector("[data-portfolio-title]").textContent = "نمونه‌کار " + fa(index + 1);
    });
    updatePortfolioCount();
  });
  $("#m_avatar").addEventListener("change",()=>{$("#m_avatar_name").textContent=$("#m_avatar").files[0]?.name||"عکسی انتخاب نشده";});
  $("#m_emoji_picker").addEventListener("click",ev=>{const btn=ev.target.closest("[data-emoji]");if(!btn)return;selectedEmoji=btn.dataset.emoji;$("#m_emoji_picker").querySelectorAll(".emoji-option").forEach(x=>x.classList.toggle("active",x===btn));});
  $("#membershipForm").addEventListener("submit",async ev=>{
    ev.preventDefault();
    const btn=$("#m_submit"),err=$("#m_error"),result=$("#m_result");err.textContent="";result.innerHTML="";
    membershipType=$("#membershipForm").dataset.memberType==="employer"?"employer":"editor";
    const email=$("#m_email").value.trim().toLowerCase(),password=$("#m_password").value;
    if(membershipType==="employer"){
      btn.disabled=true;
      btn.textContent="در حال ثبت درخواست...";
      try{
        const displayName=$("#emp_display").value.trim();
        const firstName=$("#emp_first").value.trim();
        const lastName=$("#emp_last").value.trim();
        const age=Number($("#emp_age").value);
        const phone=$("#emp_phone").value.trim();
        const platform=$("#emp_platform").value;
        const contactId=$("#emp_contact").value.trim().replace(/^@/,"");
        const city=$("#emp_city").value.trim();
        const gender=$("#emp_gender").value;

        if(password.length<7)throw new Error("رمز عبور باید حداقل ۷ کاراکتر باشد.");
        if(!displayName||!firstName||!lastName||!phone||!["rubika","eitaa"].includes(platform)||contactId.length<2||!city||!Number.isInteger(age)||age<10||age>100){
          throw new Error("همه اطلاعات کارفرما را کامل کن و آیدی روبیکا یا ایتا را وارد کن.");
        }

        const {data:request,error:requestError}=await authClients.employer.functions.invoke("submit-employer-application",{
          body:{
            email,
            password,
            displayName,
            firstName,
            lastName,
            gender,
            age,
            phone,
            contactPlatform:platform,
            contactId,
            city
          }
        });
        if(requestError)throw requestError;
        if(!request?.success)throw new Error(request?.error||"ثبت درخواست کارفرما ناموفق بود.");

        $("#membershipForm").reset();
        result.innerHTML='<div class="verification-result"><b>درخواست کارفرمایی با موفقیت ثبت شد.</b><p class="muted">درخواست برای بررسی مدیر ارسال شد. تا زمان تأیید، هیچ حساب Auth یا پروفایل عمومی ساخته نمی‌شود.</p></div>';
      }catch(error){
        err.textContent=error.message||"ثبت درخواست کارفرما ناموفق بود.";
      }finally{
        btn.disabled=false;
        btn.textContent="ثبت درخواست کارفرما";
      }
      return;
    }
    const avatarFile=$("#m_avatar").files[0];
    const selectedProfessions=readProfessionSelection($("#membershipForm"));
    const portfolioRows=[...portfolioHost.querySelectorAll("[data-portfolio-item]")];
    const portfolioEntries=portfolioRows.map((row,index)=>({index,url:row.querySelector("[data-portfolio-url]").value.trim(),file:row.querySelector("[data-portfolio-file]").files[0]}));
    if(password.length<7){err.textContent="رمز عبور باید حداقل ۷ کاراکتر باشد.";return;}
    if(!selectedProfessions.length||selectedProfessions.length>4){err.textContent="حداقل یک و حداکثر چهار حرفه انتخاب کن.";return;}
    if(portfolioEntries.length<5||portfolioEntries.length>8){err.textContent="باید بین ۵ تا ۸ نمونه‌کار ارسال کنی.";return;}
    for(const item of portfolioEntries){
      if(Boolean(item.url)===Boolean(item.file)){err.textContent="برای نمونه‌کار "+fa(item.index+1)+" دقیقاً یکی از لینک یا فایل را وارد کن.";return;}
      if(item.url){try{const parsed=new URL(item.url);if(!["http:","https:"].includes(parsed.protocol))throw new Error();}catch{err.textContent="لینک نمونه‌کار "+fa(item.index+1)+" معتبر نیست.";return;}}
      if(item.file&&(!["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","application/pdf"].includes(item.file.type)||item.file.size>20*1024*1024)){err.textContent="فایل نمونه‌کار "+fa(item.index+1)+" باید JPG، PNG، WEBP، GIF، MP4، WebM یا PDF و حداکثر ۲۰ مگابایت باشد.";return;}
    }
    if(avatarFile&&(!["image/jpeg","image/png","image/webp"].includes(avatarFile.type)||avatarFile.size>5*1024*1024)){err.textContent="عکس پروفایل باید JPG، PNG یا WEBP و حداکثر ۵ مگابایت باشد.";return;}
    btn.disabled=true;btn.textContent="در حال ثبت درخواست...";
    let createdUserId=null;
    const uploadedPaths=[];
    const signupClient=authClients.editor;
    try{
      const username=$("#m_username").value.trim();
      if(!/^[A-Za-z0-9_\u0600-\u06FF]{3,32}$/.test(username))throw new Error("نام کاربری باید ۳ تا ۳۲ کاراکتر و فقط شامل حروف، عدد یا زیرخط باشد.");

      const {data:{session:existingSession}}=await signupClient.auth.getSession();
      let authUser=existingSession?.user||null;
      if(authUser){
        if(authUser.user_metadata?.membership_pending!==true)throw new Error("روی این دستگاه حساب دیگری وارد شده است؛ ابتدا از آن خارج شو.");
        createdUserId=authUser.id;
      }else{
        const signupResult=await signupClient.auth.signUp({email,password,options:{data:{membership_pending:true,username}}});
        authUser=signupResult.data?.user||null;
        if(signupResult.error||authUser?.identities?.length===0){
          const message=String(signupResult.error?.message||"").toLowerCase();
          const duplicate=authUser?.identities?.length===0||/already registered|already exists|user exists/.test(message);
          if(!duplicate)throw signupResult.error||new Error("ساخت حساب ورود ناموفق بود.");
          const loginResult=await signupClient.auth.signInWithPassword({email,password});
          if(loginResult.error){
            if(/email not confirmed|email_not_confirmed/.test(String(loginResult.error.message||"").toLowerCase())){
              result.innerHTML='<div class="verification-result"><b>حساب ساخته شده؛ فقط تأیید ایمیل مانده است.</b><p class="muted">لینک تأیید را از ایمیلت باز کن، سپس همین فرم را با همان ایمیل و رمز دوباره ثبت کن. فایل‌ها هنوز آپلود نشده‌اند.</p></div>';
              return;
            }
            throw loginResult.error;
          }
          authUser=loginResult.data.user;
        }
        if(!authUser?.id)throw new Error("ساخت حساب ورود انجام نشد؛ دوباره تلاش کن.");
        createdUserId=authUser.id;
      }

      if(authUser.user_metadata?.membership_pending!==true)throw new Error("این ایمیل از قبل به حساب دیگری تعلق دارد؛ از ایمیل مخصوص درخواست عضویت استفاده کن.");
      const {data:{session}}=await signupClient.auth.getSession();
      if(!session || session.user.id!==createdUserId){
        result.innerHTML='<div class="verification-result"><b>حساب ورود ساخته شد؛ تأیید ایمیل لازم است.</b><p class="muted">لینک تأیید را از ایمیلت باز کن، سپس همین فرم را با همان ایمیل و رمز دوباره ثبت کن. فایل‌ها هنوز آپلود نشده‌اند.</p></div>';
        return;
      }

      const {data:existingEditor,error:editorLookupError}=await signupClient.from("editors").select("id").eq("id",createdUserId).maybeSingle();
      if(editorLookupError)throw editorLookupError;
      if(existingEditor)throw new Error("برای این حساب از قبل پروفایل ادیتور فعال وجود دارد.");

      const uploadPublic=async(file,kind)=>{
        if(!file)return "";
        const uploadFile=kind==="avatar"?await convertProfileImageToWebP(file,512,0.82):file;
        const safeName=kind==="avatar"?"avatar.webp":(file.name.replace(/[^a-zA-Z0-9._-]/g,"-").slice(-90)||"portfolio.pdf");
        const path="applications/"+createdUserId+"/"+kind+"/"+crypto.randomUUID()+"-"+safeName;
        const contentType=kind==="avatar"?"image/webp":uploadFile.type;
        const {error}=await signupClient.storage.from("portfolio-files").upload(path,uploadFile,{contentType,cacheControl:kind==="avatar"?"31536000":"3600",upsert:false});
        if(error)throw error;
        uploadedPaths.push(path);
        return signupClient.storage.from("portfolio-files").getPublicUrl(path).data.publicUrl;
      };
      const avatarUrl=await uploadPublic(avatarFile,"avatar");
      const portfolioItems=[];
      for(let i=0;i<portfolioEntries.length;i++){
        const item=portfolioEntries[i];
        const url=item.file?await uploadPublic(item.file,"portfolio"):item.url;
        portfolioItems.push({title:item.file?item.file.name:"نمونه‌کار "+(i+1),url,kind:item.file?"file":"link"});
      }
      const firstPortfolioFile=portfolioItems.find(item=>item.kind==="file")?.url||"";
      const firstPortfolioLink=portfolioItems.find(item=>item.kind==="link")?.url||"";
      const gender=$("#m_gender").value;
      const payload={member_type:"editor",full_name:$("#m_fullname").value.trim(),username,gender,email,auth_user_id:createdUserId,avatar_url:avatarUrl,avatar_emoji:selectedEmoji,portfolio_file_url:firstPortfolioFile,portfolio_items:portfolioItems,phone:$("#m_phone").value.trim(),rubika:$("#m_rubika").value.trim().replace(/^@/,""),city:$("#m_city").value.trim(),activity:professionLabels(selectedProfessions).join("، "),professions:selectedProfessions,portfolio_url:firstPortfolioLink,details:$("#m_bio").value.trim(),status:"pending",admin_note:""};
      const {error}=await signupClient.from("membership_applications").insert(payload);
      if(error)throw error;
      await signupClient.auth.signOut({scope:"local"}).catch(()=>{});
      $("#membershipForm").reset();selectedEmoji="";$("#m_avatar_name").textContent="بدون عکس؛ آواتار پیش‌فرض جنسیت انتخاب می‌شود.";
      result.innerHTML='<div class="verification-result"><b>درخواستت با موفقیت ثبت شد.</b><p class="muted">هنوز ادیتور یا پروفایل عمومی ساخته نشده است. پس از تأیید مدیر، حساب فعال می‌شود.</p></div>';
    }catch(error){
      if(uploadedPaths.length)await signupClient.storage.from("portfolio-files").remove(uploadedPaths).catch(()=>{});
      if(createdUserId)await signupClient.auth.signOut({scope:"local"}).catch(()=>{});
      const errorText=String(error?.message||"");
      err.textContent=error?.code==="23505"&&errorText.includes("membership_applications_one_pending_editor_per_user_idx")
        ?"برای این حساب از قبل یک درخواست عضویت در انتظار بررسی وجود دارد."
        :(errorText||"ثبت درخواست ناموفق بود.");
    }finally{btn.disabled=false;btn.textContent="ثبت درخواست عضویت";}
  });
}

async function loadEmployerApplications(){
  const panel=$("#panel");if(!panel)return;
  panel.innerHTML='<div class="card"><h3>درخواست‌های کارفرما</h3><p>در حال دریافت درخواست‌ها...</p></div>';
  try{
    const {data,error}=await sb.from("membership_applications")
      .select("id,member_type,status,created_at,email,full_name,phone,city,gender,age,contact_platform,contact_id,employer_display_name,auth_user_id,employer_id,admin_note,dismissed")
      .eq("member_type","employer")
      .eq("dismissed",false)
      .order("created_at",{ascending:false})
      .limit(100);
    if(error)throw error;
    const list=data||[];
    const pending=list.filter(x=>x.status==="pending").length;
    const count=$("#employerRequestCount");if(count)count.textContent="("+fa(pending)+" در انتظار)";
    const labels={pending:"در انتظار بررسی",contact_requested:"تماس اولیه",portfolio_requested:"درخواست اطلاعات بیشتر",reviewing:"در حال بررسی",approved:"تأییدشده",rejected:"ردشده"};
    panel.innerHTML='<div class="card"><h3>درخواست‌های کارفرما ('+fa(list.length)+')</h3><p class="community-note">درخواست‌ها تا زمان تأیید مدیر در فهرست عمومی کارفرماها نمایش داده نمی‌شوند.</p>'+
      (list.length?list.map(x=>{
        const platform=x.contact_platform==="eitaa"?"ایتا":"روبیکا";
        const contactUrl=(x.contact_platform==="eitaa"?"https://eitaa.com/":"https://rubika.ir/")+encodeURIComponent(String(x.contact_id||"").replace(/^@/,""));
        const isFinal=x.status==="approved"||x.status==="rejected";
        return '<article class="vreq" data-employer-application="'+esc(x.id)+'">'+
          '<div class="vreq-head"><b>'+esc(x.employer_display_name||x.full_name||"کارفرما")+'</b><small>'+new Date(x.created_at).toLocaleString("fa-IR")+'</small></div>'+
          '<p><b>وضعیت:</b> '+esc(labels[x.status]||x.status)+'</p>'+
          '<p><b>ایمیل:</b> '+esc(x.email||"—")+'</p>'+
          '<p><b>نام و نام خانوادگی:</b> '+esc(x.full_name||"—")+'</p>'+
          '<p><b>شماره تماس:</b> '+esc(x.phone||"—")+' · <b>شهر:</b> '+esc(x.city||"—")+'</p>'+
          '<p><b>سن:</b> '+fa(x.age||"—")+' · <b>جنسیت:</b> '+(x.gender==="female"?"زن":"مرد")+'</p>'+
          '<p><b>پیام‌رسان:</b> '+platform+' · <b>آیدی:</b> <a href="'+esc(contactUrl)+'" target="_blank" rel="noopener">@'+esc(x.contact_id||"—")+'</a></p>'+
          '<label class="muted" style="display:block;margin-top:12px">یادداشت مدیر</label>'+
          '<textarea data-employer-note maxlength="1000" placeholder="یادداشت داخلی مدیر">'+esc(x.admin_note||"")+'</textarea>'+
          (isFinal
            ? '<p class="community-note">'+(x.status==="approved"?"این کارفرما تأیید شده و در سایت نمایش داده می‌شود.":"این درخواست رد شده و در سایت نمایش داده نمی‌شود.")+'</p>'
            : '<div class="vreq-actions"><button class="btn sm" type="button" data-act="approveEmployerApplication" data-id="'+esc(x.id)+'">تأیید و انتشار کارفرما</button><button class="btn sm dg" type="button" data-act="rejectEmployerApplication" data-id="'+esc(x.id)+'">رد درخواست</button></div>'
          )+
        '</article>';
      }).join(""):'<p class="community-note">هنوز درخواست کارفرمایی ثبت نشده است.</p>')+
    '</div>';
  }catch(error){
    panel.innerHTML='<div class="card"><h3>خطا در دریافت درخواست‌ها</h3><p class="err">'+esc(error.message||"دریافت درخواست‌ها ناموفق بود.")+'</p></div>';
  }
}

async function loadEmployerAdmin(){
  const panel=$("#panel");if(!panel)return;
  panel.innerHTML='<div class="card"><h3>کارفرماها</h3><p>در حال دریافت...</p></div>';
  try{
    const {data,error}=await sb.from("employers").select("id,display_name,city,contact_platform,contact_id,created_at").order("created_at",{ascending:false}).limit(200);if(error)throw error;
    const list=data||[];
    panel.innerHTML='<div class="card"><h3>کارفرماها ('+fa(list.length)+')</h3><p class="community-note">فهرست کارفرماهای تأییدشده</p>'+
      (list.length?list.map(e=>'<article class="vreq"><div class="vreq-head"><b>'+esc(e.display_name)+'</b><small>'+esc(e.city||"") +'</small></div><p>پیام‌رسان: '+(e.contact_platform==="eitaa"?"ایتا":"روبیکا")+' · آیدی: @'+esc(e.contact_id||"") +'</p><a class="btn sm g" href="#/employer/'+encodeURIComponent(e.id)+'">مشاهده پروفایل عمومی</a></article>').join(""):'<p class="community-note">هنوز کارفرمای تأییدشده‌ای وجود ندارد.</p>')+'</div>';
  }catch(error){panel.innerHTML='<div class="card"><h3>خطا</h3><p class="err">'+esc(error.message)+'</p></div>';}
}

async function loadAcademyInstructorApplications(){
  const panel=$("#panel");if(!panel)return;
  panel.innerHTML='<div class="card"><h3>درخواست‌های مدرسی</h3><p>در حال دریافت درخواست‌ها...</p></div>';
  try{
    if(ROLE!=="admin")throw new Error("دسترسی مدیر لازم است.");
    const {data,error}=await sb.from("academy_instructor_applications")
      .select("id,user_id,display_name,bio,expertise,samples,status,review_note,reviewed_at,created_at")
      .order("created_at",{ascending:false}).limit(100);
    if(error)throw error;
    const list=data||[],pending=list.filter(x=>x.status==="pending").length;
    const count=$("#academyInstructorCount"),menuCount=$("#academyInstructorMenuCount");
    if(count)count.textContent="("+fa(pending)+" در انتظار)";
    if(menuCount)menuCount.textContent=pending?"("+fa(pending)+")":"";
    const labels={pending:"در انتظار بررسی",approved:"تأییدشده",rejected:"ردشده"};
    const cards=list.map(x=>{
      const samples=Array.isArray(x.samples)?x.samples:[];
      const sampleHtml=samples.map((sample,index)=>{
        const url=String(sample?.url||"").trim(),title=String(sample?.title||("نمونه‌کار "+(index+1)));
        let safe="";
        try{const parsed=new URL(url);if(parsed.protocol==="https:"||parsed.protocol==="http:")safe=parsed.href;}catch(_){}
        return '<li>'+esc(title)+(safe?' — <a href="'+esc(safe)+'" target="_blank" rel="noopener noreferrer">مشاهده نمونه‌کار</a>':' <small>(لینک نامعتبر)</small>')+'</li>';
      }).join("");
      const actions=x.status==="pending"
        ? '<label style="display:block;margin-top:12px">یادداشت مدیر<textarea data-academy-review-note rows="2" placeholder="اختیاری؛ دلیل رد یا توضیح بررسی"></textarea></label><div class="vreq-actions"><button class="btn sm" type="button" data-academy-review="approved" data-id="'+esc(x.id)+'">تأیید مدرس</button><button class="btn sm dg" type="button" data-academy-review="rejected" data-id="'+esc(x.id)+'">رد درخواست</button></div>'
        : '<p class="community-note">وضعیت: '+esc(labels[x.status]||x.status)+(x.reviewed_at?' · بررسی‌شده در '+esc(new Date(x.reviewed_at).toLocaleString("fa-IR")):'')+'</p>';
      return '<article class="vreq" data-academy-application="'+esc(x.id)+'"><div class="vreq-head"><b>'+esc(x.display_name||"بدون نام")+'</b><small>'+esc(new Date(x.created_at).toLocaleString("fa-IR"))+'</small></div><p><b>تخصص:</b> '+esc(x.expertise||"—")+'</p><p><b>معرفی:</b><br>'+esc(x.bio||"—").replace(/\n/g,"<br>")+'</p><p><b>نمونه‌کارها:</b></p><ul>'+sampleHtml+'</ul>'+(x.review_note?'<p><b>یادداشت قبلی:</b> '+esc(x.review_note)+'</p>':'')+actions+'</article>';
    }).join("");
    panel.innerHTML='<div class="card"><h3>درخواست‌های مدرسی ('+fa(list.length)+')</h3><p class="community-note">درخواست‌های آکادمی در این بخش بررسی می‌شوند. تأیید درخواست، حساب مدرس را در آکادمی فعال می‌کند.</p>'+(cards||'<div class="empty">هنوز درخواستی ثبت نشده است.</div>')+'</div>';
  }catch(error){panel.innerHTML='<div class="card"><h3>خطا در دریافت درخواست‌ها</h3><p class="err">'+esc(error.message||"خطای نامشخص")+'</p></div>';}
}

async function loadMembershipApplications(){
  const panel=$("#panel");if(!panel)return;panel.innerHTML='<div class="card"><h3>درخواست‌های عضویت</h3><p>در حال دریافت...</p></div>';
  try{const {data,error}=await sb.from("membership_applications").select("*").eq("member_type","editor").eq("dismissed",false).order("created_at",{ascending:false}).limit(100);if(error)throw error;const list=data||[],count=$("#membershipCount");if(count)count.textContent="("+fa(list.filter(x=>x.status==="pending").length)+" در انتظار)";
    const labels={pending:"در انتظار بررسی",contact_requested:"تماس اولیه",portfolio_requested:"درخواست نمونه‌کار",reviewing:"در حال بررسی",approved:"تأیید عضویت",rejected:"رد درخواست"};
    panel.innerHTML='<div class="card"><h3>درخواست‌های عضویت ('+fa(list.length)+')</h3><p class="community-note">پس از بررسی، از طریق روبیکا با متقاضی تماس بگیر و وضعیت را تغییر بده.</p>'+(list.length?list.map(x=>'<article class="vreq" data-membership="'+esc(x.id)+'"><div class="vreq-head"><b>'+esc(x.member_type==="employer"?(x.employer_display_name||x.full_name):x.full_name)+'</b><small>'+new Date(x.created_at).toLocaleString("fa-IR")+'</small>'+(x.status==="rejected"?'<button class="vreq-dismiss" type="button" title="حذف از فهرست" aria-label="حذف درخواست" data-act="dismissMembership" data-id="'+esc(x.id)+'">×</button>':"")+'</div><p>ایمیل: <input class="vreq-email" type="email" data-membership-email value="'+esc(x.email||"") +'" placeholder="email@example.com" autocomplete="off"></p><p>تلفن: <a href="tel:'+esc(String(x.phone||"").replace(/[^\\d+]/g,""))+'">'+esc(x.phone||"—")+'</a> · شهر: '+esc(x.city||"—")+'</p>'+(x.member_type==="employer"?'<p>نوع حساب: کارفرما · سن: '+fa(x.age||"—")+'</p><p>پیام‌رسان: '+(x.contact_platform==="eitaa"?"ایتا":"روبیکا")+' · آیدی: @'+esc(x.contact_id||"—")+'</p><p>نام نمایشی: <b>'+esc(x.employer_display_name||"—")+'</b></p>':'<p>روبیکا: <a href="https://rubika.ir/'+encodeURIComponent(String(x.rubika||"").replace(/^@/,""))+'" target="_blank" rel="noopener">@'+esc(x.rubika||"") +'</a></p><p>نام کاربری: <b>'+esc(x.username||"—")+'</b> · جنسیت: '+(x.gender==="female"?"زن":"مرد")+'</p>')+(x.avatar_url?'<p><a href="'+esc(x.avatar_url)+'" target="_blank" rel="noopener">مشاهده عکس پروفایل ↗</a></p>':'<p>آواتار: '+esc(x.avatar_emoji||(x.gender==="female"?"👩":"👨"))+'</p>')+'<p>حرفه‌ها: <b>'+esc(professionLabels(x.professions).join("، ")||x.activity||"ثبت نشده") + '</b></p>'+(Array.isArray(x.portfolio_items)&&x.portfolio_items.length?'<div class="membership-admin-portfolio"><b>نمونه‌کارها ('+fa(x.portfolio_items.length)+')</b>'+x.portfolio_items.map((item,i)=>'<p>نمونه‌کار '+fa(i+1)+': <a href="'+esc(item.url)+'" target="_blank" rel="noopener">'+(item.kind==="file"?"مشاهده فایل":"مشاهده لینک")+' ↗</a></p>').join("")+'</div>':(x.portfolio_url?'<p><a href="'+esc(x.portfolio_url)+'" target="_blank" rel="noopener">مشاهده لینک نمونه‌کار ↗</a></p>':'')+(x.portfolio_file_url?'<p><a href="'+esc(x.portfolio_file_url)+'" target="_blank" rel="noopener">مشاهده فایل نمونه‌کار ↗</a></p>':''))+'<p>'+esc(x.details||"بدون بیوگرافی")+'</p><div class="vreq-level"><label>سطح عضویت هنگام تأیید</label><select data-membership-level><option value="beginner" selected>مبتدی</option><option value="professional">حرفه‌ای</option></select></div><div class="vreq-actions"><select data-membership-status>'+Object.keys(labels).map(k=>'<option value="'+k+'" '+(x.status===k?'selected':'')+'>'+labels[k]+'</option>').join("")+'</select></div><textarea data-membership-note maxlength="1000" placeholder="یادداشت داخلی مدیر">'+esc(x.admin_note||"")+'</textarea><div class="vreq-actions"><button class="btn sm" data-act="membershipStatus" data-id="'+esc(x.id)+'">ذخیره وضعیت</button><a class="btn sm g" href="https://rubika.ir/'+encodeURIComponent(String(x.rubika||"").replace(/^@/,""))+'" target="_blank" rel="noopener">پیام در روبیکا</a></div></article>').join(""):'<p class="community-note">هنوز درخواستی ثبت نشده است.</p>')+'</div>';
  }catch(error){panel.innerHTML='<div class="card"><h3>خطا</h3><p class="err">'+esc(error.message)+'</p></div>';}
}

function renderVerificationForm(){
  VIEW="verification";
  if(ROLE!=="editor"||!MY_ID){
    app().innerHTML='<div class="verification-wrap"><div class="card"><h1>درخواست تیک آبی</h1><p class="muted">برای ثبت درخواست، ابتدا از پروفایل خودت با حساب ادیتور وارد شو.</p><a class="btn" href="#/">بازگشت به فهرست ادیتورها</a></div></div>';
    return;
  }
  app().innerHTML=`<div class="verification-wrap"><a class="back" href="#/">بازگشت به سایت</a><div class="card">
  <span class="eyebrow">درخواست بررسی هویت</span><h1>دریافت تیک آبی <i class="bi bi-patch-check-fill verified-badge" role="img" aria-label="تیک آبی"></i></h1>
  <p class="muted">اطلاعاتت رو ثبت کن. بعد از ثبت، کد پیگیری و پیام آماده برای ادمین ایتا نمایش داده می‌شه. تیک فقط پس از بررسی دستی ادمین فعال می‌شه.</p>
  <form id="verificationForm" class="verification-form">
  <div class="field"><label for="v_fullname">نام و نام خانوادگی</label><input id="v_fullname" maxlength="100" required></div>
  <div class="field"><label for="v_username">نام کاربری در انجمن</label><select id="v_username" required><option value="">انتخاب نام ادیتور از فهرست انجمن</option>${EDS.map(e=>`<option value="${esc(e.name)}">${esc(e.name)}</option>`).join("")}</select></div>
  <div class="field"><label for="v_eitaa">آیدی ایتای شما</label><input id="v_eitaa" maxlength="60" placeholder="@username" required></div>
  <div class="field"><label for="v_activity">زمینه فعالیت</label><input id="v_activity" maxlength="80" required></div>
  <div class="field full"><label for="v_portfolio">لینک نمونه‌کار یا صفحه حرفه‌ای (اختیاری در صورت آپلود فایل)</label><input id="v_portfolio" type="url" maxlength="500" placeholder="https://..."><div class="verification-upload-box"><label class="verification-upload-btn" for="v_portfolio_file">⇧ آپلود فایل نمونه‌کار</label><input id="v_portfolio_file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,application/pdf" hidden><span id="v_portfolio_file_name" class="muted">تصویر، ویدیو یا PDF · حداکثر ۲۰ مگابایت</span></div><small class="muted">برای ثبت درخواست تیک آبی، حساب انجمن باید حداقل ۶ نمونه‌کار ثبت‌شده داشته باشد. لینک یا فایل نمونه‌کار را وارد کن.</small></div>
  <div class="field full"><label for="v_details">توضیحات تکمیلی (اختیاری)</label><textarea id="v_details" rows="4" maxlength="1000"></textarea></div>
  <div class="field full"><button class="btn full" id="v_submit" type="submit">ثبت درخواست و دریافت کد پیگیری</button><div class="err" id="v_error"></div></div></form>
  <div id="verificationResult"></div>
  <p class="muted" style="margin-top:20px">در صورت بروز مشکل، با پشتیبانی سایت در ایتا به آیدی <a href="https://eitaa.com/Abbas_agha4933" target="_blank" rel="noopener">@Abbas_agha4933</a> پیام بده.</p>
  </div></div>`;
  $("#v_username").addEventListener("change",()=>{const selected=$("#v_username").value;if(selected)$("#v_fullname").value=selected;});
  $("#v_portfolio_file").addEventListener("change",()=>{const file=$("#v_portfolio_file").files?.[0];$("#v_portfolio_file_name").textContent=file?file.name+" · "+(file.size/1048576).toLocaleString("fa-IR",{maximumFractionDigits:1})+" مگابایت":"تصویر، ویدیو یا PDF · حداکثر ۲۰ مگابایت";});
  $("#verificationForm").addEventListener("submit",async ev=>{
    ev.preventDefault();const btn=$("#v_submit"),err=$("#v_error"),result=$("#verificationResult");err.textContent="";result.innerHTML="";btn.disabled=true;btn.textContent="در حال ثبت...";
    let uploadedVerificationPath=null;
    try{
      const full_name=$("#v_fullname").value.trim(),username=$("#v_username").value.trim().replace(/^@/,""),eitaa=$("#v_eitaa").value.trim().replace(/^@/,""),activity=$("#v_activity").value.trim(),portfolioInput=$("#v_portfolio").value.trim(),portfolioFile=$("#v_portfolio_file").files?.[0],details=$("#v_details").value.trim();
      let portfolio_url=portfolioInput;
      if(!portfolioInput&&!portfolioFile)throw new Error("لطفاً لینک نمونه‌کار وارد کن یا یک فایل آپلود کن.");
      const applicant=EDS.find(x=>String(x.name||"").trim().toLowerCase()===username.toLowerCase());
      if(!applicant)throw new Error("حساب ادیتور این نام کاربری پیدا نشد.");
      if(applicant.id!==MY_ID)throw new Error("درخواست تیک آبی فقط از حساب همان ادیتور قابل ثبت است.");
      if(applicant.is_verified===true)throw new Error("این حساب در حال حاضر تیک آبی فعال دارد و نیازی به ثبت درخواست جدید نیست.");
      if(portfolioInput&&!/^https?:\/\//i.test(portfolioInput))throw new Error("لینک نمونه‌کار باید با https:// یا http:// شروع شود.");
      if(portfolioFile){
        if(!["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime","application/pdf"].includes(portfolioFile.type))throw new Error("فرمت فایل باید JPG، PNG، WEBP، GIF، MP4، WebM، MOV یا PDF باشد.");
        if(portfolioFile.size>20*1024*1024)throw new Error("حجم فایل نمونه‌کار نباید بیشتر از ۲۰ مگابایت باشد.");
        const safeName=portfolioFile.name.replace(/[^a-zA-Z0-9._-]/g,"-").slice(-100);
        const storagePath="verification-requests/"+MY_ID+"/"+crypto.randomUUID()+"-"+(safeName||"portfolio-file");
        uploadedVerificationPath=storagePath;
        const {error:uploadError}=await sb.storage.from("portfolio-files").upload(storagePath,portfolioFile,{contentType:portfolioFile.type||"application/octet-stream",upsert:false});
        if(uploadError)throw new Error("آپلود فایل انجام نشد: "+uploadError.message);
        portfolio_url=sb.storage.from("portfolio-files").getPublicUrl(storagePath).data.publicUrl;
      }
      const request_code="VR-"+crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase();
      const message=[
        "سلام، برای دریافت تیک آبی انجمن ادیتوران درخواست ثبت کردم.",
        "کد پیگیری: "+request_code,
        "نام: "+full_name,
        "نام کاربری انجمن: "+username,
        "آیدی ایتا: @"+eitaa,
        "زمینه فعالیت: "+activity,
        "نمونه‌کار: "+portfolio_url,
        "توضیحات: "+(details||"ندارد")
      ].join("\n")
      const {error}=await sb.from("verification_requests").insert({request_code,full_name,username,eitaa,activity,portfolio_url,details,status:"pending",admin_note:""});if(error)throw error;
      uploadedVerificationPath=null;
      result.innerHTML=`<div class="verification-result"><b>درخواستت ثبت شد!</b><p class="muted">کد پیگیری:</p><div class="verification-code">${esc(request_code)}</div><div class="acts" style="margin-top:14px"><button class="btn" type="button" id="copyVerificationMessage">کپی پیام آماده</button><a class="btn g" href="https://eitaa.com/sobhn1890" target="_blank" rel="noopener">رفتن به ایتای ادمین @sobhn1890</a></div><p class="muted">پیام کپی‌شده رو در ایتا ارسال کن. ثبت درخواست به معنی تأیید تیک نیست.</p></div>`;
      $("#copyVerificationMessage").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(message);}catch(e){const ta=document.createElement("textarea");ta.value=message;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}toast("پیام کپی شد.");});
      ev.target.reset();
    }catch(error){if(uploadedVerificationPath)await sb.storage.from("portfolio-files").remove([uploadedVerificationPath]).catch(()=>{});err.textContent=error.code==="23505"||/verification_requests_one_per_username_idx|verification_requests_one_pending_per_username_idx|duplicate key/i.test(error.message||"")?"برای این حساب یک درخواست در انتظار بررسی وجود دارد؛ تا مشخص شدن نتیجه، درخواست دیگری ثبت نمی‌شود.":(error.message||"ثبت درخواست ناموفق بود.");}finally{btn.disabled=false;btn.textContent="ثبت درخواست و دریافت کد پیگیری";}
  });
}
function notificationMuted(){try{return localStorage.getItem("ec_notifications_muted_"+MY_ID)==="1";}catch{return false;}}
function notificationSpeakerIcon(muted){return muted?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m17 9 5 6m0-6-5 6"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/></svg>';}
function notificationPermissionMarkup(){
 if(!("Notification" in window))return '<p class="notification-permission">اعلان مرورگر پشتیبانی نمی‌شود؛ اعلان‌ها فقط داخل سایت نمایش داده می‌شوند.</p>';
 if(Notification.permission==="denied")return '<p class="notification-permission">دسترسی اعلان مرورگر مسدود است؛ اعلان‌ها فقط داخل سایت نمایش داده می‌شوند. برای فعال‌سازی، دسترسی سایت را از تنظیمات مرورگر تغییر بده.</p>';
 if(Notification.permission==="default")return '<div class="notification-permission">برای دریافت اعلان‌های کروم، یک‌بار اجازه بده.</div><button type="button" class="btn sm g" data-notification-enable>فعال‌سازی اعلان کروم</button>';
 const muted=notificationMuted();return '<div class="notification-permission">اعلان‌های کروم فعال هستند؛ برای دریافت در حالت بسته، اعلان پس‌زمینه را راه‌اندازی کن.</div><button type="button" class="btn sm g" data-notification-enable>راه‌اندازی اعلان پس‌زمینه</button><button type="button" class="notification-icon-btn" data-notification-mute aria-label="'+(muted?"وصل کردن اعلان‌ها":"قطع کردن صدای اعلان‌ها")+'" title="'+(muted?"وصل کردن اعلان‌ها":"قطع کردن صدای اعلان‌ها")+'">'+notificationSpeakerIcon(muted)+'</button>';
}
function notificationBadge(n){if(n.kind==="comment_reply")return '<span class="notice-stamp info">پاسخ به کامنتت</span>';if(n.kind==="verification_rejected")return '<span class="notice-stamp rejected">رد شد</span>';if(n.kind==="verification_approved")return '<span class="notice-stamp approved">تأیید شد</span>';return n.badge_text?'<span class="notice-stamp info">'+esc(n.badge_text)+'</span>':"";}
function rejectionCopyText(name){return "سلام، من "+name+" هستم. درخواست دریافت تیک آبی من رد شده است. لطفاً دلیل رد شدن درخواست را اعلام کنید تا اگر نقصی وجود دارد، آن را برطرف کنم و دوباره درخواست بدهم.";}
async function copyNotificationRequest(){const ed=EDS.find(e=>e.id===MY_ID),value=rejectionCopyText(ed?.name||"ادیتور");try{await navigator.clipboard.writeText(value);}catch(e){const ta=document.createElement("textarea");ta.value=value;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}toast("متن درخواست کپی شد؛ می‌تونی برای @sobhan123456 در روبیکا بفرستی.");}
function renderEditorNotificationItem(n){
 const title=n.title||(n.kind==="verification_rejected"?"درخواست تیک آبی توسط مدیر رد شد":n.kind==="verification_approved"?"درخواست تیک آبی شما توسط مدیر تأیید شد":n.kind==="comment_new"?"کامنت جدید":n.kind==="comment_reply"?"پاسخ جدید به کامنتت":n.kind==="portfolio_like"?"لایک جدید":n.kind==="portfolio_dislike"?"دیس لایک جدید":"اعلان جدید");
 const copy=n.kind==="verification_rejected"?'<div class="notice-actions"><button type="button" class="btn sm g" data-notification-copy>کپی درخواست</button><a class="btn sm g" href="#/verification">رفتن به بخش تیک آبی</a></div>':"";
 const card='<div class="editor-notice"><div class="editor-notice-head"><b>'+esc(title)+'</b>'+notificationBadge(n)+'</div><div>'+esc(n.message||"")+'</div>'+copy+'<small>'+new Date(n.created_at).toLocaleString("fa-IR")+'</small></div>';
 return n.target_url?'<a href="'+esc(n.target_url)+'" class="notification-link" style="display:block">'+card+'</a>':card;
}
function showBrowserNotification(n){if(!("Notification" in window)||Notification.permission!=="granted")return;try{const note=new Notification(n.title||"اعلان جدید",{body:n.message||"",tag:"editor-notification-"+n.id,silent:notificationMuted(),renotify:false});note.onclick=()=>{window.focus();if(n.target_url)location.hash=n.target_url.replace(/^#/,"");note.close();};}catch(error){console.warn("Browser notification unavailable:",error);}}
const EDITOR_PUSH_PUBLIC_KEY="BO5ERQ-jWaC-76Oug_Exf43O6e8s7JcWfkCCcm4T_OmBkgW4p8gLaVvCLhHQCChZ0SxhUj3aGfZt16moKpBbfxc";
function pushKeyBytes(value){const pad="=".repeat((4-value.length%4)%4),raw=atob((value+pad).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(raw,c=>c.charCodeAt(0));}
async function invokeEditorPush(body){let {data,error}=await sb.auth.getSession();if(error)throw error;let session=data?.session;if(!session)throw new Error("نشست ورود پیدا نشد؛ یک‌بار خارج شو و دوباره وارد شو.");if(!session.expires_at||session.expires_at*1000<=Date.now()+120000){const refreshed=await sb.auth.refreshSession();if(refreshed.error)throw new Error("تازه‌سازی نشست ناموفق بود؛ دوباره وارد حساب شو. ("+refreshed.error.message+")");session=refreshed.data.session;}if(!session?.access_token)throw new Error("نشست ورود معتبر نیست؛ دوباره وارد حساب شو.");const result=await sb.functions.invoke("editor-web-push",{body,headers:{Authorization:"Bearer "+session.access_token}});if(result.error){let detail="";try{if(result.error.context instanceof Response)detail=await result.error.context.clone().text();}catch{}throw new Error(detail||result.error.message||"خطای ارتباط با سرور");}return result.data;}
async function syncEditorPushSubscription(){if(ROLE!=="editor"||!MY_ID||Notification.permission!=="granted")return false;if(!("serviceWorker" in navigator)||!("PushManager" in window))throw new Error("این مرورگر از اعلان پس‌زمینه پشتیبانی نمی‌کند.");const reg=await navigator.serviceWorker.register("./sw.js",{scope:"./"});let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKeyBytes(EDITOR_PUSH_PUBLIC_KEY)});await invokeEditorPush({action:"subscribe",subscription:sub.toJSON()});return true;}
async function requestEditorNotificationPermission(){if(!("Notification" in window)||Notification.permission==="denied"){toast("دسترسی اعلان مرورگر مسدود است؛ اعلان‌های سایت همچنان فعال‌اند.");return;}try{if(Notification.permission==="default"){const result=await Notification.requestPermission();if(result!=="granted"){toast("اعلان‌ها فقط داخل سایت نمایش داده می‌شوند.");return;}}await syncEditorPushSubscription();toast("اعلان‌های کروم حتی با بسته بودن سایت فعال شدند.");}catch(error){console.error("Web Push setup failed:",error);toast("راه‌اندازی اعلان پس‌زمینه ناموفق بود: "+(error.message||"خطای نامشخص"));}if($("#editorNotifications"))loadEditorNotifications(MY_ID);}
async function toggleEditorNotificationMute(){const muted=!notificationMuted();try{localStorage.setItem("ec_notifications_muted_"+MY_ID,muted?"1":"0");}catch{}try{const reg=await navigator.serviceWorker?.getRegistration("./");const sub=await reg?.pushManager?.getSubscription();if(sub){await invokeEditorPush({action:"mute",endpoint:sub.endpoint,muted});}}catch(error){console.warn("Could not sync notification mute:",error);}if($("#editorNotifications"))loadEditorNotifications(MY_ID);toast(muted?"اعلان‌های مرورگر بی‌صدا شدند.":"صدای اعلان‌های مرورگر وصل شد.");}
function startEditorNotificationRealtime(editorId){if(!editorId||ROLE!=="editor")return;if(editorNotificationChannel)sb.removeChannel(editorNotificationChannel);editorNotificationChannel=sb.channel("editor-notifications-"+editorId).on("postgres_changes",{event:"INSERT",schema:"public",table:"editor_notifications",filter:"editor_id=eq."+editorId},payload=>{const n=payload.new;if(!n||seenEditorNotifications.has(n.id))return;seenEditorNotifications.add(n.id);if("serviceWorker" in navigator){navigator.serviceWorker.ready.then(reg=>reg.pushManager.getSubscription()).then(sub=>{if(!sub)showBrowserNotification(n);}).catch(()=>showBrowserNotification(n));}else showBrowserNotification(n);if($("#editorNotifications"))loadEditorNotifications(editorId);else toast("اعلان جدید: "+(n.title||"اعلان حساب"));}).subscribe();}
async function loadEditorNotifications(editorId){
 const host=$("#editorNotificationsContent");if(!host)return;
 try{const {data,error}=await sb.from("editor_notifications").select("id,editor_id,kind,title,message,badge_text,badge_variant,target_url,created_at,is_read").eq("editor_id",editorId).order("created_at",{ascending:false}).limit(30);if(error)throw error;const items=data||[];items.forEach(n=>seenEditorNotifications.add(n.id));host.innerHTML='<div class="editor-notifications-head"><h3>اعلان‌های حساب</h3><div class="editor-notifications-actions">'+notificationPermissionMarkup()+'</div></div>'+(items.length?items.map(renderEditorNotificationItem).join(""):'<p class="notification-empty">هنوز اعلانی نداری.</p>');const unread=items.filter(n=>!n.is_read).map(n=>n.id);if(unread.length){const {error:readError}=await sb.from("editor_notifications").update({is_read:true}).in("id",unread);if(readError)console.warn("Mark notifications read:",readError.message);}}
 catch(error){host.innerHTML='<h3>اعلان‌های حساب</h3><p class="err">دریافت اعلان‌ها ناموفق بود: '+esc(error.message)+'</p>';}
}
async function loadCommentReports(){
  const panel=$("#panel");if(!panel)return;
  panel.innerHTML='<div class="card"><h3>گزارش‌های نظرات</h3><p>در حال دریافت گزارش‌ها...</p></div>';
  try{
    const {data:reports,error}=await sb.from("comment_reports").select("id,comment_id,reporter_id,reason,created_at,status").eq("status","pending").order("created_at",{ascending:false});if(error)throw error;
    const list=reports||[],commentIds=[...new Set(list.map(r=>r.comment_id))];let comments=[];
    if(commentIds.length){const {data,error:ce}=await sb.from("comments").select("id,body,editor_id,portfolio_link,author_id").in("id",commentIds);if(ce)throw ce;comments=data||[];}
    const cmap=new Map(comments.map(c=>[c.id,c]));
    panel.innerHTML='<div class="card"><h3>گزارش‌های نظرات</h3><p class="community-note">گزارش‌ها فقط برای مدیر قابل مشاهده‌اند.</p>'+(list.length?list.map(r=>{const c=cmap.get(r.comment_id);const ed=c&&EDS.find(e=>e.id===c.editor_id);return '<div class="vreq"><div class="vreq-head"><b>'+esc(ed?ed.name:"ادیتور حذف‌شده")+(c&&c.portfolio_link?" — گزارش نمونه‌کار":" — گزارش پروفایل")+'</b><small>'+new Date(r.created_at).toLocaleString("fa-IR")+'</small></div><p>'+esc(c?c.body:"این نظر حذف شده است.")+'</p><p class="community-note">دلیل گزارش: '+esc(r.reason)+'</p><div class="vreq-actions"><button class="btn sm" data-act="resolveCommentReport" data-id="'+r.id+'">بستن گزارش</button>'+(c?'<button class="btn sm dg" data-act="deleteReportedComment" data-id="'+r.id+'" data-comment-id="'+c.id+'">حذف نظر</button>':"")+'</div></div>';}).join(""):'<p class="community-note">گزارش در انتظاری وجود ندارد.</p>')+'</div>';
  }catch(error){panel.innerHTML='<div class="card"><h3>گزارش‌های نظرات</h3><p class="err">'+esc(error.message)+'</p></div>';}
}
async function loadVerificationRequests(){
  const panel=$("#panel");if(!panel)return;panel.innerHTML='<div class="card"><h3>درخواست‌های تیک آبی</h3><p>در حال دریافت...</p></div>';
  try{
    if(ROLE!=="admin")throw new Error("دسترسی مدیر لازم است.");
    const {data,error}=await sb.from("verification_requests").select("*").order("created_at",{ascending:false}).limit(100);if(error)throw error;
    const requests=data||[],count=$("#verificationCount");if(count)count.textContent="("+fa(requests.filter(x=>x.status==="pending").length)+" در انتظار)";
    panel.innerHTML='<div class="card"><h3>درخواست‌های تیک آبی</h3><p style="color:var(--mu)">برای اعطای تیک، حساب دقیق ادیتور را انتخاب کن. تأیید درخواست به‌تنهایی تیک را فعال نمی‌کند.</p><div>'+(requests.map(req=>{
      const status=req.status==="pending"?"در انتظار بررسی":req.status==="approved"?"تأیید شده":"رد شده";
      return '<article class="vreq" data-request="'+esc(req.id)+'"><div class="vreq-head"><b>'+esc(req.full_name)+' · @'+esc(req.username)+'</b><small>'+esc(status)+' · '+esc(req.request_code)+'</small></div><p>ایتا: @'+esc(req.eitaa)+' · فعالیت: '+esc(req.activity)+'</p><p><a href="'+esc(req.portfolio_url)+'" target="_blank" rel="noopener">مشاهده نمونه‌کار ↗</a></p><p>'+esc(req.details||"بدون توضیحات")+'</p><div class="vreq-actions"><select data-target-editor><option value="">انتخاب حساب ادیتور</option>'+EDS.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.name)+' · '+esc(e.id.slice(0,8))+'</option>').join("")+'</select><button class="btn sm" '+(req.status!=="pending"?"disabled":"")+' data-act="grantVerification" data-id="'+esc(req.id)+'">تأیید و اعطای تیک</button><button class="btn sm dg" '+(req.status!=="pending"?"disabled":"")+' data-act="rejectVerification" data-id="'+esc(req.id)+'">رد درخواست</button></div></article>';
    }).join("")||'<div class="empty">هنوز درخواستی ثبت نشده است.</div>')+'</div></div>';
  }catch(error){panel.innerHTML='<div class="card"><h3>خطا</h3><p class="err">'+esc(error.message)+'</p></div>';}
}

function setMenuOpen(open){const panel=$("#ecMorePanel"),toggle=$("[data-more-toggle]"),backdrop=$("#menuBackdrop");if(!panel)return;panel.classList.toggle("is-open",!!open);backdrop?.classList.toggle("show",!!open);document.body.classList.toggle("menu-open",!!open);toggle?.setAttribute("aria-expanded",String(!!open));panel.setAttribute("aria-hidden",String(!open));}


document.addEventListener("click",async ev=>{
  const button=ev.target.closest("[data-academy-review]");
  if(!button)return;
  ev.preventDefault();ev.stopPropagation();
  if(ROLE!=="admin"){toast("دسترسی مدیر لازم است.");return;}
  const card=button.closest("[data-academy-application]");
  const id=button.dataset.id,status=button.dataset.academyReview;
  if(!card||!id||!["approved","rejected"].includes(status))return;
  const note=String(card.querySelector("[data-academy-review-note]")?.value||"").trim();
  if(status==="approved"&&!confirm("این درخواست تأیید و متقاضی به مدرس آکادمی تبدیل شود؟"))return;
  if(status==="rejected"&&!confirm("این درخواست رد شود؟"))return;
  const oldText=button.textContent;button.disabled=true;button.textContent="در حال ثبت...";
  try{
    const {error}=await sb.from("academy_instructor_applications").update({
      status:status,review_note:note,reviewed_at:new Date().toISOString()
    }).eq("id",id).eq("status","pending");
    if(error)throw error;
    toast(status==="approved"?"درخواست تأیید شد و دسترسی مدرس فعال شد.":"درخواست رد شد.");
    await loadAcademyInstructorApplications();
  }catch(error){toast("ثبت تصمیم ناموفق بود: "+(error.message||"خطای نامشخص"));button.disabled=false;button.textContent=oldText;}
});

document.addEventListener("click", ev => {
  const t = ev.target;
  const moreToggle=t.closest("[data-more-toggle]");if(moreToggle){setMenuOpen(!$("#ecMorePanel")?.classList.contains("is-open"));return;}
  if(t.closest("[data-menu-close]")){setMenuOpen(false);return;}
  const navLink=t.closest("#nav a");if(navLink){setMenuOpen(false);}
  const deleteOpen = t.closest("[data-pf-delete-open]");
  if (deleteOpen) { ev.preventDefault(); ev.stopPropagation(); openPortfolioDelete(deleteOpen.dataset.pfDeleteOpen); return; }
  const pfControl = t.closest("[data-pf-step], [data-pf-go]");
  if (pfControl) {
    ev.preventDefault();
    ev.stopPropagation();
    const slider = pfControl.closest("[data-pf-slider]");
    if (slider) {
      const slides = [...slider.querySelectorAll("[data-pf-slide]")];
      const current = slides.findIndex(x => x.classList.contains("active"));
      const requested = pfControl.hasAttribute("data-pf-go") ? Number(pfControl.dataset.pfGo) : current + Number(pfControl.dataset.pfStep);
      const next = (requested + slides.length) % slides.length;
      slides.forEach((slide,k) => slide.classList.toggle("active", k === next));
      slider.querySelectorAll(".pf-dot").forEach((dot,k) => dot.classList.toggle("active", k === next));
      const counter = slider.querySelector("[data-pf-current]");
      if (counter) counter.textContent = fa(next + 1);
    }
    return;
  }
  const voteButton=t.closest("[data-portfolio-vote]");
  if(voteButton){ev.preventDefault();ev.stopPropagation();handlePortfolioVote(voteButton).catch(e=>toast(e.message));return;}
  const reply=t.closest("[data-comment-reply]");
  if(reply){
    ev.preventDefault();ev.stopPropagation();if(!ROLE){location.hash="#/account";return;}
    const item=reply.closest("[data-comment-item]");
    if(!item.querySelector(".comment-reply-form"))item.insertAdjacentHTML("beforeend", '<div class="comment-reply-form"><textarea maxlength="2000" placeholder="پاسخت رو بنویس..."></textarea><button class="btn sm" data-comment-send data-editor-id="'+esc(item.dataset.editorId)+'" data-portfolio-link="'+esc(item.dataset.portfolioLink||"")+'" data-parent-id="'+reply.dataset.commentReply+'">ارسال پاسخ</button></div>');
    return;
  }
  const notificationEnable=t.closest("[data-notification-enable]");
  if(notificationEnable){ev.preventDefault();requestEditorNotificationPermission();return;}
  const notificationMute=t.closest("[data-notification-mute]");
  if(notificationMute){ev.preventDefault();toggleEditorNotificationMute();return;}
  const notificationCopy=t.closest("[data-notification-copy]");
  if(notificationCopy){ev.preventDefault();ev.stopPropagation();copyNotificationRequest();return;}
  const sendCommentBtn=t.closest("[data-comment-send]");
  if(sendCommentBtn){ev.preventDefault();ev.stopPropagation();submitComment(sendCommentBtn).catch(e=>toast(e.message));return;}
  const report=t.closest("[data-comment-report]");
  if(report){
    ev.preventDefault();ev.stopPropagation();if(!ROLE){location.hash="#/account";return;}
    const reason=prompt("دلیل گزارش این نظر را بنویس:");if(!reason||reason.trim().length<3)return;
    sb.from("comment_reports").insert({comment_id:report.dataset.commentReport,reporter_id:MY_ID,reason:reason.trim()}).then(({error})=>toast(error?(error.code==="23505"?"این نظر را قبلاً گزارش کرده‌ای.":error.message):"گزارش برای بررسی مدیر ثبت شد."));
    return;
  }
  const sw = t.closest("[data-sw]");
  if (sw) { FCOLOR = sw.dataset.sw; $$("#sw [data-sw]").forEach(b => b.classList.toggle("on", b === sw)); return; }
  const adm = t.closest("[data-admin-edit]");
  if (adm) { ev.stopPropagation(); location.hash = "#/admin/edit/" + encodeURIComponent(adm.dataset.adminEdit); return; }
  const lbOpen = t.closest("[data-leaderboard]");
  if (lbOpen) { ev.preventDefault(); openLeaderboard(lbOpen.dataset.leaderboard); return; }
  const lbCategory = t.closest("[data-lb-category]");
  if (lbCategory) { ACTIVE_LEADERBOARD_CATEGORY = lbCategory.dataset.lbCategory; renderLeaderboardAdmin(ACTIVE_LEADERBOARD_CATEGORY); return; }
  const tab = t.closest("[data-tab]");
  if (tab) { location.hash = "#/admin/" + tab.dataset.tab; return; }
  if (t.id === "mdl" || t.closest("button[data-lb-close],a[data-lb-close]")) return closeModal();
  const accountToggle=t.closest("[data-account-switcher-toggle]");
  if(accountToggle){ev.preventDefault();ev.stopPropagation();toggleAccountSwitcher().catch(error=>toast("فهرست حساب‌ها بارگذاری نشد: "+error.message));return;}
  const accountDetails=t.closest("[data-account-details-role]");
  if(accountDetails){
    ev.preventDefault();ev.stopPropagation();
    const menu=$("#accountSwitcherMenu"),slot=accountDetails.dataset.accountDetailsRole;
    const panel=menu&&menu.querySelector('[data-account-details-panel="'+slot+'"]');
    const open=!!panel&&panel.hidden;
    menu?.querySelectorAll("[data-account-details-panel]").forEach(item=>{item.hidden=true;});
    menu?.querySelectorAll("[data-account-details-role]").forEach(item=>item.setAttribute("aria-expanded","false"));
    if(panel&&open){panel.hidden=false;accountDetails.setAttribute("aria-expanded","true");}
    return;
  }
  const refreshDevices=t.closest("[data-account-device-refresh-role]");
  if(refreshDevices){ev.preventDefault();ev.stopPropagation();refreshAccountDeviceHistory(refreshDevices.dataset.accountDeviceRefreshRole,refreshDevices).catch(error=>toast("تازه‌سازی دستگاه‌ها ناموفق بود: "+error.message));return;}
  const renameDevice=t.closest("[data-account-device-rename-role]");
  if(renameDevice){ev.preventDefault();ev.stopPropagation();renameAccountDevice(renameDevice.dataset.accountDeviceRenameRole,renameDevice.dataset.accountDeviceId).catch(error=>toast("نام دستگاه ذخیره نشد: "+error.message));return;}
  const accountSignout=t.closest("[data-account-signout-role]");
  if(accountSignout){ev.preventDefault();ev.stopPropagation();signOutAccountSlot(accountSignout.dataset.accountSignoutRole).catch(error=>toast("خروج ناموفق بود: "+error.message));return;}
  const accountSwitch=t.closest("[data-account-switch-role]");
  if(accountSwitch){ev.preventDefault();ev.stopPropagation();const nextRole=accountSwitch.dataset.accountSwitchRole;if(nextRole!==ACTIVE_AUTH_ROLE)setActiveAuthRole(nextRole,true);else{$("#accountSwitcherMenu")?.remove();$("[data-account-switcher-toggle]")?.setAttribute("aria-expanded","false");}return;}
  if(!t.closest("#navUserSlot")&&$("#accountSwitcherMenu")){$("#accountSwitcherMenu").remove();const trigger=$("[data-account-switcher-toggle]");if(trigger)trigger.setAttribute("aria-expanded","false");}
  const act = t.closest("[data-act]");
  if (act) { ev.preventDefault(); return runAction(act.dataset.act, act); }
  const go = t.closest("[data-go]");
  if (go) { location.hash = go.dataset.go; return; }
});
document.addEventListener("click",ev=>{
  const start=ev.target.closest("[data-order-offer-start]");
  if(start){ev.preventDefault();ev.stopPropagation();openEditorOrderOfferForm(start);return;}
  // Only an actual backdrop click or an explicit close button closes the modal.
  // Do not match the modal wrapper for clicks on its inner action buttons.
  const closeBackdrop=ev.target.matches(".order-offer-modal[data-order-offer-close]");
  const closeButton=ev.target.closest("button[data-order-offer-close]");
  if(closeBackdrop||closeButton){
    ev.preventDefault();
    $("#layer").innerHTML="";
    return;
  }
  const view=ev.target.closest("[data-order-offer-view]");
  if(view){ev.preventDefault();ev.stopPropagation();(async()=>{
    const {error:readError}=await sb.from("employer_notifications").update({is_read:true}).eq("employer_id",MY_ID).eq("offer_id",view.dataset.orderOfferView);
    if(readError)throw readError;
    const {data:linkedOffer,error:offerError}=await sb.from("employer_order_offers").select("request_id").eq("id",view.dataset.orderOfferView).eq("employer_id",MY_ID).single();
    if(offerError)throw offerError;
    await loadEmployerOrderNotifications();
    await openEmployerRequestOffers(linkedOffer.request_id);
  })().catch(error=>toast(error.message));return;}
  const deleteRequest=ev.target.closest("[data-employer-request-delete]");
  if(deleteRequest){ev.preventDefault();ev.stopPropagation();deleteEmployerRequest(deleteRequest).catch(error=>toast(error.message));return;}
  const requestOffers=ev.target.closest("[data-employer-request-offers]");
  if(requestOffers){ev.preventDefault();ev.stopPropagation();openEmployerRequestOffers(requestOffers.dataset.employerRequestOffers).catch(error=>toast(error.message));return;}
  const decision=ev.target.closest("[data-order-offer-decision]");
  if(decision){ev.preventDefault();ev.stopPropagation();decideEmployerOrderOffer(decision).catch(error=>toast(error.message));return;}
});
document.addEventListener("submit",ev=>{
  if(ev.target.id==="editorOrderOfferForm"){
    ev.preventDefault();
    submitEditorOrderOffer(ev.target).catch(error=>{
      const box=$("#orderOfferError");if(box)box.textContent=error.message||"ارسال پیشنهاد ناموفق بود.";
      const button=ev.target.querySelector("[type=submit]");if(button){button.disabled=false;button.textContent="ارسال پیشنهاد به کارفرما";}
    });
  }
});

document.addEventListener("keydown", ev => {
  if (ev.key === "Escape") { closeModal(); setMenuOpen(false); $("#accountSwitcherMenu")?.remove(); $("[data-account-switcher-toggle]")?.setAttribute("aria-expanded","false"); }
  if (ev.key === "Enter" && ev.target.id === "pw") runAction("login");
  if (ev.key === "Enter" && ev.target.id === "edpass") runAction("editorLogin", document.querySelector('[data-act="editorLogin"]'));
  if (ev.key === "Enter" && ev.target.classList && ev.target.classList.contains("erow")) location.hash = ev.target.dataset.go;
});
let searchRenderTimer = 0;
document.addEventListener("input", ev => {
  if (ev.target.id === "q") {
    FILTER.q = ev.target.value;
    clearTimeout(searchRenderTimer);
    searchRenderTimer = setTimeout(renderDirectory, 100);
  }
});
document.addEventListener("change", ev => {
  if (ev.target.id === "directoryProfession") { FILTER.profession = ev.target.value; renderList(); }
  if (ev.target.id === "directorySort") { DIRECTORY_SORT = ev.target.value || "newest"; renderDirectory(); }
  if (ev.target.id === "p_upload") uploadEditorPortfolio(ev.target);
  if (ev.target.id === "avatar_upload") uploadEditorAvatar(ev.target);
  if (ev.target.matches("[data-profession-choice]")) { const picker=ev.target.closest(".profession-picker"); const checked=picker.querySelectorAll("[data-profession-choice]:checked").length; if(checked>4){ev.target.checked=false;toast("حداکثر ۴ حرفه می‌توانی انتخاب کنی.");} syncProfessionPicker(picker); }
});

async function runAction(name, btn){
  try {
    if(name==="savePortfolioDescription"){await savePortfolioDescription(btn);return;}
    if(name==="addPortfolioLink"){
      if(ROLE!=="editor"||!MY_ID)throw new Error("فقط ادیتور می‌تواند نمونه‌کار اضافه کند.");
      const titleInput=$("#p_pf_link_title"),urlInput=$("#p_pf_link_url"),field=$("#p_pf");
      const title=String(titleInput?.value||"").trim(),rawUrl=String(urlInput?.value||"").trim();
      if(!title)throw new Error("عنوان نمونه‌کار را وارد کن.");
      let parsed;try{parsed=new URL(rawUrl);}catch{throw new Error("لینک معتبر وارد کن.");}
      if(!["http:","https:"].includes(parsed.protocol))throw new Error("لینک باید با http یا https شروع شود.");
      if(!field)throw new Error("فهرست نمونه‌کارها پیدا نشد.");
      field.value=[field.value.trim(),[title,parsed.href].join(" | ")].filter(Boolean).join("\n");
      titleInput.value="";urlInput.value="";
      toast("لینک به فهرست نمونه‌کارها اضافه شد؛ برای ثبت نهایی ذخیره تغییرات را بزن.");return;
    }

    if(name==="approveEmployerApplication"){
      if(ROLE!=="admin")throw new Error("فقط مدیر می‌تواند درخواست کارفرما را تأیید کند.");
      const card=btn.closest("[data-employer-application]");
      const {data:application,error:appError}=await sb.from("membership_applications").select("*").eq("id",btn.dataset.id).single();
      if(appError)throw appError;
      if(application.member_type!=="employer")throw new Error("این درخواست مربوط به کارفرما نیست.");
      if(application.status==="rejected")throw new Error("درخواست ردشده قابل تأیید نیست.");
      if(application.status==="approved"&&application.employer_id){toast("این کارفرما قبلاً تأیید شده است.");await loadEmployerApplications();return;}
      const email=String(application.email||"").trim().toLowerCase();
      if(!email||!email.includes("@")||!email.includes("."))throw new Error("ایمیل معتبر برای این درخواست ثبت نشده است.");
      const adminNote=String(card?.querySelector("[data-employer-note]")?.value||"").trim();
      if(!confirm("درخواست «"+(application.employer_display_name||application.full_name)+"» تأیید و پروفایل کارفرما در سایت منتشر شود؟"))return;
      btn.disabled=true;btn.textContent="در حال تأیید...";
      const body={action:"create",email,name:application.full_name,applicationId:application.id,adminNote};
      const {data:created,error:createError}=await sb.functions.invoke("manage-editors",{body});
      if(createError)throw createError;
      if(!created?.success)throw new Error(created?.error||"تأیید و ساخت پروفایل کارفرما ناموفق بود.");
      await loadEmployers();
      renderNav();
      toast("درخواست تأیید شد؛ پروفایل کارفرما اکنون در سایت نمایش داده می‌شود.");
      await loadEmployerApplications();
      return;
    }
    if(name==="rejectEmployerApplication"){
      if(ROLE!=="admin")throw new Error("فقط مدیر می‌تواند درخواست کارفرما را رد کند.");
      const card=btn.closest("[data-employer-application]");
      const adminNote=String(card?.querySelector("[data-employer-note]")?.value||"").trim();
      const {data:application,error:appError}=await sb.from("membership_applications").select("id,member_type,status").eq("id",btn.dataset.id).single();
      if(appError)throw appError;
      if(application.member_type!=="employer")throw new Error("این درخواست مربوط به کارفرما نیست.");
      if(application.status==="approved")throw new Error("کارفرمای تأییدشده از این بخش قابل رد کردن نیست.");
      if(!confirm("این درخواست کارفرمایی رد شود؟"))return;
      const {data:rejected,error:rejectError}=await sb.functions.invoke("manage-editors",{
        body:{action:"rejectEmployerApplication",applicationId:btn.dataset.id,adminNote}
      });
      if(rejectError)throw rejectError;
      if(!rejected?.success)throw new Error(rejected?.error||"رد درخواست ناموفق بود.");
      toast("درخواست کارفرما رد شد؛ رمز امن موقت هم حذف شد.");
      renderNav();
      await loadEmployerApplications();
      return;
    }

    if(name==="membershipStatus"){
      if(ROLE!=="admin")throw new Error("فقط مدیر دسترسی دارد.");
      const card=btn.closest("[data-membership]"),status=card?.querySelector("[data-membership-status]")?.value;
      const allowed=["pending","contact_requested","portfolio_requested","reviewing","approved","rejected"];
      if(!allowed.includes(status))throw new Error("وضعیت نامعتبر است.");
      const note=card.querySelector("[data-membership-note]")?.value||"";
      const membershipLevel=card.querySelector("[data-membership-level]")?.value||"beginner";
      if(!["beginner","professional"].includes(membershipLevel))throw new Error("سطح عضویت نامعتبر است.");
      if(status==="approved"){
        const {data:application,error:appError}=await sb.from("membership_applications").select("*").eq("id",btn.dataset.id).single();
        if(appError)throw appError;
        const email=String(card.querySelector("[data-membership-email]")?.value||application.email||"").trim().toLowerCase();
        if(!email||!email.includes("@")||!email.includes("."))throw new Error("ایمیل معتبر متقاضی لازم است.");
        if(application.auth_user_id&&email!==String(application.email||"").toLowerCase())throw new Error("ایمیل درخواست با حساب ورود ساخته‌شده مطابقت ندارد.");
        const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
        const random=new Uint32Array(24);crypto.getRandomValues(random);
        const legacyPassword=Array.from(random,n=>chars[n%chars.length]).join("");
        const editorData={username:application.username||"",membership_level:membershipLevel,professions:Array.isArray(application.professions)?application.professions:[],gender:application.gender||"male",avatar_url:application.avatar_url||"",avatar_emoji:application.avatar_emoji||"",city:application.city||"",role:application.activity||"",phone:application.phone||"",rubika:application.rubika||"",bio:application.details||"",short:(application.details||"").slice(0,180),portfolio:[...(application.portfolio_url?[{title:"نمونه‌کار لینک‌شده",link:application.portfolio_url}]:[]),...(application.portfolio_file_url?[{title:"فایل نمونه‌کار",link:application.portfolio_file_url}]:[])]};
        const body={action:"create",email,name:application.full_name,editorData,applicationId:application.id,adminNote:note};
        if(application.auth_user_id)body.pendingAuthUserId=application.auth_user_id;else body.password=legacyPassword;
        const {data:created,error:createError}=await sb.functions.invoke("manage-editors",{body});
        if(createError)throw createError;
        if(!created?.success)throw new Error(created?.error||"ساخت حساب ادیتور ناموفق بود.");
        toast(created.alreadyCreated?"حساب قبلی به درخواست متصل شد.":"درخواست تأیید شد؛ پروفایل ادیتور ساخته و حساب ورود فعال شد.");
        await load();renderNav();loadMembershipApplications();return;
      }
      const {error}=await sb.from("membership_applications").update({status,admin_note:note,reviewed_at:new Date().toISOString()}).eq("id",btn.dataset.id);
      if(error)throw error;toast("وضعیت درخواست ذخیره شد.");loadMembershipApplications();return;
    }
    if(name==="dismissMembership"){
      if(ROLE!=="admin")throw new Error("فقط مدیر دسترسی دارد.");
      const card=btn.closest("[data-membership]");
      if(card?.querySelector("[data-membership-status]")?.value!=="rejected")throw new Error("فقط درخواست ردشده را می‌توان از فهرست پنهان کرد.");
      if(!confirm("این درخواست از فهرست مدیریت پنهان شود؟ اطلاعات آن در پایگاه داده باقی می‌ماند."))return;
      const {error}=await sb.from("membership_applications").update({dismissed:true}).eq("id",btn.dataset.id);
      if(error)throw error;toast("درخواست از فهرست پنهان شد.");loadMembershipApplications();return;
    }
    if(name==="resolveCommentReport"){if(ROLE!=="admin")throw new Error("فقط مدیر دسترسی دارد.");const {error}=await sb.from("comment_reports").update({status:"reviewed"}).eq("id",btn.dataset.id);if(error)throw error;toast("گزارش بررسی شد.");loadCommentReports();return;}
    if(name==="deleteReportedComment"){if(ROLE!=="admin")throw new Error("فقط مدیر دسترسی دارد.");if(!confirm("این نظر و پاسخ‌هایش حذف شوند؟"))return;const {error}=await sb.from("comments").delete().eq("id",btn.dataset.commentId);if(error)throw error;toast("نظر حذف شد.");loadCommentReports();return;}
    if(name==="communityGoogleLogin"){await signInCommunityWithGoogle();return;}
    if(name==="communityLogout"){const {error}=await authClients.community.auth.signOut({scope:"local"});if(error)throw error;try{localStorage.removeItem(AUTH_ACTIVE_KEY);}catch{}location.reload();return;}
    if(name==="employerLogout"){const {error}=await authClients.employer.auth.signOut({scope:"local"});if(error)throw error;try{localStorage.removeItem(AUTH_ACTIVE_KEY);}catch{}location.reload();return;}
    if (name === "login") {
      await api("POST", "/api/login", {email: $("#adminemail").value, password: $("#pw").value});
      location.reload(); return;
    }
    if (name === "logout") {
      await api("POST", "/api/logout");
      try{localStorage.removeItem(AUTH_ACTIVE_KEY);}catch{}
      location.reload(); return;
    }
    if (name === "editorLogin") {
      const id = btn.dataset.id || (btn.dataset && btn.dataset.id);
      await api("POST", "/api/editor-login", {email: $("#edemail").value, password: $("#edpass").value, expectedId:id});
      location.reload(); return;
    }
    if (name === "editorLogout") {
      if(editorNotificationChannel){sb.removeChannel(editorNotificationChannel);editorNotificationChannel=null;}
      await api("POST", "/api/logout");
      try{localStorage.removeItem(AUTH_ACTIVE_KEY);}catch{}
      location.reload(); return;
    }

    if(name==="grantVerification"){
      if(ROLE!=="admin")throw new Error("فقط مدیر می‌تواند تیک آبی بدهد.");
      const card=btn.closest("[data-request]"),target=card?.querySelector("[data-target-editor]")?.value;if(!target)throw new Error("اول حساب ادیتور را انتخاب کن.");
      const editor=EDS.find(x=>x.id===target);if(!editor)throw new Error("حساب انتخاب‌شده پیدا نشد.");
      const {data:req,error:qe}=await sb.from("verification_requests").select("id,username,status").eq("id",btn.dataset.id).single();if(qe)throw qe;
      if(req.status!=="pending")throw new Error("این درخواست قبلاً بررسی شده است.");
      if(String(editor.name).trim().toLowerCase()!==String(req.username).trim().toLowerCase())throw new Error("حساب انتخاب‌شده با نام کاربری ثبت‌شده در درخواست یکی نیست.");
      if(!Array.isArray(editor.portfolio)||editor.portfolio.length<6)throw new Error("این ادیتور هنوز حداقل ۶ نمونه‌کار ندارد؛ امکان تأیید تیک آبی نیست.");
      const {error:ee}=await sb.from("editors").update({is_verified:true}).eq("id",target);if(ee)throw ee;
      const {data:updated,error:re}=await sb.from("verification_requests").update({status:"approved",reviewed_at:new Date().toISOString()}).eq("id",btn.dataset.id).eq("status","pending").select("id").maybeSingle();if(re)throw re;if(!updated)throw new Error("وضعیت درخواست تغییر نکرد؛ احتمالاً قبلاً بررسی شده است.");
      const {error:ne}=await sb.from("editor_notifications").insert({editor_id:target,kind:"verification_approved",title:"درخواست تیک آبی شما توسط مدیر تأیید شد",message:"کاربر عزیز "+editor.name+"؛ درخواست تیک آبی شما توسط مدیر سایت تأیید شد. تبریک 🎉 شما از این به بعد دارای نشان تأیید (تیک آبی) هستید.",badge_text:"تأیید شد",badge_variant:"success",target_url:"#/editor/"+target});if(ne)throw ne;
      editor.is_verified=true;toast("درخواست تأیید شد و اعلان برای ادیتور ارسال شد.");setTab("verification");return;
    }
    if(name==="rejectVerification"){
      if(ROLE!=="admin")throw new Error("فقط مدیر می‌تواند درخواست را بررسی کند.");
      const {data:req,error:qe}=await sb.from("verification_requests").select("id,username,status").eq("id",btn.dataset.id).single();if(qe)throw qe;
      if(req.status!=="pending")throw new Error("این درخواست قبلاً بررسی شده است.");
      const editor=EDS.find(x=>String(x.name||"").trim().toLowerCase()===String(req.username||"").trim().toLowerCase());if(!editor)throw new Error("حساب ادیتور مرتبط با این درخواست پیدا نشد.");
      const {data:updated,error}=await sb.from("verification_requests").update({status:"rejected",reviewed_at:new Date().toISOString()}).eq("id",btn.dataset.id).eq("status","pending").select("id").maybeSingle();if(error)throw error;if(!updated)throw new Error("درخواست رد نشد؛ وضعیت آن تغییر نکرد.");
      const {error:ne}=await sb.from("editor_notifications").insert({editor_id:editor.id,kind:"verification_rejected",title:"درخواست تیک آبی توسط مدیر رد شد",message:"کاربر عزیز "+editor.name+"؛ درخواست تیک آبی شما توسط مدیر سایت رد شد. شما می‌توانید برای درخواست دوباره به بخش تیک آبی رفته و درخواست جدید ثبت کنید، یا متن درخواست را کپی کنید و در روبیکا به آیدی @sobhan123456 بفرستید.",badge_text:"رد شد",badge_variant:"danger",target_url:"#/editor/"+editor.id});if(ne)throw ne;
      toast("درخواست رد شد و اعلان قرمز برای ادیتور ارسال شد.");setTab("verification");return;
    }
    if (name === "closePortfolioDelete") { closeModal(); return; }
    if (name === "saveAvatarEmoji") {
      if(ROLE!=="editor"||MY_ID!==btn.dataset.id)throw new Error("فقط صاحب پروفایل می‌تواند ایموجی را تغییر دهد.");
      const emoji=String($("#p_avatar_emoji")?.value||"").trim();
      if([...emoji].length>8)throw new Error("ایموجی پروفایل حداکثر ۸ نویسه باشد.");
      const editor=EDS.find(x=>x.id===MY_ID);if(!editor)throw new Error("پروفایل ادیتور پیدا نشد.");
      const oldAvatar=editor.avatar_url||"";
      const {data,error}=await sb.from("editors").update({avatar_emoji:emoji,avatar_url:emoji?"":oldAvatar}).eq("id",MY_ID).select("id").maybeSingle();
      if(error)throw error;if(!data)throw new Error("ذخیره انجام نشد؛ دسترسی ویرایش پروفایل را بررسی کن.");
      editor.avatar_emoji=emoji;editor.avatar_url=emoji?"":oldAvatar;
      if(emoji&&oldAvatar.includes("/storage/v1/object/public/portfolio-files/")){
        const oldPath=decodeURIComponent(oldAvatar.split("/storage/v1/object/public/portfolio-files/")[1].split(/[?#]/)[0]);
        if(oldPath.startsWith(MY_ID+"/avatar/"))await sb.storage.from("portfolio-files").remove([oldPath]);
      }
      toast(emoji?"ایموجی پروفایل ذخیره شد.":"ایموجی پاک شد؛ عکس یا آواتار پیش‌فرض نمایش داده می‌شود.");
      renderEditor(MY_ID);return;
    }
    if (name === "deletePortfolioConfirm") {
      const id = btn.dataset.id;
      if (ROLE !== "editor" || MY_ID !== id) throw new Error("اجازه‌ی حذف این نمونه‌کار را نداری.");
      const choice = document.querySelector('input[name="pf-delete-choice"]:checked');
      if (!choice) throw new Error("اول یک نمونه‌کار انتخاب کن.");
      const editor = EDS.find(x => x.id === id);
      const selected = editor && editor.portfolio[Number(choice.value)];
      if (!selected) throw new Error("نمونه‌کار پیدا نشد.");
      if (!confirm("نمونه‌کار «" + selected.title + "» حذف شود؟")) return;
      const link = String(selected.link || "");
      const marker = "/storage/v1/object/public/portfolio-files/";
      const at = link.indexOf(marker);
      let storagePath = "";
      if (at >= 0) {
        storagePath = decodeURIComponent(link.slice(at + marker.length).split(/[?#]/)[0]);
        const ownedCurrentPath = storagePath.startsWith(id + "/");
        const ownedLegacyPath = storagePath.startsWith("applications/" + id + "/portfolio/");
        if (!ownedCurrentPath && !ownedLegacyPath) throw new Error("مسیر فایل متعلق به این حساب نیست؛ حذف لغو شد.");
      }
      const portfolio = editor.portfolio.filter((_,i) => i !== Number(choice.value));
      const {data:updated,error:updateError} = await sb.from("editors").update({portfolio}).eq("id", id).select("id").maybeSingle();
      if (updateError) throw updateError;
      if (!updated) throw new Error("نمونه‌کار از پروفایل حذف نشد؛ دسترسی ویرایش را بررسی کن.");
      editor.portfolio = portfolio;
      closeModal(); renderEditor(id);
      if(storagePath){
        const {error:removeError}=await sb.storage.from("portfolio-files").remove([storagePath]);
        if(removeError)toast("نمونه‌کار از پروفایل حذف شد، اما پاک‌سازی فایل ذخیره‌شده ناموفق بود.");
        else toast("نمونه‌کار و فایل آن حذف شدند.");
      }else toast("نمونه‌کار حذف شد.");
      return;
    }
    if (name === "saveOwn") {
      const id = btn.dataset.id;
      await api("PUT", "/api/editors/" + encodeURIComponent(id), {
        role: $("#p_role").value, city: $("#p_city").value, short: $("#p_short").value, bio: $("#p_bio").value,
        availability: $("#p_avail").value, email: $("#p_email").value, phone: $("#p_phone").value, rubika: $("#p_rubika").value, insta: $("#p_insta").value,
        projects: $("#p_projects").value, skills: $("#p_skills").value, portfolio: $("#p_pf").value,
        ...(ROLE === "admin" ? {professions:readProfessionSelection($("#epanel"))} : {})
      });
      await load(); renderEditor(id); toast(T("editorSaved")); return;
    }
    if (name === "savecfg") {
      const r = await api("PUT", "/api/config", DRAFT);
      CFG = r.config; CFG.ui = Object.assign({}, UI_DEFAULT, CFG.ui || {});
      DRAFT = clone(CFG); DIRTY = false;
      applyTheme(); markState(); if (activeTab() === "leaderboard") setTab("leaderboard"); toast(T("toastSaved")); return;
    }
    if (name === "reset") {
      if (!confirm(T("resetConfirm"))) return;
      const r = await api("POST", "/api/config/reset");
      CFG = r.config; CFG.ui = Object.assign({}, UI_DEFAULT, CFG.ui || {});
      DRAFT = clone(CFG); DIRTY = false;
      applyTheme(); setTab(activeTab()); toast(T("toastReset")); return;
    }
    if (name === "saveRow") {
      const row = btn.closest(".arow");
      await api("PUT", "/api/editors/" + encodeURIComponent(btn.dataset.id), {
        name: row.querySelector('[data-f="name"]').value, role: row.querySelector('[data-f="role"]').value,
        professions:readProfessionSelection(row)
      });
      await load(); renderNav(); setTab("editors"); toast(T("toastRowSaved")); return;
    }
    if (name === "full") { openEditor(btn.dataset.id); return; }
    if (name === "addEd") { openEditor(null); return; }
    if (name === "closeModal") { closeModal(); return; }
    if (name === "del") {
      const e = EDS.find(x => x.id === btn.dataset.id);
      if (!e || !confirm("«" + e.name + "» " + T("deleteConfirm"))) return;
      await api("DELETE", "/api/editors/" + encodeURIComponent(e.id));
      await load(); setTab("editors"); toast(T("toastDeleted")); return;
    }
    if (name === "saveEd") {
      const id = btn.dataset.id;
      const body = {
        name: $("#f_name").value, role: $("#f_role").value, short: $("#f_short").value, bio: $("#f_bio").value,
        exp: $("#f_exp").value, projects: $("#f_projects").value, email: $("#f_email").value, insta: $("#f_insta").value,
        city: $("#f_city").value, availability: $("#f_avail").value, skills: $("#f_skills").value,
        testimonial: $("#f_testi").value, portfolio: $("#f_pf").value, color: FCOLOR, password: $("#f_pass").value, loginEmail: $("#f_login_email")?.value || ""
      };
      if (!body.name.trim()) { $("#ferr").textContent = T("nameRequired"); return; }
      if (id) await api("PUT", "/api/editors/" + encodeURIComponent(id), body);
      else await api("POST", "/api/editors", body);
      closeModal(); await load(); renderNav();
      if (VIEW === "admin") setTab("editors");
      else if (VIEW === "editor") renderEditor(id || location.hash.replace("#/editor/", ""));
      toast(id ? T("toastEdSaved") : T("toastEdAdded"));
      return;
    }
  } catch (err) {
    const target = $("#cu_error") || $("#lerr") || $("#ferr") || $("#eerr") || $("#perr");
    if (target) target.textContent = err.message; else toast(err.message);
  }
}

/* ==================================================
   افکت سبک نمایش محتوا هنگام اسکرول
   ================================================== */
(function initScrollReveal(){
  const selector = [
    "#app h1","#app h2","#app h3","#app h4","#app p",
    "#app .eyebrow","#app .stat","#app .stats","#app .box","#app .card",
    "#app .about > *","#app .grid2 > *","#app .erow","#app .srow",
    "#app .step","#app .tcard","#app details.q","#app .cta",
    "#app .ph","#app .blk","#app .pf","#app .pn","#app .arr-h",
    "#app .arow","#app .pill","#app .chip",
    "footer .fg > div","footer .copy"
  ].join(",");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle("is-visible", entry.isIntersecting);
    });
  }, { threshold: 0, rootMargin: "-6% 0px -6% 0px" });

  function scan(root){
    if (!root || root.nodeType !== 1) return;
    if (root.matches(selector) && !root.hasAttribute("data-scroll-reveal")) {
      root.setAttribute("data-scroll-reveal", "");
      revealObserver.observe(root);
    }
    root.querySelectorAll(selector).forEach(el => {
      if (el.hasAttribute("data-scroll-reveal")) return;
      el.setAttribute("data-scroll-reveal", "");
      revealObserver.observe(el);
    });
  }

  scan(document.querySelector("#app"));
  scan(document.querySelector("footer"));
  const appRoot = document.querySelector("#app");
  if (appRoot) new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType === 1) scan(node);
    }));
  }).observe(appRoot, { childList:true, subtree:true });
})();

/* ==================================================
   مسیریابی
   ================================================== */
async function route(){
  setMenuOpen(false);
  const h = location.hash || "#/";
  if(ROLE==="admin"){const refreshBadge=(type,selector)=>sb.from("membership_applications").select("id",{count:"exact",head:true}).eq("member_type",type).eq("status","pending").then(({count,error})=>{const badge=$(selector);if(badge&&!error)badge.textContent=count?"("+fa(count)+")":"";});refreshBadge("editor","#membershipMenuCount");refreshBadge("employer","#employerMenuCount");}
  if (h.startsWith("#/admin")) {
    if (ROLE !== "admin") await checkSession();
    if (ROLE !== "admin") { renderLogin(); return; }
    const editMatch = h.match(/^#\/admin\/edit\/(.+)$/);
    if (editMatch) { openEditor(decodeURIComponent(editMatch[1])); return; }
    const tabMatch = h.match(/^#\/admin\/(editors|content|look|members|employer-requests|academy-instructors|employers|verification|reports|leaderboard)$/);
    const tabName = tabMatch ? tabMatch[1] : "editors";
    if (VIEW !== "admin") renderAdmin(tabName); else setTab(tabName);
    return;
  }
  const joinMatch = h.match(/^#\/join(?:\/(editor|employer))?$/);
  if (joinMatch) { renderMembershipForm(joinMatch[1] || "editor"); return; }
  if (h === "#/employer-panel") { if(ROLE==="employer") await renderEmployerDashboard(); else { location.hash="#/#editors"; return; } return; }
  if (h === "#/verification") { renderVerificationForm(); return; }
  if (h === "#/account") { renderCommunityAuth(); return; }
  if (h.startsWith("#/editor/")) { renderEditor(decodeURIComponent(h.slice(9))); return; }
  if (h.startsWith("#/employer/")) { if(!EMPLOYERS.length)await loadEmployers(); renderEmployer(decodeURIComponent(h.slice(11))); return; }
  if (VIEW !== "home") renderHome();
  const m = h.match(/#([a-z]+)$/);
  requestAnimationFrame(() => {
    const target = m && document.getElementById(m[1]);
    if (target) target.scrollIntoView({behavior: "smooth", block: "start"});
    else if (!m) window.scrollTo({top: 0, behavior: "smooth"});
  });
}
addEventListener("hashchange", route);

let raf = false;
addEventListener("scroll", () => {
  if (raf) return; raf = true;
  requestAnimationFrame(() => {
    const d = document.documentElement, max = d.scrollHeight - d.clientHeight || 1;
    $("#pbar").style.transform = `scaleX(${d.scrollTop / max})`;
    if (VIEW === "home") {
      let cur = "";
      SECS.forEach(k => { const s = document.getElementById(k); if (s && s.getBoundingClientRect().top < innerHeight * .35) cur = k; });
      $$("#nav [data-sec]").forEach(a => a.classList.toggle("on", a.dataset.sec === cur));
    }
    raf = false;
  });
}, {passive: true});

/* ==================================================
   شروع
   ================================================== */
(async function init(){
  // رندر فوری نسخه‌ی پایه؛ منتظر پاسخ API نمی‌مانیم تا صفحه از حالت خالی نپرد.
  CFG = clone(FALLBACK_CFG);
  CFG.ui = Object.assign({}, UI_DEFAULT, CFG.ui || {});
  CFG.customFonts = Array.isArray(CFG.customFonts) ? CFG.customFonts : [];
  applyTheme();
  const initialHash = location.hash || "";
  const isHomeRoute = !initialHash || initialHash === "#/" || initialHash.startsWith("#/#") || !initialHash.startsWith("#/");
  const hasCachedHomeState = isHomeRoute && restoreCachedHomeState();
  // Keep the redesigned HTML skeleton visible until fresh state has loaded.
  // The cached snapshot remains available as an offline fallback if the request fails.

  await initializeAuthSlots();
  await checkSession();
  await load().catch(() => {
    OFFLINE = true;
    if (!hasCachedHomeState) {
      CFG = clone(FALLBACK_CFG); EDS = [];
      CFG.ui = Object.assign({}, UI_DEFAULT, CFG.ui || {});
    }
  });
  if(ROLE==="editor"&&MY_ID){
    const ownEditor=EDS.find(editor=>editor.id===MY_ID);
    if(ownEditor)MY_NAV_PROFILE={...(MY_NAV_PROFILE||{}),name:ownEditor.name||MY_NAV_PROFILE?.name||"ادیتور",avatar_url:ownEditor.avatar_url||"",avatar_emoji:ownEditor.avatar_emoji||"",gender:ownEditor.gender||""};
  }
  applyTheme();
  // صفحه‌ی خانگی را با داده‌ی واقعی تازه‌سازی می‌کنیم.
  VIEW = "";
  await route();
  if (!OFFLINE && CFG.popup && CFG.popup.show && !location.hash.startsWith("#/admin")) {
    try { if (sessionStorage.getItem("ea_welcome")) return; } catch (e) {}
    setTimeout(showWelcome, Math.max(0, +CFG.popup.delaySec || 0) * 1000);
  }
})();

function showWelcome(){
  const p = CFG.popup, ed = EDS.length ? EDS[Math.floor(Math.random() * EDS.length)] : null;
  const layer = $("#layer");
  if (layer.innerHTML) return;
  layer.innerHTML = `<div class="welc" id="wel"><div class="mbox">
    <h3>${esc(p.title)}</h3><p style="color:var(--mu)">${esc(p.text)}</p>
    ${ed ? `<a class="wed" href="#/editor/${esc(ed.id)}" style="--c:${esc(ed.color)}" data-close="1"><span class="av">${esc(ini(ed.name))}</span><span><small style="color:var(--acc)">${esc(T("welcomeBadge"))}</small><b>${esc(ed.name)}</b><em>${esc(ed.role)}</em></span></a>` : ""}
    <div class="mact"><a class="btn" href="#/#editors" data-close="1">${esc(p.btn)}</a><button class="btn g" data-close="1">${esc(T("cancelBtn"))}</button></div>
  </div></div>`;
  const w = $("#wel");
  w.addEventListener("click", ev => {
    if (ev.target === w || ev.target.closest("[data-close]")) {
      try { sessionStorage.setItem("ea_welcome", "1"); } catch (e) {}
      layer.innerHTML = "";
    }
  });
}
