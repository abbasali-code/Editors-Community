/* Editors Community Academy — standalone academy experience */
(function () {
  'use strict';

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    const main = document.querySelector('#academyMain');
    if (main) main.innerHTML = '<section class="academy-loading-state"><h2>بارگذاری سرویس ناموفق بود</h2><p>کتابخانه موردنیاز از سرورهای توزیع دریافت نشد. اتصال اینترنت را بررسی و صفحه را دوباره بارگذاری کن.</p><button type="button" onclick="location.reload()">تلاش دوباره</button></section>';
    console.error('Supabase SDK failed to load from available CDNs.');
    return;
  }

  const SUPABASE_URL = 'https://vtjgszcsmlwjtmebwqnp.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_veS_CVztSF6t5f1b-TaLwQ_9nXFaHz1';
  const ACTIVE_KEY = 'ec_active_auth_role_v1';
  const ROLES = ['admin', 'editor', 'employer', 'community'];
  const CATEGORY_LIST = [
    {id:'thumbnail',label:'تامنیل',icon:'bi-image'},
    {id:'trading-profile',label:'پروفایل معاملاتی',icon:'bi-person-badge'},
    {id:'ad-poster',label:'پوستر تبلیغات',icon:'bi-megaphone'},
    {id:'logo',label:'طراحی لوگو',icon:'bi-bezier2'},
    {id:'typography',label:'تایپوگرافی',icon:'bi-type'},
    {id:'motion-graphics',label:'موشن گرافیک',icon:'bi-film'},
    {id:'web-developer',label:'توسعه‌دهنده وب',icon:'bi-code-slash'},
    {id:'programmer',label:'برنامه‌نویسی',icon:'bi-terminal'},
    {id:'game-developer',label:'توسعه‌دهنده بازی',icon:'bi-controller'},
    {id:'ui-ux',label:'طراحی رابط کاربری',icon:'bi-window'}
  ];
  const QUICK_EMOJIS = ['👍','❤️','🔥','👏','😍','😂','🤩','💡','🙏','🎉','💯','✨'];
  const ALLOWED_MIME = [
    'application/pdf','image/jpeg','image/png','image/webp','image/gif',
    'text/plain','text/markdown','application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ];
  const ACADEMY_MIME_BY_EXTENSION = {
    pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',
    webp:'image/webp',gif:'image/gif',txt:'text/plain',md:'text/markdown',
    doc:'application/msword',
    docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  };
  const MAX_FILE_SIZE = 20 * 1024 * 1024;
  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const main = $('#academyMain');
  const modalHost = $('#academyModalHost');
  const toastHost = $('#academyToast');
  const syncStatusHost = $('#academySyncStatus');
  const ACADEMY_PUBLIC_CACHE_PREFIX = 'ec-academy-public:v1:';
  const ACADEMY_PUBLIC_CACHE_MAX_AGE = 14 * 24 * 60 * 60 * 1000;
  const PUBLIC_COURSE_FIELDS = 'id,instructor_id,title,description,category,tags,course_type,created_at,cover_path';
  let syncStatusTimer = null;
  const clients = {};
  let publicReadClient = null;
  const academyUrl = new URLSearchParams(window.location.search);
  const rawTeacherId = academyUrl.get('teacher') || academyUrl.get('instructor') || '';
  const HAS_TEACHER_PARAM = academyUrl.has('teacher') || academyUrl.has('instructor');
  const VALID_TEACHER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(rawTeacherId);
  const TEACHER_ID = VALID_TEACHER_ID ? rawTeacherId : '';
  const ACADEMY_VIEW = HAS_TEACHER_PARAM
    ? (VALID_TEACHER_ID ? 'teacher' : 'not-found')
    : (academyUrl.get('view') === 'teachers' ? 'teachers' : 'courses');

  const state = {
    user:null, activeRole:'community', isAdmin:false, isInstructor:false,
    instructor:null, application:null, courses:[], instructors:{},
    teachers:[], teacherProfile:null, teacherSearch:'', teacherVerifiedOnly:false,
    query:'', category:'all', tag:'', page:'home', teacherFilter:TEACHER_ID,
    course:null, lessons:[], selectedLesson:null, lessonFiles:[],
    likes:0, dislikes:0, myVote:0, reactions:[], comments:[], saved:false, bookmarked:false,
    coverUrls:{}, coverLoading:new Set()
  };

  function readPublicCache(key) {
    try {
      const raw = window.localStorage.getItem(ACADEMY_PUBLIC_CACHE_PREFIX + key);
      if (!raw) return null;
      const entry = JSON.parse(raw);
      const age = Date.now() - Number(entry && entry.savedAt);
      if (!entry || entry.schema !== 1 || !entry.data || !Number.isFinite(age) || age < 0 || age > ACADEMY_PUBLIC_CACHE_MAX_AGE) {
        window.localStorage.removeItem(ACADEMY_PUBLIC_CACHE_PREFIX + key);
        return null;
      }
      return {data:entry.data,savedAt:entry.savedAt,age:age};
    } catch (error) {
      console.warn('Academy public cache read skipped:', error);
      return null;
    }
  }

  function writePublicCache(key, data) {
    try {
      const raw = JSON.stringify({schema:1,savedAt:Date.now(),data:data});
      // Avoid filling the browser's storage quota with oversized content.
      if (raw.length > 1800000) return false;
      window.localStorage.setItem(ACADEMY_PUBLIC_CACHE_PREFIX + key, raw);
      return true;
    } catch (error) {
      console.warn('Academy public cache write skipped:', error);
      return false;
    }
  }

  function setSyncStatus(message, duration) {
    if (!syncStatusHost) return;
    if (syncStatusTimer) window.clearTimeout(syncStatusTimer);
    syncStatusTimer = null;
    if (!message) {
      syncStatusHost.hidden = true;
      syncStatusHost.textContent = '';
      return;
    }
    syncStatusHost.textContent = message;
    syncStatusHost.hidden = false;
    if (duration > 0) {
      syncStatusTimer = window.setTimeout(() => {
        syncStatusHost.hidden = true;
        syncStatusHost.textContent = '';
        syncStatusTimer = null;
      }, duration);
    }
  }

  function applyCachedCourses(cache) {
    if (!cache || !Array.isArray(cache.data && cache.data.courses) || !cache.data.instructors || typeof cache.data.instructors !== 'object') return false;
    state.courses = cache.data.courses;
    state.instructors = cache.data.instructors;
    return true;
  }

  function applyCachedTeacherDirectory(cache) {
    if (!cache || !Array.isArray(cache.data && cache.data.teachers)) return false;
    state.teachers = cache.data.teachers;
    return true;
  }

  function applyCachedTeacherProfile(cache) {
    if (!cache || !cache.data || !cache.data.teacherProfile || !Array.isArray(cache.data.courses)) return false;
    state.teacherProfile = cache.data.teacherProfile;
    state.courses = cache.data.courses;
    state.instructors = cache.data.instructors && typeof cache.data.instructors === 'object' ? cache.data.instructors : {};
    state.teacherFilter = TEACHER_ID;
    return true;
  }


  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function toast(message) {
    if (!toastHost) return;
    toastHost.textContent = message;
    toastHost.classList.add('show');
    clearTimeout(toastHost._timer);
    toastHost._timer = setTimeout(() => toastHost.classList.remove('show'), 3000);
  }
  function showError(error, fallback) {
    console.error(error);
    toast((error && error.message) || fallback || 'انجام این عملیات ممکن نشد.');
  }
  function fa(value) {
    return String(value == null ? '' : value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
  }
  function formatDate(value) {
    try {
      return new Date(value).toLocaleDateString('fa-IR', {year:'numeric',month:'short',day:'numeric'});
    } catch (_) { return ''; }
  }
  function categoryLabel(id) {
    return (CATEGORY_LIST.find(item => item.id === id) || {}).label || 'سایر';
  }
  function categoryIcon(id) {
    return (CATEGORY_LIST.find(item => item.id === id) || {}).icon || 'bi-book';
  }
  function categorySelectMarkup(extraClass = '') {
    return '<label class="academy-category-mobile ' + extraClass + '">' +
      '<span class="academy-category-select-label"><i class="bi bi-funnel" aria-hidden="true"></i> دسته‌بندی آموزش‌ها</span>' +
      '<span class="academy-category-select-control">' +
        '<select id="academyCategory" class="academy-select" aria-label="انتخاب دسته‌بندی آموزش‌ها">' +
          '<option value="all"' + (state.category === 'all' ? ' selected' : '') + '>همه دسته‌بندی‌ها</option>' +
          CATEGORY_LIST.map(item => '<option value="' + item.id + '"' + (state.category === item.id ? ' selected' : '') + '>' + esc(item.label) + '</option>').join('') +
        '</select>' +
        '<i class="bi bi-chevron-down" aria-hidden="true"></i>' +
      '</span>' +
    '</label>';
  }
  function categoryChipsMarkup() {
    return '<div class="category-chips">' +
      '<button class="chip ' + (state.category === 'all' ? 'active' : '') + '" data-category="all">همه</button>' +
      CATEGORY_LIST.map(item => '<button class="chip ' + (state.category === item.id ? 'active' : '') + '" data-category="' + item.id + '">' + esc(item.label) + '</button>').join('') +
    '</div>';
  }
  function activeRoleFromStorage() {
    try {
      const role = localStorage.getItem(ACTIVE_KEY);
      return ROLES.includes(role) ? role : 'community';
    } catch (_) { return 'community'; }
  }
  function setActiveRole(role) {
    state.activeRole = role;
    try { localStorage.setItem(ACTIVE_KEY, role); } catch (_) {}
  }
  function clientFor(role) { return clients[role] || clients.community; }

  async function inspectRole(role) {
    const client = clientFor(role);
    const result = await client.auth.getUser();
    const user = result && result.data && result.data.user;
    if (result.error || !user) return null;

    if (role === 'community') {
      // A privileged account may still have a session in the community auth slot.
      // Detect its actual role before attempting to create a regular community profile.
      const profileRoleResult = await client.from('profiles')
        .select('role').eq('id', user.id).maybeSingle();
      if (profileRoleResult.error) throw profileRoleResult.error;
      const detectedRole = profileRoleResult.data && profileRoleResult.data.role;
      if (detectedRole === 'admin' || detectedRole === 'editor') {
        let name = user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name) || 'عضو انجمن';
        let avatar = user.user_metadata && (user.user_metadata.avatar_url || user.user_metadata.picture) || '';
        if (detectedRole === 'editor') {
          const editorResult = await client.from('editors')
            .select('name,avatar_url').eq('id', user.id).maybeSingle();
          if (editorResult.error) throw editorResult.error;
          if (!editorResult.data) return null;
          name = editorResult.data.name || name;
          avatar = editorResult.data.avatar_url || avatar;
        } else {
          name = 'مدیریت انجمن';
        }
        // Keep the original auth-slot client; only the account's actual role changes.
        return {
          id:user.id, email:user.email || '', name:name, role:detectedRole,
          avatar:avatar, client:client, raw:user
        };
      }

      let rowResult = await client.from('community_users')
        .select('first_name,last_name').eq('id', user.id).maybeSingle();
      if (rowResult.error) throw rowResult.error;
      let row = rowResult.data;
      if (!row) {
        const providers = user.app_metadata && user.app_metadata.providers || [];
        const isGoogle = user.app_metadata && user.app_metadata.provider === 'google' || providers.includes('google');
        if (!isGoogle) return null;
        const meta = user.user_metadata || {};
        const fullName = String(meta.full_name || meta.name || user.email || 'کاربر انجمن').trim();
        const parts = fullName.split(/\s+/);
        const firstName = parts.shift() || 'کاربر';
        const lastName = parts.join(' ') || 'انجمن';
        const saved = await client.from('community_users').upsert({
          id:user.id, first_name:firstName, last_name:lastName, city:'ثبت نشده'
        }, {onConflict:'id'});
        if (saved.error) throw saved.error;
        row = {first_name:firstName,last_name:lastName};
      }
      return {
        id:user.id, email:user.email || '', name:[row.first_name,row.last_name].filter(Boolean).join(' ') || 'کاربر انجمن',
        role:'community_user', avatar:user.user_metadata && (user.user_metadata.avatar_url || user.user_metadata.picture) || '',
        client:client, raw:user
      };
    }

    const profileResult = await client.from('profiles').select('role').eq('id', user.id).maybeSingle();
    if (profileResult.error) throw profileResult.error;
    if (!profileResult.data || profileResult.data.role !== role) return null;

    let name = user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name) || 'عضو انجمن';
    let avatar = user.user_metadata && (user.user_metadata.avatar_url || user.user_metadata.picture) || '';
    if (role === 'editor') {
      const row = await client.from('editors').select('name,avatar_url').eq('id',user.id).maybeSingle();
      if (row.error) throw row.error;
      if (!row.data) return null;
      name = row.data.name || name;
      avatar = row.data.avatar_url || avatar;
    } else if (role === 'employer') {
      const row = await client.from('employers').select('display_name').eq('id',user.id).maybeSingle();
      if (row.error) throw row.error;
      if (!row.data) return null;
      name = row.data.display_name || 'کارفرما';
    } else if (role === 'admin') {
      name = 'مدیریت انجمن';
    }
    return {id:user.id,email:user.email || '',name:name,role:role,avatar:avatar,client:client,raw:user};
  }

  async function initializeAuth() {
    const preferred = activeRoleFromStorage();
    for (const role of [preferred].concat(ROLES.filter(item => item !== preferred))) {
      try {
        const account = await inspectRole(role);
        if (account) {
          state.user = account;
          state.isAdmin = account.role === 'admin';
          // Persist the auth storage slot, not the role inferred from profiles.
          setActiveRole(role);
          break;
        }
      } catch (error) {
        console.warn('Academy auth slot check failed:', role, error);
      }
    }
    if (state.user) {
      const [instructorResult, applicationResult] = await Promise.all([
        clientFor(state.activeRole).from('academy_instructors').select('*').eq('user_id',state.user.id).maybeSingle(),
        clientFor(state.activeRole).from('academy_instructor_applications').select('*').eq('user_id',state.user.id).order('created_at',{ascending:false}).limit(1)
      ]);
      if (instructorResult.error) console.warn(instructorResult.error);
      if (applicationResult.error) console.warn(applicationResult.error);
      state.instructor = instructorResult.data || null;
      state.isInstructor = !!state.instructor;
      state.application = applicationResult.data && applicationResult.data[0] || null;
    }
    // Refresh account controls only after instructor and application state is known.
    syncAccount();
  }

  function syncAccount() {
    const host = $('#academyAccount');
    const login = $('#academyLogin');
    const dockLogin = $('#academyLoginDock');
    const mineLinks = document.querySelectorAll('.academy-desktop-dock [data-nav="mine"]');
    const savedLinks = document.querySelectorAll('.academy-desktop-dock [data-nav="saved"], .academy-mobile-dock [data-nav="saved"]');
    if (!host) return;
    if (!state.user) {
      if (login) login.hidden = false;
      if (dockLogin) dockLogin.hidden = false;
      host.hidden = true;
      host.innerHTML = '';
      mineLinks.forEach(link => { link.hidden = true; });
      savedLinks.forEach(link => { link.hidden = true; });
      const homeActions = $('#academyHomeActions');
      if (homeActions) homeActions.innerHTML = homeActionMarkup();
      return;
    }
    if (login) login.hidden = true;
    if (dockLogin) dockLogin.hidden = true;
    host.hidden = false;
    const avatar = state.user.avatar
      ? '<img src="' + esc(state.user.avatar) + '" alt="" referrerpolicy="no-referrer">'
      : '<i class="bi bi-person"></i>';
    host.innerHTML = '<div class="nav-user-pill" aria-label="حساب آموزشگاه"><span class="nav-user-avatar">' + avatar +
      '</span><span class="nav-user-name">' + esc(state.user.name) +
      '</span><i class="bi bi-chevron-down nav-user-chevron" aria-hidden="true"></i></div>';
    mineLinks.forEach(link => { link.hidden = !state.isInstructor; });
    savedLinks.forEach(link => { link.hidden = false; });
    const homeActions = $('#academyHomeActions');
    if (homeActions) homeActions.innerHTML = homeActionMarkup();
  }

  async function signInGoogle() {
    setActiveRole('community');
    clients.community = window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{
      auth:{storageKey:'ec-auth-v1-community',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
    });
    const client = clientFor('community');
    const redirectTo = window.location.origin + window.location.pathname;
    const result = await client.auth.signInWithOAuth({
      provider:'google',
      options:{redirectTo:redirectTo}
    });
    if (result.error) throw result.error;
  }

  async function loadCourses() {
    if (!publicReadClient) throw new Error('اتصال عمومی آموزشگاه آماده نیست.');
    // Both public data sets are independent, so fetch them in parallel.
    const [courseResult, teacherResult] = await Promise.all([
      publicReadClient.from('academy_courses').select(PUBLIC_COURSE_FIELDS)
        .eq('status','published').order('created_at',{ascending:false}).limit(100),
      publicReadClient.from('academy_instructors').select('user_id,display_name')
    ]);
    if (courseResult.error) throw courseResult.error;
    if (teacherResult.error) throw teacherResult.error;

    state.courses = courseResult.data || [];
    const ids = new Set(state.courses.map(course => course.instructor_id));
    state.instructors = {};
    (teacherResult.data || []).forEach(item => {
      if (ids.has(item.user_id)) state.instructors[item.user_id] = item.display_name;
    });
    writePublicCache('courses',{courses:state.courses,instructors:state.instructors});
  }

  function homeActionMarkup() {
    return !state.user
      ? '<button class="btn" data-action="google-login"><i class="bi bi-google"></i> ورود برای تعامل و تدریس</button>'
      : state.isInstructor
        ? '<button class="btn" data-action="my-area"><i class="bi bi-easel2"></i> آموزش‌های من</button>'
        : state.application && state.application.status === 'pending'
          ? '<span class="status-label pending"><i class="bi bi-clock"></i> درخواست تدریس در انتظار بررسی</span>'
          : state.application && state.application.status === 'rejected'
            ? '<button class="btn" data-action="apply-teacher">ثبت دوباره درخواست تدریس</button>'
            : '<button class="btn" data-action="apply-teacher"><i class="bi bi-person-video3"></i> درخواست مدرس شدن</button>';
  }

  function renderHome() {
    state.page = 'home';
    state.teacherFilter = '';

    main.innerHTML =
      '<section class="academy-hero academy-hero-v4" id="academyHome">' +
        '<div class="academy-hero-copy">' +
          '<span class="eyebrow"><i class="bi bi-stars"></i> یادگیری از تجربهٔ اعضای انجمن</span>' +
          '<h1>یادگیری واقعی،<br>از آدم‌های واقعی.</h1>' +
          '<p>آموزش‌های کاربردی اعضای انجمن؛ از ویدیو و جزوه تا دوره‌های چندجلسه‌ای. مسیر یادگیری را بر اساس مهارت و علاقه‌ات پیدا کن.</p>' +
          '<div class="hero-actions"><span id="academyHomeActions">' + homeActionMarkup() + '</span>' +
          '<a class="btn secondary" href="index.html"><i class="bi bi-arrow-return-right"></i> صفحهٔ اصلی انجمن</a>' +
          '<a class="btn secondary" href="academy-teachers.html"><i class="bi bi-people"></i> مدرس‌های انجمن</a></div>' +
        '</div>' +
        '<aside class="academy-hero-art" aria-hidden="true">' +
          '<div class="academy-hero-art-card back"><div class="academy-art-label"><span>FIELD NOTES</span><span>EC / 02</span></div><div class="academy-art-title">KEEP<br>MAKING.</div><div class="academy-art-sub">Practice makes progress.</div></div>' +
          '<div class="academy-hero-art-card"><div class="academy-art-label"><span>LEARNING LAB</span><span>01—04</span></div><div class="academy-art-title">LEARN<br>BY DOING.</div><div class="academy-art-sub">Courses · Mentors · Community</div><div class="academy-art-lines"><i></i><i></i><i></i></div></div>' +
          '<span class="academy-art-sticker">LEARN<br>CREATE<br>REPEAT</span>' +
        '</aside>' +
      '</section>' +
      '<section class="academy-learning-workspace">' +
        '<div class="academy-toolbar academy-toolbar--courses">' +
          '<label class="search-box"><i class="bi bi-search"></i><input id="academySearch" type="search" maxlength="100" placeholder="جست‌وجوی عنوان، مدرس، مهارت یا #هشتگ..." value="' + esc(state.query) + '"></label>' +
        '</div>' +
        categorySelectMarkup() +
        categoryChipsMarkup() +
        (state.tag ? '<div class="tag-cloud"><span class="chip active">#' + esc(state.tag) + ' <button type="button" data-action="clear-tag" aria-label="حذف فیلتر">×</button></span></div>' : '') +
        '<section class="academy-course-section" aria-labelledby="latestCoursesTitle">' +
          '<div class="section-heading"><div><h2 id="latestCoursesTitle">تازه‌ترین آموزش‌ها</h2><p>آموزش‌ها به ترتیب زمان انتشار نمایش داده می‌شوند.</p></div><span class="result-count" id="academyResultCount"></span></div>' +
          '<div class="course-grid" id="academyCourseGrid"></div>' +
        '</section>' +
      '</section>' +
      (state.user && state.application && state.application.status !== 'approved' && !state.isInstructor
        ? '<section class="panel"><div class="panel-head"><h2>وضعیت درخواست تدریس</h2><span class="status-label ' + esc(state.application.status) + '">' + (state.application.status === 'pending' ? 'در انتظار بررسی' : 'نیازمند اصلاح') + '</span></div><p class="panel-note">' + (state.application.status === 'pending' ? 'درخواستت ثبت شده و پس از بررسی مدیریت نتیجه در همین بخش نمایش داده می‌شود.' : 'درخواست قبلی تأیید نشده است. می‌توانی اطلاعات و نمونه‌ها را اصلاح و دوباره ارسال کنی.') + (state.application.review_note ? '<br>توضیح مدیریت: ' + esc(state.application.review_note) : '') + '</p></section>'
        : '') +
      (state.isAdmin ? '<section class="panel" id="academyAdminPanel"><div class="panel-head"><h2>درخواست‌های مدرس‌شدن</h2><span class="panel-note">بررسی و تأیید درخواست اعضا</span></div><div id="academyAdminApplications"><p class="panel-note">در حال دریافت درخواست‌ها...</p></div></section>' : '');

    renderCourseGrid();
    if (state.isAdmin) loadAdminApplications().catch(error => showError(error));
  }


  function safeTeacherImageUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const parsed = new URL(value.trim(), window.location.origin);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (_) {
      return '';
    }
  }

  function teacherInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map(part => Array.from(part)[0] || '').join('') || 'مد';
  }

  function teacherAvatarMarkup(teacher, className) {
    const imageUrl = safeTeacherImageUrl(teacher && teacher.avatar_url);
    const fallback = teacher && teacher.avatar_emoji
      ? teacher.avatar_emoji
      : teacherInitials(teacher && teacher.display_name);
    return imageUrl
      ? '<img class="' + esc(className || 'academy-teacher-avatar-image') + '" src="' + esc(imageUrl) +
          '" alt="' + esc(teacher.display_name || 'مدرس انجمن') + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">'
      : '<span class="academy-teacher-avatar-fallback" aria-hidden="true">' + esc(fallback) + '</span>';
  }

  async function loadTeacherDirectory() {
    const client = publicReadClient;
    if (!client) throw new Error('اتصال عمومی آموزشگاه آماده نیست.');
    const result = await client.from('academy_instructors')
      .select('user_id,display_name,bio,expertise,approved_at')
      .order('approved_at', {ascending:false});
    if (result.error) throw result.error;

    const teachers = result.data || [];
    const ids = teachers.map(teacher => teacher.user_id);
    const profilesById = {};
    const countsById = {};

    if (ids.length) {
      const profileResult = await publicReadClient.from('public_editors')
        .select('id,avatar_url,avatar_emoji,is_verified')
        .in('id', ids);
      if (profileResult.error) {
        console.warn('Academy teacher public profiles unavailable:', profileResult.error);
      } else {
        (profileResult.data || []).forEach(profile => { profilesById[profile.id] = profile; });
      }

      // Count only published courses. Small batches avoid a large burst of requests.
      for (let start = 0; start < teachers.length; start += 6) {
        const batch = teachers.slice(start, start + 6);
        const counts = await Promise.all(batch.map(async teacher => {
          const countResult = await client.from('academy_courses')
            .select('id', {count:'exact', head:true})
            .eq('instructor_id', teacher.user_id)
            .eq('status', 'published');
          if (countResult.error) {
            console.warn('Academy teacher course count unavailable:', teacher.user_id, countResult.error);
            return [teacher.user_id, null];
          }
          return [teacher.user_id, Number.isInteger(countResult.count) ? countResult.count : 0];
        }));
        counts.forEach(([id, count]) => { countsById[id] = count; });
      }
    }

    state.teachers = teachers.map(teacher => {
      const profile = profilesById[teacher.user_id] || {};
      return {
        ...teacher,
        avatar_url: profile.avatar_url || '',
        avatar_emoji: profile.avatar_emoji || '',
        is_verified: profile.is_verified === true,
        course_count: Object.prototype.hasOwnProperty.call(countsById, teacher.user_id)
          ? countsById[teacher.user_id]
          : null
      };
    }).sort((a, b) => {
      if (a.is_verified !== b.is_verified) return a.is_verified ? -1 : 1;
      const aCount = Number.isInteger(a.course_count) ? a.course_count : -1;
      const bCount = Number.isInteger(b.course_count) ? b.course_count : -1;
      if (aCount !== bCount) return bCount - aCount;
      return new Date(b.approved_at).getTime() - new Date(a.approved_at).getTime();
    });
    writePublicCache('teachers',{teachers:state.teachers});
  }

  async function loadTeacherProfile(teacherId) {
    const client = publicReadClient;
    if (!client) throw new Error('اتصال عمومی آموزشگاه آماده نیست.');
    const teacherResult = await client.from('academy_instructors')
      .select('user_id,display_name,bio,expertise,approved_at')
      .eq('user_id', teacherId)
      .maybeSingle();
    if (teacherResult.error) throw teacherResult.error;
    if (!teacherResult.data) {
      state.teacherProfile = null;
      state.courses = [];
      return;
    }

    const [profileResult, courseResult] = await Promise.all([
      client.from('public_editors')
        .select('id,avatar_url,avatar_emoji,is_verified')
        .eq('id', teacherId)
        .maybeSingle(),
      client.from('academy_courses')
        .select(PUBLIC_COURSE_FIELDS, {count:'exact'})
        .eq('instructor_id', teacherId)
        .eq('status', 'published')
        .order('created_at', {ascending:false})
        .limit(100)
    ]);
    if (courseResult.error) throw courseResult.error;
    if (profileResult.error) console.warn('Teacher profile details unavailable:', profileResult.error);

    const profile = profileResult.data || {};
    const teacher = teacherResult.data;
    state.teacherProfile = {
      ...teacher,
      avatar_url: profile.avatar_url || '',
      avatar_emoji: profile.avatar_emoji || '',
      is_verified: profile.is_verified === true,
      course_count: Number.isInteger(courseResult.count) ? courseResult.count : (courseResult.data || []).length
    };
    state.courses = courseResult.data || [];
    state.teacherFilter = teacherId;
    state.instructors = {...state.instructors, [teacherId]:teacher.display_name};
    writePublicCache('teacher:' + teacherId,{
      teacherProfile:state.teacherProfile,
      courses:state.courses,
      instructors:state.instructors
    });
  }

  function teacherCardMarkup(teacher) {
    const countLabel = Number.isInteger(teacher.course_count)
      ? fa(teacher.course_count) + ' آموزش منتشرشده'
      : 'آمار آموزش‌ها در دسترس نیست';
    const verifiedBadge = teacher.is_verified
      ? '<span class="academy-teacher-verified"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> تیک آبی</span>'
      : '';
    const href = 'academy.html?teacher=' + encodeURIComponent(teacher.user_id);
    return '<article class="academy-teacher-card">' +
      '<a class="academy-teacher-card-link" href="' + href + '" aria-label="صفحه اختصاصی مدرس ' + esc(teacher.display_name) + '">' +
        '<div class="academy-teacher-card-media">' +
          teacherAvatarMarkup(teacher, 'academy-teacher-avatar-image') +
          '<div class="academy-teacher-card-overlay"></div>' +
          '<div class="academy-teacher-card-badges">' +
            '<span class="academy-teacher-count"><i class="bi bi-collection-play" aria-hidden="true"></i> ' + countLabel + '</span>' +
            verifiedBadge +
          '</div>' +
          '<div class="academy-teacher-card-name"><small>مدرس آموزشگاه انجمن</small><h3>' + esc(teacher.display_name) + '</h3></div>' +
        '</div>' +
        '<div class="academy-teacher-card-body">' +
          '<strong>' + esc(teacher.expertise || 'تخصص ثبت نشده') + '</strong>' +
          '<p>' + esc(teacher.bio || 'این مدرس آموزش‌ها و تجربه خود را با اعضای انجمن به اشتراک می‌گذارد.') + '</p>' +
          '<span class="academy-teacher-card-action">مشاهده صفحه مدرس <i class="bi bi-arrow-left" aria-hidden="true"></i></span>' +
        '</div>' +
      '</a>' +
    '</article>';
  }

  function renderTeacherDirectoryGrid() {
    const host = $('#academyTeacherGrid');
    if (!host) return;
    const query = state.teacherSearch.trim().toLocaleLowerCase();
    const items = state.teachers.filter(teacher => {
      if (state.teacherVerifiedOnly && !teacher.is_verified) return false;
      if (!query) return true;
      const searchable = [teacher.display_name, teacher.expertise, teacher.bio].join(' ').toLocaleLowerCase();
      return query.split(/\s+/).filter(Boolean).every(term => searchable.includes(term));
    });
    const count = $('#academyTeacherResultCount');
    if (count) count.textContent = fa(items.length) + ' مدرس';
    if (!items.length) {
      host.innerHTML = state.teachers.length
        ? '<div class="empty-state academy-teacher-empty"><i class="bi bi-search"></i><b>مدرسی پیدا نشد</b><span>عبارت جست‌وجو یا فیلتر تیک آبی را تغییر بده.</span></div>'
        : '<div class="empty-state academy-teacher-empty"><i class="bi bi-mortarboard"></i><b>هنوز مدرسی تأیید نشده است</b><span>با تأیید درخواست تدریس اعضا، مدرس‌ها در این بخش نمایش داده می‌شوند.</span><a class="btn secondary" href="academy.html">مشاهده همه آموزش‌ها</a></div>';
      return;
    }
    host.innerHTML = items.map(teacherCardMarkup).join('');
  }

  function teacherDirectoryStatsMarkup() {
    const verifiedCount = state.teachers.filter(teacher => teacher.is_verified).length;
    const countsKnown = state.teachers.every(teacher => Number.isInteger(teacher.course_count));
    const courseCount = state.teachers.reduce((sum, teacher) => sum + (Number.isInteger(teacher.course_count) ? teacher.course_count : 0), 0);
    return '<div><strong>' + fa(state.teachers.length) + '</strong><span>مدرس تأییدشده آموزشگاه</span></div>' +
      '<div><strong>' + fa(verifiedCount) + '</strong><span>دارای تیک آبی انجمن</span></div>' +
      '<div><strong>' + (countsKnown ? fa(courseCount) : '—') + '</strong><span>آموزش منتشرشده</span></div>';
  }

  function refreshTeacherDirectoryView() {
    const stats = $('.academy-teacher-stats',main);
    if (stats) stats.innerHTML = teacherDirectoryStatsMarkup();
    renderTeacherDirectoryGrid();
  }

  function renderTeacherDirectory() {
    state.page = 'teachers';
    state.teacherFilter = '';

    main.innerHTML =
      '<section class="academy-hero academy-teachers-hero">' +
        '<span class="eyebrow"><i class="bi bi-mortarboard"></i> آموزش از تجربه اعضای انجمن</span>' +
        '<h1>مدرس‌های آموزشگاه</h1>' +
        '<p>با مدرس‌های تأییدشده آشنا شو، تخصص و تجربه‌شان را ببین و آموزش‌های منتشرشده هرکدام را در صفحه اختصاصی‌شان دنبال کن.</p>' +
        '<div class="hero-actions"><a class="btn" href="academy.html"><i class="bi bi-collection-play"></i> همه آموزش‌ها</a></div>' +
      '</section>' +
      '<section class="academy-teacher-stats" aria-label="آمار مدرس‌ها">' +
        teacherDirectoryStatsMarkup() +
      '</section>' +
      '<section aria-labelledby="academyTeacherDirectoryTitle">' +
        '<div class="section-heading"><div><span class="eyebrow"><i class="bi bi-people"></i> فهرست مدرس‌ها</span><h2 id="academyTeacherDirectoryTitle">انتخاب مدرس</h2><p>برای دیدن پروفایل و آموزش‌های هر مدرس روی کارت او بزن.</p></div><span class="result-count" id="academyTeacherResultCount"></span></div>' +
        '<div class="academy-toolbar academy-teacher-toolbar">' +
          '<label class="search-box"><i class="bi bi-search"></i><input id="academyTeacherSearch" type="search" maxlength="100" placeholder="جست‌وجوی نام، تخصص یا مهارت..." value="' + esc(state.teacherSearch) + '"></label>' +
          '<label class="academy-teacher-filter"><input id="academyTeacherVerifiedOnly" type="checkbox"' + (state.teacherVerifiedOnly ? ' checked' : '') + '> فقط مدرس‌های دارای تیک آبی</label>' +
        '</div>' +
        '<div class="academy-teacher-grid" id="academyTeacherGrid"></div>' +
      '</section>';
    renderTeacherDirectoryGrid();
  }

  function renderTeacherNotFound() {
    state.page = 'teacher';
    main.innerHTML =
      '<section class="empty-state academy-teacher-not-found">' +
        '<i class="bi bi-person-x"></i><b>صفحه مدرس پیدا نشد</b>' +
        '<span>ممکن است این مدرس دیگر در آموزشگاه فعال نباشد یا لینک صفحه نادرست باشد.</span>' +
        '<div class="hero-actions"><a class="btn" href="academy.html?view=teachers">مشاهده مدرس‌ها</a><a class="btn secondary" href="academy.html">همه آموزش‌ها</a></div>' +
      '</section>';
  }

  function renderTeacherProfile() {
    const teacher = state.teacherProfile;
    if (!teacher) {
      renderTeacherNotFound();
      return;
    }

    state.page = 'teacher';
    const verifiedBadge = teacher.is_verified
      ? '<span class="academy-teacher-profile-verified"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> هویت تأییدشده انجمن</span>'
      : '';
    const courseCount = Number.isInteger(teacher.course_count) ? fa(teacher.course_count) : '—';
    const bio = teacher.bio || 'این مدرس تجربه و مهارت‌های خود را از طریق آموزش‌های انجمن با دیگر اعضا به اشتراک می‌گذارد.';

    main.innerHTML =
      '<section class="academy-teacher-profile">' +
        '<div class="academy-teacher-profile-top">' +
          '<a class="academy-teacher-back" href="academy.html?view=teachers"><i class="bi bi-arrow-right"></i> بازگشت به مدرس‌ها</a>' +
          '<a class="academy-teacher-all-courses" href="academy.html"><i class="bi bi-collection-play"></i> همه آموزش‌ها</a>' +
        '</div>' +
        '<div class="academy-teacher-profile-main">' +
          '<div class="academy-teacher-profile-avatar">' + teacherAvatarMarkup(teacher, 'academy-teacher-avatar-image') + '</div>' +
          '<div class="academy-teacher-profile-copy">' +
            '<span class="eyebrow"><i class="bi bi-person-video3"></i> مدرس آموزشگاه انجمن</span>' +
            '<h1>' + esc(teacher.display_name) + '</h1>' +
            (verifiedBadge ? verifiedBadge : '') +
            '<h2>' + esc(teacher.expertise || 'تخصص ثبت نشده') + '</h2>' +
            '<p>' + esc(bio) + '</p>' +
            '<div class="academy-teacher-profile-stats"><span><strong>' + courseCount + '</strong><small>آموزش منتشرشده</small></span><span><strong>' + fa(formatDate(teacher.approved_at)) + '</strong><small>تاریخ پیوستن به آموزشگاه</small></span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="academy-teacher-courses" aria-labelledby="academyTeacherCoursesTitle">' +
        '<div class="section-heading"><div><span class="eyebrow"><i class="bi bi-collection-play"></i> محتوای آموزشی مدرس</span><h2 id="academyTeacherCoursesTitle">آموزش‌های ' + esc(teacher.display_name) + '</h2><p>در این بخش فقط آموزش‌های منتشرشده همین مدرس نمایش داده می‌شود.</p></div><span class="result-count" id="academyResultCount"></span></div>' +
        '<div class="academy-toolbar">' +
          '<label class="search-box"><i class="bi bi-search"></i><input id="academySearch" type="search" maxlength="100" placeholder="جست‌وجو در آموزش‌های این مدرس..." value="' + esc(state.query) + '"></label>' +
          categorySelectMarkup('academy-category-mobile--profile') +
        '</div>' +
        '<div class="course-grid" id="academyCourseGrid"></div>' +
      '</section>';
    renderCourseGrid();
  }

  function refreshTeacherProfileView() {
    const teacher = state.teacherProfile;
    if (!teacher) {
      renderTeacherNotFound();
      return;
    }
    const avatarHost = $('.academy-teacher-profile-avatar',main);
    if (avatarHost) avatarHost.innerHTML = teacherAvatarMarkup(teacher,'academy-teacher-avatar-image');

    const copy = $('.academy-teacher-profile-copy',main);
    if (copy) {
      const title = $('h1',copy);
      if (title) title.textContent = teacher.display_name || 'مدرس انجمن';

      const existingBadge = $('.academy-teacher-profile-verified',copy);
      if (teacher.is_verified && !existingBadge && title) {
        title.insertAdjacentHTML('afterend','<span class="academy-teacher-profile-verified"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> هویت تأییدشده انجمن</span>');
      } else if (!teacher.is_verified && existingBadge) {
        existingBadge.remove();
      }

      const expertise = $('h2',copy);
      if (expertise) expertise.textContent = teacher.expertise || 'تخصص ثبت نشده';
      const bio = $('p',copy);
      if (bio) bio.textContent = teacher.bio || 'این مدرس تجربه و مهارت‌های خود را از طریق آموزش‌های انجمن با دیگر اعضا به اشتراک می‌گذارد.';
      const stats = $('.academy-teacher-profile-stats',copy);
      if (stats) {
        const courseCount = Number.isInteger(teacher.course_count) ? fa(teacher.course_count) : '—';
        stats.innerHTML = '<span><strong>' + courseCount + '</strong><small>آموزش منتشرشده</small></span>' +
          '<span><strong>' + fa(formatDate(teacher.approved_at)) + '</strong><small>تاریخ پیوستن به آموزشگاه</small></span>';
      }
    }
    const courseHeading = $('#academyTeacherCoursesTitle',main);
    if (courseHeading) courseHeading.textContent = 'آموزش‌های ' + (teacher.display_name || 'مدرس');
    renderCourseGrid();
  }

  function syncAcademyNavigation() {
    const active = state.page === 'saved'
      ? 'saved'
      : state.page === 'mine' ? 'mine'
        : ACADEMY_VIEW === 'courses' ? 'courses' : 'teachers';
    document.querySelectorAll('.academy-nav [data-nav], .academy-mobile-dock [data-nav], .academy-desktop-dock [data-nav]').forEach(link => {
      if (link.dataset.nav === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function filteredCourses() {
    const query = state.query.trim().toLocaleLowerCase();
    return state.courses.filter(course => {
      if (state.teacherFilter && course.instructor_id !== state.teacherFilter) return false;
      if (state.category !== 'all' && course.category !== state.category) return false;
      if (state.tag && !(course.tags || []).some(tag => String(tag).toLowerCase() === state.tag.toLowerCase())) return false;
      if (!query) return true;
      const searchable = [
        course.title, course.description, categoryLabel(course.category),
        state.instructors[course.instructor_id] || '',
        (course.tags || []).join(' ')
      ].join(' ').toLocaleLowerCase();
      const terms = query.replace(/^#/,'').split(/\s+/).filter(Boolean);
      return terms.every(term => searchable.includes(term));
    });
  }

  function renderCourseGrid() {
    const host = $('#academyCourseGrid');
    if (!host) return;
    const items = filteredCourses();
    const count = $('#academyResultCount');
    if (count) count.textContent = fa(items.length) + ' آموزش';
    if (!items.length) {
      const noPublishedCourses = state.teacherFilter && state.courses.length === 0;
      const title = noPublishedCourses ? 'هنوز آموزشی منتشر نشده است' : 'آموزشی پیدا نشد';
      const message = noPublishedCourses
        ? 'این مدرس هنوز آموزش عمومی و منتشرشده‌ای در آموزشگاه ندارد.'
        : 'عبارت جست‌وجو یا فیلتر دسته‌بندی را تغییر بده.';
      host.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><i class="bi ' + (noPublishedCourses ? 'bi-collection-play' : 'bi-search') + '"></i><b>' + title + '</b><span>' + message + '</span></div>';
      return;
    }
    host.innerHTML = items.map(course => {
      const tags = (course.tags || []).slice(0,4).map(tag => '<button type="button" data-action="filter-tag" data-tag="' + esc(tag) + '">#' + esc(tag) + '</button>').join('');
      return '<article class="course-card">' +
        '<button type="button" class="course-card-cover" data-action="open-course" data-course-id="' + esc(course.id) + '" data-cover-path="' + esc(course.cover_path || '') + '" aria-label="مشاهده آموزش ' + esc(course.title) + '">' +
          (state.coverUrls[course.cover_path] ? '<img src="' + esc(state.coverUrls[course.cover_path]) + '" alt="" loading="lazy">' : '<i class="bi ' + categoryIcon(course.category) + '"></i>') + '<span class="course-card-type">' + (course.course_type === 'series' ? 'دوره چندجلسه‌ای' : 'آموزش مستقل') + '</span>' +
        '</button>' +
        '<div class="course-card-body">' +
          '<h3><button type="button" data-action="open-course" data-course-id="' + esc(course.id) + '">' + esc(course.title) + '</button></h3>' +
          '<div class="course-card-description">' + esc(course.description || 'توضیحی برای این آموزش ثبت نشده است.') + '</div>' +
          '<div class="course-tags">' + tags + '</div>' +
          '<div class="course-meta"><a class="academy-course-instructor-link" href="academy.html?teacher=' + encodeURIComponent(course.instructor_id) + '"><i class="bi bi-person"></i> ' + esc(state.instructors[course.instructor_id] || 'مدرس انجمن') + '</a><span>' + esc(formatDate(course.created_at)) + '</span></div>' +
          '<button type="button" class="btn secondary small full" data-action="open-course" data-course-id="' + esc(course.id) + '">مشاهده آموزش <i class="bi bi-arrow-left"></i></button>' +
        '</div>' +
      '</article>';
    }).join('');
    // Sign all missing covers in one Storage request instead of one request per card.
    const coverButtons = $$('.course-card-cover[data-cover-path]',host);
    const pendingPaths = Array.from(new Set(coverButtons
      .map(button => button.dataset.coverPath)
      .filter(path => path && !state.coverUrls[path] && !state.coverLoading.has(path))));
    if (pendingPaths.length && publicReadClient) {
      pendingPaths.forEach(path => state.coverLoading.add(path));
      publicReadClient.storage.from('academy-files').createSignedUrls(pendingPaths,3600)
        .then(({data,error}) => {
          if (error) throw error;
          (data || []).forEach((item,index) => {
            const path = item.path || pendingPaths[index];
            if (item.signedUrl) state.coverUrls[path] = item.signedUrl;
          });
          // The grid may have been re-rendered while URLs were being signed.
          $$('.course-card-cover[data-cover-path]',main).forEach(button => {
            const url = state.coverUrls[button.dataset.coverPath];
            if (!url || button.querySelector('img')) return;
            const image = document.createElement('img');
            image.src = url;
            image.alt = '';
            image.loading = 'lazy';
            button.prepend(image);
          });
        })
        .catch(error => console.warn('Academy cover images:',error))
        .finally(() => pendingPaths.forEach(path => state.coverLoading.delete(path)));
    }
  }

  function applicationFormMarkup() {
    return '<div class="academy-modal-backdrop" data-modal-backdrop><section class="academy-modal" role="dialog" aria-modal="true" aria-labelledby="applyTeacherTitle">' +
      '<div class="academy-modal-head"><h2 id="applyTeacherTitle">درخواست مدرس‌شدن</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="بستن">×</button></div>' +
      '<p class="panel-note">برای شروع، حداقل دو نمونه آموزشی معتبر ارسال کن. برای هر دو نمونه می‌توانی لینک معتبر اینترنتی وارد کنی؛ لازم نیست ویدیو حتماً از آپارات باشد.</p>' +
      '<form id="teacherApplicationForm">' +
        '<div class="form-grid">' +
          '<div class="form-field"><label for="appDisplayName">نام نمایشی مدرس</label><input class="academy-input" id="appDisplayName" name="display_name" maxlength="100" required value="' + esc(state.user.name) + '"></div>' +
          '<div class="form-field"><label for="appExpertise">مهارت‌هایی که آموزش می‌دهی</label><input class="academy-input" id="appExpertise" name="expertise" maxlength="300" required placeholder="مثلاً رتوش، تایپوگرافی، پریمیر"></div>' +
          '<div class="form-field full"><label for="appBio">معرفی کوتاه و روش آموزش</label><textarea class="academy-textarea" id="appBio" name="bio" minlength="20" maxlength="1800" required placeholder="از تجربه و سبک آموزش خودت بنویس..."></textarea></div>' +
        '</div>' +
        '<div class="section-heading"><div><h2>نمونه‌های آموزشی</h2><p>حداقل دو نمونه لازم است.</p></div></div>' +
        [1,2].map(number =>
          '<div class="sample-box">' +
            '<h4>نمونه ' + fa(number) + '</h4>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label>نوع نمونه</label><select class="academy-select" name="sample_type_' + number + '"><option value="video">ویدیوی آنلاین (هر سایت معتبر)</option><option value="document">جزوه یا آموزش آنلاین</option></select></div>' +
              '<div class="form-field"><label>عنوان نمونه</label><input class="academy-input" name="sample_title_' + number + '" required maxlength="120" placeholder="عنوان نمونه آموزشی"></div>' +
              '<div class="form-field full"><label>لینک نمونه</label><input class="academy-input" name="sample_url_' + number + '" type="url" required placeholder="https://example.com/your-video"></div>' +
            '</div>' +
          '</div>'
        ).join('') +
        '<div class="academy-error" id="applicationError"></div>' +
        '<div class="form-actions"><button class="btn" type="submit">ارسال درخواست برای مدیریت</button><button class="btn ghost" type="button" data-action="close-modal">انصراف</button></div>' +
      '</form></section></div>';
  }

  async function submitApplication(form) {
    if (!state.user) return signInGoogle();
    const data = new FormData(form);
    const samples = [];
    for (const number of [1,2]) {
      const type = String(data.get('sample_type_' + number) || 'video');
      const title = String(data.get('sample_title_' + number) || '').trim();
      const url = String(data.get('sample_url_' + number) || '').trim();
      if (!title || !url) throw new Error('عنوان و لینک هر دو نمونه را کامل کن.');
      if (type === 'video' && !validHttpUrl(url)) throw new Error('لینک ویدیویی نمونه ' + fa(number) + ' معتبر نیست؛ یک آدرس کامل با http یا https وارد کن.');
      if (type === 'document' && !validHttpUrl(url)) throw new Error('لینک جزوه معتبر نیست.');
      samples.push({type:type,title:title,url:url});
    }
    const client = clientFor(state.activeRole);
    const result = await client.from('academy_instructor_applications').insert({
      user_id:state.user.id,
      display_name:String(data.get('display_name') || '').trim(),
      bio:String(data.get('bio') || '').trim(),
      expertise:String(data.get('expertise') || '').trim(),
      samples:samples,
      status:'pending'
    });
    if (result.error) throw result.error;
    closeModal();
    toast('درخواست مدرس‌شدن ثبت شد.');
    await reloadHome();
  }

  function validHttpUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch (_) { return false; }
  }

  function aparatEmbed(value) {
    try {
      const url = new URL(String(value || '').trim());
      const host = url.hostname.toLowerCase().replace(/^www\./,'');
      if (host !== 'aparat.com' && !host.endsWith('.aparat.com')) return '';
      let match = url.pathname.match(/videohash\/([a-z0-9_-]+)/i);
      if (!match) match = url.pathname.match(/\/v\/([a-z0-9_-]+)/i);
      if (!match) match = url.pathname.match(/\/video\/([a-z0-9_-]+)/i);
      if (!match) return '';
      return 'https://www.aparat.com/video/video/embed/videohash/' + encodeURIComponent(match[1]) + '/vt/frame';
    } catch (_) { return ''; }
  }

  function tagsFromInput(value) {
    const tags = String(value || '').split(/[\s,،]+/)
      .map(tag => tag.replace(/^#+/,'').replace(/[^\p{L}\p{N}_-]/gu,'').trim())
      .filter(Boolean).map(tag => tag.slice(0,32));
    return Array.from(new Set(tags)).slice(0,12);
  }

  function academyFileContentType(file) {
    if (!file) return '';
    const extension = (file.name.split('.').pop() || '').toLowerCase();
    const expected = ACADEMY_MIME_BY_EXTENSION[extension];
    if (expected) {
      // Some browsers provide no MIME (or a generic binary MIME) for known files.
      // Keep a conflicting, non-generic MIME from being disguised by its filename.
      if (file.type && file.type !== 'application/octet-stream' && file.type !== expected) return '';
      return expected;
    }
    return ALLOWED_MIME.includes(file.type) ? file.type : '';
  }

  function fileIsAllowed(file) {
    return !!file && file.size > 0 && file.size <= MAX_FILE_SIZE && !!academyFileContentType(file);
  }

  function safeFileName(name) {
    return String(name || 'file').normalize('NFKD').replace(/[^\w.-]+/g,'_').replace(/^_+|_+$/g,'').slice(-90) || 'file';
  }

  async function uploadAcademyFile(file, courseId, lessonId, kind, uploadedPaths = null) {
    if (!fileIsAllowed(file)) throw new Error('این فایل پشتیبانی نمی‌شود یا حجم آن بیشتر از ۲۰ مگابایت است.');
    const path = state.user.id + '/' + courseId + '/' + (lessonId || 'course') + '/' +
      (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '_' + Math.random().toString(16).slice(2)) +
      '_' + safeFileName(file.name);
    const client = clientFor(state.activeRole);
    const contentType = academyFileContentType(file);
    if (!contentType) throw new Error('نوع فایل با پسوند آن مطابقت ندارد یا در آکادمی پشتیبانی نمی‌شود.');
    const uploaded = await client.storage.from('academy-files').upload(path,file,{
      contentType:contentType,
      upsert:false
    });
    if (uploaded.error) throw uploaded.error;
    if (Array.isArray(uploadedPaths)) uploadedPaths.push(path);
    if (kind === 'cover') return path;
    const saved = await client.from('academy_lesson_files').insert({
      course_id:courseId,lesson_id:lessonId,uploader_id:state.user.id,
      storage_path:path,file_name:file.name,mime_type:contentType,size_bytes:file.size
    });
    if (saved.error) throw saved.error;
    return path;
  }

  async function saveFiles(fileList, courseId, lessonId, uploadedPaths = null) {
    const files = Array.from(fileList || []).filter(file => file && file.size);
    for (const file of files) await uploadAcademyFile(file, courseId, lessonId, 'lesson', uploadedPaths);
  }

  function courseFormMarkup() {
    return '<section class="panel">' +
      '<div class="panel-head"><h2>ساخت آموزش جدید</h2><span class="panel-note">عنوان، دسته‌بندی و حداقل یک جلسه</span></div>' +
      '<form id="academyCourseForm">' +
        '<div class="form-grid">' +
          '<div class="form-field"><label for="courseTitle">عنوان آموزش</label><input class="academy-input" id="courseTitle" name="title" minlength="3" maxlength="140" required placeholder="مثلاً روتوش حرفه‌ای پرتره"></div>' +
          '<div class="form-field"><label for="courseType">نوع آموزش</label><select class="academy-select" id="courseType" name="course_type"><option value="single">آموزش مستقل / تک‌جلسه‌ای</option><option value="series">دوره چندجلسه‌ای</option></select></div>' +
          '<div class="form-field"><label for="courseCategory">دسته‌بندی اصلی</label><select class="academy-select" id="courseCategory" name="category" required><option value="">انتخاب دسته‌بندی</option>' +
            CATEGORY_LIST.map(item => '<option value="' + item.id + '">' + esc(item.label) + '</option>').join('') +
          '</select><small class="form-hint">انتخاب حداقل یک دسته‌بندی از ۱۰ تخصص انجمن اجباری است.</small></div>' +
          '<div class="form-field"><label for="courseTags">هشتگ‌ها</label><input class="academy-input" id="courseTags" name="tags" maxlength="240" placeholder="#روتوش #فتوشاپ #مبتدی"><small class="form-hint">هشتگ‌ها را با فاصله از هم جدا کن.</small></div>' +
          '<div class="form-field full"><label for="courseDescription">توضیحات کل آموزش / دوره</label><textarea class="academy-textarea" id="courseDescription" name="description" maxlength="4000" placeholder="این آموزش چه چیزی یاد می‌دهد و برای چه سطحی مناسب است؟"></textarea></div>' +
          '<div class="form-field full"><label>تصویر کاور (اختیاری)</label><div class="file-picker"><span class="form-hint">تصویر JPG، PNG یا WebP · حداکثر ۲۰ مگابایت</span><input type="file" name="cover" accept="image/jpeg,image/png,image/webp,image/gif"></div></div>' +
        '</div>' +
        '<div class="panel" style="margin:8px 0 15px;background:rgba(255,255,255,.42)">' +
          '<div class="panel-head"><h2>جلسه اول / محتوای آموزش</h2></div>' +
          '<div class="form-grid">' +
            '<div class="form-field full"><label for="lessonTitle">عنوان جلسه</label><input class="academy-input" id="lessonTitle" name="lesson_title" minlength="2" required maxlength="140" placeholder="مثلاً آشنایی با ابزارهای اصلی"></div>' +
            '<div class="form-field full"><label for="lessonVideo">لینک ویدیوی آپارات (اختیاری)</label><input class="academy-input" id="lessonVideo" name="video_url" type="url" placeholder="https://www.aparat.com/v/..."><small class="form-hint">ویدیو روی آپارات می‌ماند و با پلیر Embed داخل قاب اختصاصی انجمن نمایش داده می‌شود.</small></div>' +
            '<div class="form-field full"><label for="lessonNotes">جزوه و توضیحات دستی جلسه</label><textarea class="academy-textarea tall" id="lessonNotes" name="notes" maxlength="12000" placeholder="نکته‌ها، مراحل کار، توضیحات و تمرین جلسه را اینجا بنویس..."></textarea></div>' +
            '<div class="form-field full"><label>فایل‌های جلسه (اختیاری)</label><div class="file-picker"><span class="form-hint">PDF، تصویر، متن یا فایل Word/PowerPoint · هر فایل حداکثر ۲۰ مگابایت</span><input type="file" name="lesson_files" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.txt,.md,.doc,.docx,.pptx"></div></div>' +
          '</div>' +
        '</div>' +
        '<label class="inline-check"><input type="checkbox" name="publish_now" checked> بعد از ذخیره، آموزش منتشر شود.</label>' +
        '<div class="academy-error" id="courseCreateError"></div>' +
        '<div class="form-actions"><button class="btn" type="submit">ساخت و ذخیره آموزش</button></div>' +
      '</form>' +
    '</section>';
  }

  async function createCourse(form) {
    if (!state.user || !state.isInstructor) throw new Error('برای ساخت آموزش باید مدرس تأییدشده باشی.');
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const category = String(data.get('category') || '');
    const type = String(data.get('course_type') || 'single');
    const videoUrl = String(data.get('video_url') || '').trim();
    const notes = String(data.get('notes') || '').trim();
    const lessonTitle = String(data.get('lesson_title') || '').trim();
    const files = Array.from(form.elements.lesson_files.files || []);
    if (title.length < 3 || title.length > 140 || !CATEGORY_LIST.some(item => item.id === category)) {
      throw new Error('عنوان آموزش باید بین ۳ تا ۱۴۰ نویسه باشد و دسته‌بندی را هم انتخاب کنی.');
    }
    if (lessonTitle.length < 2 || lessonTitle.length > 140) throw new Error('عنوان جلسه اول باید بین ۲ تا ۱۴۰ نویسه باشد.');
    if (videoUrl && !aparatEmbed(videoUrl)) throw new Error('لینک ویدیو معتبر نیست؛ لینک آپارات وارد کن.');
    if (!videoUrl && !notes && !files.length) throw new Error('برای جلسه اول حداقل ویدیو، جزوه یا فایل آموزشی اضافه کن.');
    files.forEach(file => { if (!fileIsAllowed(file)) throw new Error('یکی از فایل‌ها پشتیبانی نمی‌شود یا بیش از ۲۰ مگابایت است.'); });

    const client = clientFor(state.activeRole);
    const uploadedPaths = [];
    let courseId = null;
    try {
      const created = await client.from('academy_courses').insert({
        instructor_id:state.user.id,title:title,
        description:String(data.get('description') || '').trim(),
        course_type:type,category:category,tags:tagsFromInput(data.get('tags')),
        status:'draft'
      }).select('*').single();
      if (created.error) throw created.error;
      courseId = created.data.id;

      const cover = form.elements.cover.files && form.elements.cover.files[0];
      if (cover) {
        if (!['image/jpeg','image/png','image/webp','image/gif'].includes(academyFileContentType(cover))) throw new Error('کاور باید تصویر JPG، PNG، WebP یا GIF معتبر باشد.');
        const path = await uploadAcademyFile(cover,courseId,null,'cover',uploadedPaths);
        const updateCover = await client.from('academy_courses').update({cover_path:path})
          .eq('id',courseId).eq('instructor_id',state.user.id);
        if (updateCover.error) throw updateCover.error;
      }

      const lesson = await client.from('academy_lessons').insert({
        course_id:courseId,title:lessonTitle,
        video_url:videoUrl || null,notes:notes,sort_order:1
      }).select('*').single();
      if (lesson.error) throw lesson.error;

      await saveFiles(files,courseId,lesson.data.id,uploadedPaths);
      if (form.elements.publish_now.checked) {
        const published = await client.from('academy_courses')
          .update({status:'published',updated_at:new Date().toISOString()})
          .eq('id',courseId).eq('instructor_id',state.user.id);
        if (published.error) throw published.error;
      }
    } catch (error) {
      if (!courseId) throw error;

      // Delete the course first so its lesson/file metadata is removed by FK cascades.
      // Keep uploaded objects intact if the database rollback itself fails.
      const rollback = await client.from('academy_courses').delete()
        .eq('id',courseId).eq('instructor_id',state.user.id)
        .select('id').maybeSingle();
      if (rollback.error || !rollback.data) {
        const detail = rollback.error?.message || 'رکورد آموزش حذف نشد.';
        throw new Error((error.message || 'ساخت آموزش ناموفق بود.') +
          ' پاک‌سازی خودکار انجام نشد؛ برای جلوگیری از حذف فایل‌های متصل، فایل‌ها دست‌نخورده باقی ماندند. جزئیات: ' + detail);
      }
      if (uploadedPaths.length) {
        const cleanup = await client.storage.from('academy-files').remove(uploadedPaths);
        if (cleanup.error) {
          console.error('Academy upload rollback left storage objects:',uploadedPaths,cleanup.error);
          throw new Error((error.message || 'ساخت آموزش ناموفق بود.') +
            ' رکورد آموزش پاک شد، اما پاک‌سازی بعضی فایل‌های بارگذاری‌شده ناموفق بود. لطفاً این مورد را به مدیریت فنی گزارش بده.');
        }
      }
      throw error;
    }

    toast(form.elements.publish_now.checked ? 'آموزش ساخته و منتشر شد.' : 'آموزش به‌صورت پیش‌نویس ذخیره شد.');
    await showMyArea();
  }

  async function loadMyCourses() {
    const result = await clientFor(state.activeRole).from('academy_courses').select('*')
      .eq('instructor_id',state.user.id).order('created_at',{ascending:false});
    if (result.error) throw result.error;
    return result.data || [];
  }

  async function showMyArea() {
    if (!state.user || !state.isInstructor) {
      toast('این بخش برای مدرس‌های تأییدشده است.');
      return;
    }
    state.page = 'mine';
    main.innerHTML = '<section class="academy-loading-state"><span class="loading-spinner"></span><p>در حال دریافت آموزش‌های تو...</p></section>';
    const courses = await loadMyCourses();
    main.innerHTML =
      '<div class="section-heading"><div><span class="eyebrow"><i class="bi bi-easel2"></i> پنل مدرس</span><h2>آموزش‌های من</h2><p>دوره‌ها و آموزش‌هایی که ساخته‌ای را مدیریت کن.</p></div><button class="btn secondary" data-action="home"><i class="bi bi-arrow-right"></i> بازگشت به آموزش‌ها</button></div>' +
      courseFormMarkup() +
      '<section class="panel"><div class="panel-head"><h2>آموزش‌های منتشرشده و پیش‌نویس‌ها</h2><span class="panel-note">' + fa(courses.length) + ' آموزش</span></div>' +
      (courses.length ? courses.map(course =>
        '<article class="mine-course-row"><div><h3>' + esc(course.title) + '</h3><p>' + esc(categoryLabel(course.category)) + ' · ' + (course.course_type === 'series' ? 'دوره چندجلسه‌ای' : 'آموزش مستقل') + ' · ' + formatDate(course.created_at) + '</p>' +
        '<span class="status-label ' + (course.status === 'published' ? 'approved' : 'pending') + '">' + (course.status === 'published' ? 'منتشرشده' : 'پیش‌نویس') + '</span></div>' +
        '<div class="mine-course-actions">' +
          '<button class="btn secondary small" data-action="open-course" data-course-id="' + esc(course.id) + '">مشاهده</button>' +
          (course.course_type === 'series' ? '<button class="btn secondary small" data-action="add-lesson" data-course-id="' + esc(course.id) + '">افزودن جلسه</button>' : '') +
          '<button class="btn small ' + (course.status === 'published' ? 'ghost' : '') + '" data-action="toggle-publish" data-course-id="' + esc(course.id) + '" data-next-status="' + (course.status === 'published' ? 'draft' : 'published') + '">' + (course.status === 'published' ? 'بردن به پیش‌نویس' : 'انتشار') + '</button>' +
          '<button class="btn danger small" data-action="delete-course" data-course-id="' + esc(course.id) + '">حذف</button>' +
        '</div></article>'
      ).join('') : '<div class="empty-state"><i class="bi bi-journal-plus"></i><b>هنوز آموزشی نساختی</b><span>از فرم بالا اولین آموزش انجمن را ایجاد کن.</span></div>') +
      '</section>';
  }


  async function showSavedList() {
    if (!state.user) {
      await signInGoogle();
      return;
    }
    state.page = 'saved';
    syncAcademyNavigation();
    main.innerHTML = '<section class="academy-loading-state"><span class="loading-spinner"></span><p>در حال دریافت فهرست شخصی...</p></section>';
    const client = clientFor(state.activeRole);
    const [savedResult, bookmarkResult] = await Promise.all([
      client.from('academy_saved_courses').select('course_id').eq('user_id',state.user.id),
      client.from('academy_bookmarks').select('course_id').eq('user_id',state.user.id)
    ]);
    if (savedResult.error) throw savedResult.error;
    if (bookmarkResult.error) throw bookmarkResult.error;
    const savedIds = Array.from(new Set((savedResult.data || []).map(item => item.course_id)));
    const bookmarkIds = Array.from(new Set((bookmarkResult.data || []).map(item => item.course_id)));
    const allIds = Array.from(new Set(savedIds.concat(bookmarkIds)));
    let courses = [];
    if (allIds.length) {
      const result = await client.from('academy_courses').select('*').in('id',allIds).eq('status','published').order('created_at',{ascending:false});
      if (result.error) throw result.error;
      courses = result.data || [];
    }
    const ids = Array.from(new Set(courses.map(course => course.instructor_id)));
    if (ids.length) {
      const teachers = await client.from('academy_instructors').select('user_id,display_name').in('user_id',ids);
      if (teachers.error) throw teachers.error;
      (teachers.data || []).forEach(item => { state.instructors[item.user_id] = item.display_name; });
    }
    const courseMap = new Map(courses.map(course => [course.id,course]));
    const cardList = list => list.map(course => {
      const tags = (course.tags || []).slice(0,3).map(tag => '<span>#' + esc(tag) + '</span>').join('');
      return '<article class="mine-course-row"><div><h3>' + esc(course.title) + '</h3><p>' + esc(categoryLabel(course.category)) + ' · ' + esc(state.instructors[course.instructor_id] || 'مدرس انجمن') + '</p><div class="course-tags">' + tags + '</div></div><div class="mine-course-actions"><button class="btn secondary small" data-action="open-course" data-course-id="' + esc(course.id) + '">بازکردن آموزش</button></div></article>';
    }).join('') || '<div class="empty-state"><b>موردی در این فهرست نیست</b><span>از صفحه آموزش‌ها، موارد دلخواهت را ذخیره یا نشان‌دار کن.</span></div>';
    const savedCourses = savedIds.map(id => courseMap.get(id)).filter(Boolean).sort((a,b) => new Date(b.created_at)-new Date(a.created_at));
    const bookmarkedCourses = bookmarkIds.map(id => courseMap.get(id)).filter(Boolean).sort((a,b) => new Date(b.created_at)-new Date(a.created_at));
    main.innerHTML =
      '<div class="section-heading"><div><span class="eyebrow"><i class="bi bi-bookmark-star"></i> فهرست شخصی</span><h2>ذخیره‌ها و نشان‌ها</h2><p>فقط پیوند آموزش‌ها در حساب تو ثبت می‌شود؛ ویدیوها کپی نمی‌شوند.</p></div><button class="btn secondary" data-action="home"><i class="bi bi-arrow-right"></i> بازگشت به آموزش‌ها</button></div>' +
      '<section class="panel"><div class="panel-head"><h2>آموزش‌های ذخیره‌شده</h2><span class="panel-note">' + fa(savedCourses.length) + ' مورد</span></div>' + cardList(savedCourses) + '</section>' +
      '<section class="panel"><div class="panel-head"><h2>آموزش‌های نشان‌شده</h2><span class="panel-note">' + fa(bookmarkedCourses.length) + ' مورد</span></div>' + cardList(bookmarkedCourses) + '</section>';
  }

  function addLessonModal(courseId) {
    modalHost.innerHTML = '<div class="academy-modal-backdrop" data-modal-backdrop><section class="academy-modal" role="dialog" aria-modal="true" aria-labelledby="addLessonTitle">' +
      '<div class="academy-modal-head"><h2 id="addLessonTitle">افزودن جلسه جدید</h2><button class="modal-close" type="button" data-action="close-modal">×</button></div>' +
      '<form id="academyAddLessonForm" data-course-id="' + esc(courseId) + '">' +
        '<div class="form-field"><label for="newLessonTitle">عنوان جلسه</label><input class="academy-input" id="newLessonTitle" name="title" minlength="2" required maxlength="140"></div>' +
        '<div class="form-field"><label for="newLessonVideo">لینک آپارات (اختیاری)</label><input class="academy-input" id="newLessonVideo" name="video_url" type="url" placeholder="https://www.aparat.com/v/..."></div>' +
        '<div class="form-field"><label for="newLessonNotes">جزوه و توضیحات دستی</label><textarea class="academy-textarea tall" id="newLessonNotes" name="notes" maxlength="12000"></textarea></div>' +
        '<div class="form-field"><label>فایل‌های جلسه</label><div class="file-picker"><input type="file" name="lesson_files" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.txt,.md,.doc,.docx,.pptx"></div></div>' +
        '<div class="academy-error" id="addLessonError"></div><div class="form-actions"><button class="btn" type="submit">ذخیره جلسه</button></div>' +
      '</form></section></div>';
  }

  async function createLesson(form) {
    const courseId = form.dataset.courseId;
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const videoUrl = String(data.get('video_url') || '').trim();
    const notes = String(data.get('notes') || '').trim();
    const files = Array.from(form.elements.lesson_files.files || []);
    if (title.length < 2 || title.length > 140) throw new Error('عنوان جلسه باید بین ۲ تا ۱۴۰ نویسه باشد.');
    if (videoUrl && !aparatEmbed(videoUrl)) throw new Error('لینک ویدیو باید لینک معتبر آپارات باشد.');
    if (!videoUrl && !notes && !files.length) throw new Error('برای جلسه حداقل یک ویدیو، جزوه یا فایل اضافه کن.');
    files.forEach(file => { if (!fileIsAllowed(file)) throw new Error('یکی از فایل‌ها پشتیبانی نمی‌شود یا بیش از ۲۰ مگابایت است.'); });
    const client = clientFor(state.activeRole);
    const count = await client.from('academy_lessons').select('id',{count:'exact',head:true}).eq('course_id',courseId);
    if (count.error) throw count.error;
    const lesson = await client.from('academy_lessons').insert({
      course_id:courseId,title:title,
      video_url:videoUrl || null,notes:notes,sort_order:(count.count || 0) + 1
    }).select('*').single();
    if (lesson.error) throw lesson.error;

    const uploadedPaths = [];
    try {
      await saveFiles(files,courseId,lesson.data.id,uploadedPaths);
    } catch (error) {
      // Remove lesson metadata before deleting its uploaded objects.
      const rollback = await client.from('academy_lessons').delete()
        .eq('id',lesson.data.id).eq('course_id',courseId)
        .select('id').maybeSingle();
      if (rollback.error || !rollback.data) {
        const detail = rollback.error?.message || 'رکورد جلسه حذف نشد.';
        throw new Error((error.message || 'افزودن فایل به جلسه ناموفق بود.') +
          ' جلسه برای جلوگیری از باقی‌ماندن ارجاع خراب حفظ شد و فایل‌ها حذف نشدند. جزئیات: ' + detail);
      }
      if (uploadedPaths.length) {
        const cleanup = await client.storage.from('academy-files').remove(uploadedPaths);
        if (cleanup.error) {
          console.error('Academy lesson rollback left storage objects:',uploadedPaths,cleanup.error);
          throw new Error((error.message || 'افزودن جلسه ناموفق بود.') +
            ' جلسه پاک شد، اما پاک‌سازی بعضی فایل‌ها ناموفق بود. لطفاً این مورد را به مدیریت فنی گزارش بده.');
        }
      }
      throw error;
    }

    closeModal();
    toast('جلسه جدید اضافه شد.');
    await showMyArea();
  }

  async function toggleCoursePublish(button) {
    const id = button.dataset.courseId;
    const next = button.dataset.nextStatus;
    const result = await clientFor(state.activeRole).from('academy_courses')
      .update({status:next,updated_at:new Date().toISOString()})
      .eq('id',id).eq('instructor_id',state.user.id);
    if (result.error) throw result.error;
    toast(next === 'published' ? 'آموزش منتشر شد.' : 'آموزش به پیش‌نویس منتقل شد.');
    await showMyArea();
  }

  async function deleteCourse(id) {
    if (!window.confirm('این آموزش و تمام جلسه‌ها، فایل‌ها و نظرهای وابسته حذف شوند؟')) return;
    const client = clientFor(state.activeRole);
    const [courseResult, filesResult] = await Promise.all([
      client.from('academy_courses').select('cover_path').eq('id',id).eq('instructor_id',state.user.id).maybeSingle(),
      client.from('academy_lesson_files').select('storage_path').eq('course_id',id)
    ]);
    if (courseResult.error) throw courseResult.error;
    if (filesResult.error) throw filesResult.error;
    if (!courseResult.data) throw new Error('آموزش موردنظر پیدا نشد یا اجازه حذف آن را نداری.');

    const paths = (filesResult.data || []).map(file => file.storage_path);
    if (courseResult.data.cover_path) paths.push(courseResult.data.cover_path);

    // Delete database references first; never destroy files while the course row may survive.
    const deleted = await client.from('academy_courses').delete()
      .eq('id',id).eq('instructor_id',state.user.id).select('id').maybeSingle();
    if (deleted.error) throw deleted.error;
    if (!deleted.data) throw new Error('آموزش حذف نشد؛ ممکن است دیگر وجود نداشته باشد یا اجازه حذف آن را نداشته باشی.');

    if (paths.length) {
      const removed = await client.storage.from('academy-files').remove(paths);
      if (removed.error) {
        console.error('Academy course was deleted but storage cleanup failed:',id,paths,removed.error);
        toast('آموزش حذف شد، اما پاک‌سازی بعضی فایل‌های آن ناموفق بود. لطفاً این مورد را به مدیریت فنی گزارش بده.');
      } else {
        toast('آموزش و فایل‌های وابسته حذف شدند.');
      }
    } else {
      toast('آموزش حذف شد.');
    }
    await showMyArea();
  }

  async function signedFileUrl(path) {
    const result = await clientFor(state.activeRole).storage.from('academy-files').createSignedUrl(path,3600);
    if (result.error) {
      console.warn('Could not sign academy file:',result.error);
      return '';
    }
    return result.data && result.data.signedUrl || '';
  }

  async function openCourse(courseId, lessonId) {
    state.page = 'course';
    main.innerHTML = '<section class="academy-loading-state"><span class="loading-spinner"></span><p>در حال باز کردن آموزش...</p></section>';
    const client = clientFor(state.activeRole);
    const courseResult = await client.from('academy_courses').select('*').eq('id',courseId).single();
    if (courseResult.error) throw courseResult.error;
    const course = courseResult.data;
    if (course.status !== 'published' && (!state.user || course.instructor_id !== state.user.id) && !state.isAdmin) {
      throw new Error('این آموزش هنوز منتشر نشده است.');
    }
    const [lessonsResult, teacherResult, filesResult] = await Promise.all([
      client.from('academy_lessons').select('*').eq('course_id',courseId).order('sort_order',{ascending:true}).order('created_at',{ascending:true}),
      client.from('academy_instructors').select('display_name,bio,expertise').eq('user_id',course.instructor_id).maybeSingle(),
      client.from('academy_lesson_files').select('*').eq('course_id',courseId).order('created_at',{ascending:true})
    ]);
    if (lessonsResult.error) throw lessonsResult.error;
    if (teacherResult.error) throw teacherResult.error;
    if (filesResult.error) throw filesResult.error;
    state.course = course;
    state.lessons = lessonsResult.data || [];
    state.selectedLesson = state.lessons.find(item => item.id === lessonId) || state.lessons[0] || null;
    state.lessonFiles = filesResult.data || [];
    state.instructor = teacherResult.data || state.instructor;
    await loadCourseInteractions(courseId);
    await renderCoursePage();
    if (lessonId && state.selectedLesson) {
      const target = $('#currentLesson');
      if (target) target.scrollIntoView({behavior:'smooth',block:'start'});
    }
  }

  async function loadCourseInteractions(courseId) {
    const client = clientFor(state.activeRole);
    const requests = [
      client.rpc('academy_get_course_feedback',{p_course_id:courseId}),
      client.from('academy_comments').select('*').eq('course_id',courseId).order('created_at',{ascending:true})
    ];
    if (state.user) {
      requests.push(client.from('academy_saved_courses').select('course_id').eq('course_id',courseId).eq('user_id',state.user.id).maybeSingle());
      requests.push(client.from('academy_bookmarks').select('course_id').eq('course_id',courseId).eq('user_id',state.user.id).maybeSingle());
    }
    const results = await Promise.all(requests);
    for (let index = 0; index < results.length; index++) {
      if (results[index].error) throw results[index].error;
    }
    const feedback = results[0].data || {};
    state.likes = Number(feedback.likes || 0);
    state.dislikes = Number(feedback.dislikes || 0);
    state.myVote = Number(feedback.my_vote || 0);
    state.reactions = Array.isArray(feedback.reactions) ? feedback.reactions : [];
    state.comments = results[1].data || [];
    state.saved = state.user ? !!results[2]?.data : false;
    state.bookmarked = state.user ? !!results[3]?.data : false;
  }

  function renderFileList(files) {
    return files.map(file => {
      const url = file.signedUrl || '';
      const image = String(file.mime_type || '').startsWith('image/');
      if (image && url) return '<a class="lesson-file" href="' + esc(url) + '" target="_blank" rel="noopener"><i class="bi bi-image"></i><span>' + esc(file.file_name) + '</span><small>مشاهده تصویر</small></a>';
      return '<div class="lesson-file"><i class="bi bi-file-earmark-pdf"></i><a href="' + esc(url || '#') + '" target="_blank" rel="noopener" ' + (!url ? 'aria-disabled="true"' : '') + '>' + esc(file.file_name) + '</a><small>' + fa((Number(file.size_bytes || 0)/1024/1024).toFixed(1)) + ' مگابایت</small></div>';
    }).join('');
  }

  function commentMarkup(comment, replies) {
    const teacherCanReply = state.user && state.user.id === state.course.instructor_id && !comment.parent_id;
    const replyMarkup = teacherCanReply
      ? '<form class="comment-reply-form" data-reply-form data-parent-id="' + esc(comment.id) + '"><textarea class="academy-textarea" name="body" maxlength="2000" required placeholder="پاسخ مدرس..."></textarea><button class="btn small secondary" type="submit">ارسال پاسخ</button></form>'
      : '';
    return '<article class="comment-item"><div class="comment-head"><b>' + esc(comment.author_name || 'عضو انجمن') + (teacherCanReply ? ' <span class="status-label approved">مدرس</span>' : '') + '</b><time>' + esc(formatDate(comment.created_at)) + '</time></div>' +
      '<div class="comment-body">' + esc(comment.body) + '</div>' +
      (replies || []).map(reply => '<div class="comment-reply"><div class="comment-head"><b>' + esc(reply.author_name || 'مدرس') + ' <span class="status-label approved">پاسخ مدرس</span></b><time>' + esc(formatDate(reply.created_at)) + '</time></div><div class="comment-body">' + esc(reply.body) + '</div></div>').join('') +
      replyMarkup + '</article>';
  }

  function renderComments() {
    const roots = state.comments.filter(comment => !comment.parent_id);
    return roots.map(root => commentMarkup(root,state.comments.filter(comment => comment.parent_id === root.id))).join('') ||
      '<div class="empty-state"><b>هنوز نظری ثبت نشده</b><span>اولین نفری باش که درباره این آموزش نظر می‌دهد.</span></div>';
  }

  function renderCoursePage() {
    const course = state.course;
    const lesson = state.selectedLesson;
    const lessons = state.lessons;
    const currentFiles = lesson ? state.lessonFiles.filter(file => file.lesson_id === lesson.id) : [];
    const filesForCurrent = Promise.all(currentFiles.map(async file => {
      file.signedUrl = await signedFileUrl(file.storage_path);
      return file;
    }));
    const totalLikes = state.likes;
    const totalDislikes = state.dislikes;
    const myVote = state.myVote;
    const myReactions = new Set(state.reactions.filter(item => item.mine).map(item => item.emoji));
    const reactionMarkup = state.reactions.map(item =>
      '<button class="reaction-pill ' + (myReactions.has(item.emoji) ? 'active' : '') + '" data-action="toggle-reaction" data-emoji="' + esc(item.emoji) + '">' +
        '<span>' + esc(item.emoji) + '</span><b>' + fa(item.count) + '</b></button>'
    ).join('');
    const lessonList = lessons.map((item,index) =>
      '<button class="lesson-item ' + (lesson && lesson.id === item.id ? 'active' : '') + '" data-action="select-lesson" data-lesson-id="' + esc(item.id) + '">' +
        '<i class="bi bi-play-circle"></i><span><b>' + fa(index+1) + '. ' + esc(item.title) + '</b><small>' + (item.video_url ? 'ویدیو و جزوه' : 'جزوه و فایل آموزشی') + '</small></span></button>'
    ).join('');
    const embed = lesson && lesson.video_url ? aparatEmbed(lesson.video_url) : '';
    main.innerHTML =
      '<div class="section-heading"><div><span class="eyebrow"><i class="bi bi-mortarboard"></i> آموزش انجمن</span><h2>' + esc(categoryLabel(course.category)) + '</h2></div><button class="btn ghost small" data-action="home"><i class="bi bi-arrow-right"></i> بازگشت به فهرست</button></div>' +
      '<div class="course-layout">' +
        '<div class="course-main">' +
          '<section class="course-intro"><h1>' + esc(course.title) + '</h1><p>' + esc(course.description || 'توضیحی برای این آموزش ثبت نشده است.') + '</p>' +
          '<div class="course-meta"><span><i class="bi bi-person-video3"></i> ' + esc(state.instructor && state.instructor.display_name || state.instructors[course.instructor_id] || 'مدرس انجمن') + '</span><span>' + (course.course_type === 'series' ? 'دوره چندجلسه‌ای' : 'آموزش مستقل') + '</span><span>' + esc(formatDate(course.created_at)) + '</span></div>' +
          '<div class="course-tags">' + (course.tags || []).map(tag => '<button type="button" data-action="filter-tag" data-tag="' + esc(tag) + '">#' + esc(tag) + '</button>').join('') + '</div></section>' +
          '<section id="currentLesson">' +
            '<div class="course-player-frame">' + (embed
              ? '<iframe src="' + esc(embed) + '" title="' + esc(lesson.title) + '" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'
              : '<div class="course-no-video"><div><i class="bi bi-journal-richtext"></i><p>' + (lesson ? 'برای این جلسه ویدیویی ثبت نشده است.' : 'هنوز جلسه‌ای برای این آموزش ساخته نشده است.') + '</p></div></div>') + '</div>' +
            (lesson ? '<article class="lesson-content"><h2>' + esc(lesson.title) + '</h2><div class="lesson-notes">' + esc(lesson.notes || 'برای این جلسه جزوه متنی ثبت نشده است.') + '</div><div class="lesson-files" id="lessonFiles">' + (currentFiles.length ? '<span class="panel-note">در حال آماده‌سازی فایل‌ها...</span>' : '') + '</div></article>' : '') +
          '</section>' +
          '<section class="panel">' +
            '<div class="panel-head"><h2>تعامل با آموزش</h2><span class="panel-note">' + fa(totalLikes) + ' پسند · ' + fa(totalDislikes) + ' نپسند</span></div>' +
            '<div class="course-tools">' +
              '<button class="btn ' + (myVote === 1 ? '' : 'secondary') + '" data-action="vote" data-vote="1"><i class="bi bi-hand-thumbs-up"></i> پسندیدن ' + fa(totalLikes) + '</button>' +
              '<button class="btn ' + (myVote === -1 ? '' : 'secondary') + '" data-action="vote" data-vote="-1"><i class="bi bi-hand-thumbs-down"></i> نپسندیدن ' + fa(totalDislikes) + '</button>' +
              '<button class="btn ' + (state.saved ? '' : 'secondary') + '" data-action="toggle-saved"><i class="bi bi-bookmark-plus"></i> ' + (state.saved ? 'ذخیره‌شده' : 'ذخیره آموزش') + '</button>' +
              '<button class="btn ' + (state.bookmarked ? '' : 'secondary') + '" data-action="toggle-bookmark"><i class="bi bi-star"></i> ' + (state.bookmarked ? 'نشان‌شده' : 'نشان‌کردن') + '</button>' +
            '</div>' +
            '<div class="panel-note">ذخیره و نشان‌کردن فقط لینک آموزش را به فهرست شخصی تو اضافه می‌کند؛ فایل ویدیویی کپی یا دانلود نمی‌شود.</div>' +
            '<div class="reaction-row">' + reactionMarkup + '</div>' +
            '<div class="reaction-row">' + QUICK_EMOJIS.map(emoji => '<button class="reaction-pill" data-action="toggle-reaction" data-emoji="' + esc(emoji) + '">' + esc(emoji) + '</button>').join('') + '</div>' +
            '<div class="reaction-add"><input class="academy-input" id="customReaction" maxlength="16" placeholder="😀" aria-label="ایموجی دلخواه"><button class="btn small secondary" data-action="custom-reaction">افزودن ایموجی</button></div>' +
          '</section>' +
          '<section class="comments-section"><h2>گفت‌وگو درباره آموزش</h2>' +
            (state.user ? '<form class="comment-form" id="academyCommentForm"><textarea class="academy-textarea" name="body" maxlength="2000" required placeholder="نظرت یا سوالت درباره این آموزش را بنویس..."></textarea><button class="btn small" type="submit">ثبت نظر</button></form>' : '<button class="btn secondary full" data-action="google-login">برای ثبت نظر وارد حساب انجمن شو</button>') +
            '<div class="comment-list" id="academyCommentList">' + renderComments() + '</div>' +
          '</section>' +
        '</div>' +
        '<aside class="course-sidebar"><h3>جلسات آموزش</h3><div class="lesson-list">' + (lessonList || '<p class="panel-note">جلسه‌ای ثبت نشده است.</p>') + '</div>' +
          '<div class="course-stats" style="margin-top:13px"><span><i class="bi bi-collection-play"></i> ' + fa(lessons.length) + ' جلسه</span><span><i class="bi bi-hash"></i> ' + esc(categoryLabel(course.category)) + '</span></div>' +
        '</aside>' +
      '</div>';

    filesForCurrent.then(files => {
      const host = $('#lessonFiles');
      if (host && state.page === 'course' && state.selectedLesson && state.selectedLesson.id === lesson.id) {
        host.innerHTML = renderFileList(files) || '';
      }
    }).catch(error => console.warn('Lesson file signing:',error));
  }

  async function requireUser() {
    if (state.user) return true;
    toast('برای این کار ابتدا وارد حساب انجمن شو.');
    await signInGoogle();
    return false;
  }

  async function toggleVote(value) {
    if (!await requireUser()) return;
    const client = clientFor(state.activeRole);
    let result;
    if (Number(state.myVote) === Number(value)) {
      result = await client.from('academy_course_votes').delete().eq('course_id',state.course.id).eq('user_id',state.user.id);
    } else if (state.myVote) {
      result = await client.from('academy_course_votes').update({vote:Number(value)}).eq('course_id',state.course.id).eq('user_id',state.user.id);
    } else {
      result = await client.from('academy_course_votes').insert({
        course_id:state.course.id,user_id:state.user.id,vote:Number(value)
      });
    }
    if (result.error) throw result.error;
    await refreshCourse();
  }

  async function toggleReaction(emoji) {
    if (!await requireUser()) return;
    emoji = String(emoji || '').trim();
    if (!emoji || emoji.length > 16) throw new Error('ایموجی معتبر وارد کن.');
    const client = clientFor(state.activeRole);
    const existing = state.reactions.find(item => item.mine && item.emoji === emoji);
    const result = existing
      ? await client.from('academy_reactions').delete().eq('course_id',state.course.id).eq('user_id',state.user.id).eq('emoji',emoji)
      : await client.from('academy_reactions').insert({course_id:state.course.id,user_id:state.user.id,emoji:emoji});
    if (result.error) throw result.error;
    await refreshCourse();
  }

  async function togglePrivateList(table, key) {
    if (!await requireUser()) return;
    const active = key === 'saved' ? state.saved : state.bookmarked;
    const client = clientFor(state.activeRole);
    const result = active
      ? await client.from(table).delete().eq('course_id',state.course.id).eq('user_id',state.user.id)
      : await client.from(table).insert({course_id:state.course.id,user_id:state.user.id});
    if (result.error) throw result.error;
    if (key === 'saved') state.saved = !active;
    else state.bookmarked = !active;
    await renderCoursePage();
    toast(active ? 'از فهرست شخصی حذف شد.' : 'به فهرست شخصی اضافه شد.');
  }

  async function postComment(form, parentId) {
    if (!await requireUser()) return;
    const body = String(new FormData(form).get('body') || '').trim();
    if (!body) throw new Error('متن نظر را بنویس.');
    if (parentId && state.user.id !== state.course.instructor_id) throw new Error('فقط مدرس می‌تواند به نظرها پاسخ بدهد.');
    const result = await clientFor(state.activeRole).from('academy_comments').insert({
      course_id:state.course.id,parent_id:parentId || null,user_id:state.user.id,
      author_name:state.user.name || 'عضو انجمن',body:body
    });
    if (result.error) throw result.error;
    await refreshCourse();
    toast(parentId ? 'پاسخ مدرس ثبت شد.' : 'نظر ثبت شد.');
  }

  async function refreshCourse() {
    const courseId = state.course.id;
    const lessonId = state.selectedLesson && state.selectedLesson.id;
    await openCourse(courseId,lessonId);
  }

  async function loadAdminApplications() {
    const host = $('#academyAdminApplications');
    if (!host || !state.isAdmin) return;
    const result = await clientFor(state.activeRole).from('academy_instructor_applications')
      .select('*').eq('status','pending').order('created_at',{ascending:true});
    if (result.error) throw result.error;
    if (!result.data || !result.data.length) {
      host.innerHTML = '<div class="empty-state"><b>درخواست در انتظاری وجود ندارد</b><span>درخواست‌های جدید اینجا نمایش داده می‌شوند.</span></div>';
      return;
    }
    host.innerHTML = result.data.map(item => {
      const samples = Array.isArray(item.samples) ? item.samples : [];
      return '<article class="admin-application" data-application-id="' + esc(item.id) + '">' +
        '<h3>' + esc(item.display_name) + '</h3><p>' + esc(item.expertise) + '</p><p>' + esc(item.bio) + '</p>' +
        '<div class="application-samples">' + samples.map(sample =>
          '<div class="sample-box"><h4>' + esc(sample.title || 'نمونه آموزشی') + '</h4><small>' + (sample.type === 'video' ? 'ویدیوی آنلاین' : 'جزوه / آموزش آنلاین') + '</small><br><a href="' + esc(sample.url) + '" target="_blank" rel="noopener noreferrer">مشاهده نمونه ↗</a></div>'
        ).join('') + '</div>' +
        '<div class="admin-application-actions"><button class="btn small" data-action="review-application" data-application-id="' + esc(item.id) + '" data-status="approved">تأیید مدرس</button><button class="btn danger small" data-action="review-application" data-application-id="' + esc(item.id) + '" data-status="rejected">رد درخواست</button></div>' +
      '</article>';
    }).join('');
  }

  async function reviewApplication(id, status) {
    if (!state.isAdmin) throw new Error('فقط مدیریت می‌تواند درخواست مدرس را بررسی کند.');
    const note = status === 'rejected' ? (window.prompt('دلیل رد درخواست (اختیاری):') || '') : '';
    const result = await clientFor(state.activeRole).from('academy_instructor_applications')
      .update({status:status,review_note:note,reviewed_by:state.user.id,reviewed_at:new Date().toISOString()})
      .eq('id',id).eq('status','pending');
    if (result.error) throw result.error;
    toast(status === 'approved' ? 'مدرس تأیید شد.' : 'درخواست رد شد.');
    await loadAdminApplications();
  }

  function closeModal() { modalHost.innerHTML = ''; }
  async function reloadHome() {
    await initializeAuth();
    await loadCourses();
    syncAccount();
    renderHome();
  }

  async function loadLanding() {
    const cached = readPublicCache('courses');
    const hasCachedCourses = applyCachedCourses(cached);
    if (hasCachedCourses) {
      renderHome();
      setSyncStatus('آخرین اطلاعات ذخیره‌شده نمایش داده می‌شود؛ در حال بررسی نسخه جدید...', 0);
    } else {
      main.innerHTML = '<section class="academy-loading-state"><span class="loading-spinner"></span><p>در حال دریافت آخرین آموزش‌ها...</p></section>';
    }
    try {
      await loadCourses();
      if (state.page === 'home') {
        if (hasCachedCourses) renderCourseGrid();
        else renderHome();
      }
      setSyncStatus(hasCachedCourses ? 'اطلاعات آموزش‌ها به‌روز شد.' : '', hasCachedCourses ? 1800 : 0);
    } catch (error) {
      if (!hasCachedCourses) throw error;
      console.warn('Academy background course refresh failed:', error);
      setSyncStatus('اتصال برقرار نشد؛ آخرین اطلاعات ذخیره‌شده نمایش داده می‌شود.', 4500);
    }
  }

  function handleClick(event) {
    const button = event.target.closest('[data-action],[data-category]');
    if (!button) return;
    if (button.hasAttribute('data-category')) {
      state.category = button.dataset.category || 'all';
      state.tag = '';
      renderHome();
      return;
    }
    const action = button.dataset.action;
    if (action === 'google-login') signInGoogle().catch(error => showError(error,'ورود با گوگل انجام نشد.'));
    else if (action === 'apply-teacher') {
      if (!state.user) signInGoogle().catch(showError);
      else modalHost.innerHTML = applicationFormMarkup();
    } else if (action === 'close-modal') closeModal();
    else if (action === 'home') loadLanding().catch(showError);
    else if (action === 'my-area') showMyArea().catch(showError);
    else if (action === 'saved-list') showSavedList().catch(showError);
    else if (action === 'open-course') openCourse(button.dataset.courseId).catch(error => {
      showError(error,'باز کردن آموزش ممکن نشد.');
      loadLanding().catch(console.error);
    });
    else if (action === 'clear-tag') { state.tag=''; renderHome(); }
    else if (action === 'filter-tag') { state.tag=button.dataset.tag||''; state.category='all'; state.query=''; renderHome(); }
    else if (action === 'add-lesson') addLessonModal(button.dataset.courseId);
    else if (action === 'toggle-publish') toggleCoursePublish(button).catch(showError);
    else if (action === 'delete-course') deleteCourse(button.dataset.courseId).catch(showError);
    else if (action === 'review-application') reviewApplication(button.dataset.applicationId,button.dataset.status).catch(showError);
    else if (action === 'select-lesson') openCourse(state.course.id,button.dataset.lessonId).catch(showError);
    else if (action === 'vote') toggleVote(Number(button.dataset.vote)).catch(showError);
    else if (action === 'toggle-reaction') toggleReaction(button.dataset.emoji).catch(showError);
    else if (action === 'custom-reaction') {
      const value = $('#customReaction') && $('#customReaction').value;
      toggleReaction(value).catch(showError);
    } else if (action === 'toggle-saved') togglePrivateList('academy_saved_courses','saved').catch(showError);
    else if (action === 'toggle-bookmark') togglePrivateList('academy_bookmarks','bookmark').catch(showError);
  }


  document.addEventListener('error', event => {
    const image = event.target;
    if (!image || !image.matches || !image.matches('.academy-teacher-avatar-image')) return;
    const host = image.parentElement;
    if (!host || host.querySelector('.academy-teacher-avatar-fallback')) return;
    image.remove();
    const fallback = document.createElement('span');
    fallback.className = 'academy-teacher-avatar-fallback';
    fallback.setAttribute('aria-hidden', 'true');
    fallback.textContent = teacherInitials(image.alt);
    host.insertBefore(fallback, host.firstChild);
  }, true);

  document.addEventListener('click', event => {
    handleClick(event);
    if (event.target.matches('[data-modal-backdrop]')) closeModal();
  });

  document.addEventListener('input', event => {
    if (event.target.id === 'academySearch') {
      state.query = event.target.value || '';
      renderCourseGrid();
    } else if (event.target.id === 'academyTeacherSearch') {
      state.teacherSearch = event.target.value || '';
      renderTeacherDirectoryGrid();
    }
  });

  document.addEventListener('change', event => {
    if (event.target.id === 'academyCategory') {
      state.category = event.target.value || 'all';
      state.tag = '';
      if (state.page === 'teacher') renderCourseGrid();
      else renderHome();
    } else if (event.target.id === 'academyTeacherVerifiedOnly') {
      state.teacherVerifiedOnly = event.target.checked;
      renderTeacherDirectoryGrid();
    }
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id === 'teacherApplicationForm') {
      event.preventDefault();
      const submit = form.querySelector('[type=submit]');
      if (submit) submit.disabled = true;
      submitApplication(form).catch(error => {
        const host = $('#applicationError');
        if (host) host.textContent = error.message || 'ثبت درخواست ناموفق بود.';
        if (submit) submit.disabled = false;
      });
    } else if (form.id === 'academyCourseForm') {
      event.preventDefault();
      const submit = form.querySelector('[type=submit]');
      if (submit) submit.disabled = true;
      createCourse(form).catch(error => {
        const host = $('#courseCreateError');
        if (host) host.textContent = error.message || 'ساخت آموزش ناموفق بود.';
        if (submit) submit.disabled = false;
      });
    } else if (form.id === 'academyAddLessonForm') {
      event.preventDefault();
      const submit = form.querySelector('[type=submit]');
      if (submit) submit.disabled = true;
      createLesson(form).catch(error => {
        const host = $('#addLessonError');
        if (host) host.textContent = error.message || 'افزودن جلسه ناموفق بود.';
        if (submit) submit.disabled = false;
      });
    } else if (form.id === 'academyCommentForm') {
      event.preventDefault();
      const submit = form.querySelector('[type=submit]');
      if (submit) submit.disabled = true;
      postComment(form,null).catch(error => { showError(error); if (submit) submit.disabled = false; });
    } else if (form.matches('[data-reply-form]')) {
      event.preventDefault();
      const submit = form.querySelector('[type=submit]');
      if (submit) submit.disabled = true;
      postComment(form,form.dataset.parentId).catch(error => { showError(error); if (submit) submit.disabled = false; });
    }
  });

  async function init() {
    if (!window.supabase || !window.supabase.createClient) {
      main.innerHTML = '<div class="empty-state"><b>کتابخانه اتصال بارگذاری نشد</b><span>کتابخانه موردنیاز بارگذاری نشد؛ اتصال اینترنت را بررسی کن.</span></div>';
      return;
    }
    const preferred = activeRoleFromStorage();
    // Public content is fetched with anon permissions; user sessions are checked independently.
    publicReadClient = window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{
      auth:{
        storageKey:'ec-public-read-academy-v1',
        persistSession:false,
        autoRefreshToken:false,
        detectSessionInUrl:false
      }
    });
    ROLES.forEach(role => {
      clients[role] = window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{
        auth:{
          storageKey:'ec-auth-v1-' + role,
          persistSession:true,
          autoRefreshToken:true,
          detectSessionInUrl:role === preferred
        }
      });
    });

    // Never let account/session checks delay public cached content.
    const authTask = initializeAuth().catch(error => {
      console.warn('Academy account initialization failed:',error);
      syncAccount();
    });
    syncAcademyNavigation();

    try {
      if (ACADEMY_VIEW === 'teachers') {
        const cached = readPublicCache('teachers');
        const hasCached = applyCachedTeacherDirectory(cached);
        if (hasCached) {
          renderTeacherDirectory();
          setSyncStatus('آخرین فهرست ذخیره‌شده نمایش داده می‌شود؛ در حال بررسی نسخه جدید...', 0);
        } else {
          main.innerHTML = '<section class="academy-loading-state"><span class="loading-spinner"></span><p>در حال دریافت فهرست مدرس‌ها...</p></section>';
        }
        try {
          await loadTeacherDirectory();
          if (state.page === 'teachers') {
            if (hasCached) refreshTeacherDirectoryView();
            else renderTeacherDirectory();
          }
          setSyncStatus(hasCached ? 'فهرست مدرس‌ها به‌روز شد.' : '', hasCached ? 1800 : 0);
        } catch (error) {
          if (!hasCached) throw error;
          console.warn('Academy background teacher refresh failed:',error);
          setSyncStatus('اتصال برقرار نشد؛ آخرین فهرست ذخیره‌شده نمایش داده می‌شود.',4500);
        }
      } else if (ACADEMY_VIEW === 'teacher') {
        const cached = readPublicCache('teacher:' + TEACHER_ID);
        const hasCached = applyCachedTeacherProfile(cached);
        if (hasCached) {
          renderTeacherProfile();
          setSyncStatus('آخرین صفحه ذخیره‌شده نمایش داده می‌شود؛ در حال بررسی نسخه جدید...',0);
        } else {
          main.innerHTML = '<section class="academy-loading-state"><span class="loading-spinner"></span><p>در حال دریافت صفحه مدرس...</p></section>';
        }
        try {
          await loadTeacherProfile(TEACHER_ID);
          if (state.page === 'teacher') {
            if (hasCached) refreshTeacherProfileView();
            else renderTeacherProfile();
          }
          setSyncStatus(hasCached ? 'صفحه مدرس به‌روز شد.' : '',hasCached ? 1800 : 0);
        } catch (error) {
          if (!hasCached) throw error;
          console.warn('Academy background teacher profile refresh failed:',error);
          setSyncStatus('اتصال برقرار نشد؛ آخرین صفحه ذخیره‌شده نمایش داده می‌شود.',4500);
        }
      } else if (ACADEMY_VIEW === 'not-found') {
        renderTeacherNotFound();
      } else {
        const cached = readPublicCache('courses');
        const hasCached = applyCachedCourses(cached);
        if (hasCached) {
          renderHome();
          setSyncStatus('آخرین اطلاعات ذخیره‌شده نمایش داده می‌شود؛ در حال بررسی نسخه جدید...',0);
        } else {
          main.innerHTML = '<section class="academy-loading-state"><span class="loading-spinner"></span><p>در حال دریافت آخرین آموزش‌ها...</p></section>';
        }
        try {
          await loadCourses();
          if (state.page === 'home') {
            if (hasCached) renderCourseGrid();
            else renderHome();
          }
          setSyncStatus(hasCached ? 'اطلاعات آموزش‌ها به‌روز شد.' : '',hasCached ? 1800 : 0);
        } catch (error) {
          if (!hasCached) throw error;
          console.warn('Academy background course refresh failed:',error);
          setSyncStatus('اتصال برقرار نشد؛ آخرین اطلاعات ذخیره‌شده نمایش داده می‌شود.',4500);
        }
      }
    } catch (error) {
      console.error(error);
      const errorMessage = error && error.message ? error.message : 'خطای نامشخصی رخ داد.';
      const errorCode = error && error.code ? String(error.code) : '';
      const missingSchema = errorCode === '42P01' || errorCode === '42703' ||
        /relation .* does not exist|column .* does not exist|schema cache/i.test(errorMessage);
      const diagnosticHint = missingSchema
        ? 'به‌نظر می‌رسد بخشی از ساختار دیتابیس آموزش‌ها وجود ندارد یا در schema cache در دسترس نیست؛ migration مربوط به آموزش‌ها را بررسی کن.'
        : 'این خطا لزوماً به migration مربوط نیست. جزئیات فنی آن در Console مرورگر ثبت شده است.';
      main.innerHTML = '<div class="empty-state"><i class="bi bi-cloud-slash"></i><b>دریافت اطلاعات آموزش‌ها ممکن نشد</b><span>' +
        esc(errorMessage) +
        '</span><p class="panel-note">' + esc(diagnosticHint) + '</p><a class="btn secondary" href="index.html">بازگشت به انجمن</a></div>';
    }
    // Authentication continues independently; its result updates the account controls and CTA.
    await authTask;
  }

  init();
})();