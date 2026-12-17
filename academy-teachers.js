/* Editors Community — public academy teacher directory */
(function () {
  'use strict';

  const SUPABASE_URL = 'https://vtjgszcsmlwjtmebwqnp.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_veS_CVztSF6t5f1b-TaLwQ_9nXFaHz1';
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const grid = $('#teachersGrid');
  const search = $('#teacherSearch');
  const filter = $('#teacherFilter');
  const resultCount = $('#teacherResultCount');
  const state = { teachers: [], query: '', filter: 'all' };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fa(value) {
    return String(value == null ? '' : value).replace(/\d/g, function (digit) {
      return '۰۱۲۳۴۵۶۷۸۹'[Number(digit)];
    });
  }

  function safeImageUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const parsed = new URL(value.trim(), window.location.origin);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (_) {
      return '';
    }
  }

  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map(function (part) { return Array.from(part)[0] || ''; }).join('') || 'مد';
  }

  function visibleTeachers() {
    const query = state.query.trim().toLocaleLowerCase();
    return state.teachers.filter(function (teacher) {
      if (state.filter === 'verified' && !teacher.is_verified) return false;
      if (!query) return true;
      const searchable = [teacher.display_name, teacher.expertise, teacher.bio].join(' ').toLocaleLowerCase();
      return query.split(/\s+/).filter(Boolean).every(function (term) { return searchable.includes(term); });
    });
  }

  function cardMarkup(teacher) {
    const imageUrl = safeImageUrl(teacher.avatar_url);
    const fallbackText = teacher.avatar_emoji || initials(teacher.display_name);
    const countKnown = Number.isInteger(teacher.course_count);
    const countLabel = countKnown
      ? (fa(teacher.course_count) + ' آموزش')
      : 'آمار آموزش‌ها نامشخص';
    const actionLabel = countKnown && teacher.course_count === 0
      ? 'هنوز آموزشی منتشر نشده'
      : 'مشاهده آموزش‌ها';
    const href = 'academy.html?instructor=' + encodeURIComponent(teacher.user_id);
    const verifiedBadge = teacher.is_verified
      ? '<span class="teacher-verified-badge"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> تیک آبی</span>'
      : '';
    const avatar = imageUrl
      ? '<img class="teacher-avatar-photo" src="' + escapeHtml(imageUrl) + '" alt="' + escapeHtml(teacher.display_name) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">'
      : '<div class="teacher-avatar-fallback" aria-hidden="true"><span>' + escapeHtml(fallbackText) + '</span></div>';

    return '<article class="teacher-card">' +
      '<a class="teacher-card-link" href="' + href + '" aria-label="مشاهده آموزش‌های ' + escapeHtml(teacher.display_name) + '">' +
        '<div class="teacher-card-media">' +
          avatar +
          '<div class="teacher-card-badges">' +
            '<span class="teacher-course-badge"><i class="bi bi-collection-play" aria-hidden="true"></i> ' + countLabel + '</span>' +
            verifiedBadge +
          '</div>' +
          '<div class="teacher-card-title"><small>مدرس آموزشگاه انجمن</small><h3>' + escapeHtml(teacher.display_name) + '</h3></div>' +
        '</div>' +
        '<div class="teacher-card-info">' +
          '<p class="teacher-expertise">' + escapeHtml(teacher.expertise || 'تخصص ثبت نشده است') + '</p>' +
          '<p class="teacher-bio">' + escapeHtml(teacher.bio || 'این مدرس تجربه و آموزش‌های خود را در آموزشگاه انجمن به اشتراک می‌گذارد.') + '</p>' +
          '<span class="teacher-card-action"><span>' + actionLabel + '</span><i class="bi bi-arrow-left" aria-hidden="true"></i></span>' +
        '</div>' +
      '</a>' +
    '</article>';
  }

  function render() {
    if (!grid) return;
    const items = visibleTeachers();
    if (resultCount) resultCount.textContent = fa(items.length) + ' مدرس';
    if (!items.length) {
      const hasTeachers = state.teachers.length > 0;
      grid.innerHTML = hasTeachers
        ? '<div class="teachers-empty"><i class="bi bi-search"></i><b>مدرسی پیدا نشد</b><p>عبارت جست‌وجو یا فیلتر را تغییر بده.</p></div>'
        : '<div class="teachers-empty"><i class="bi bi-mortarboard"></i><b>هنوز مدرسی ثبت نشده است</b><p>با ثبت و تأیید درخواست تدریس، اولین مدرس این بخش باش.</p><a href="academy.html">رفتن به آموزشگاه</a></div>';
      return;
    }
    grid.innerHTML = items.map(cardMarkup).join('');
  }

  async function loadDirectory() {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('کتابخانه اتصال بارگذاری نشد.');
    }

    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storageKey: 'ec-public-academy-teachers-v1',
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    });

    const teacherResult = await client.from('academy_instructors')
      .select('user_id,display_name,bio,expertise,approved_at')
      .order('approved_at', { ascending: false });

    if (teacherResult.error) throw teacherResult.error;
    const teachers = teacherResult.data || [];
    const ids = teachers.map(function (teacher) { return teacher.user_id; });

    let profileById = {};
    if (ids.length) {
      const profileResult = await client.from('public_editors')
        .select('id,avatar_url,avatar_emoji,is_verified')
        .in('id', ids);

      if (profileResult.error) {
        console.warn('Public teacher profile details unavailable:', profileResult.error);
      } else {
        (profileResult.data || []).forEach(function (profile) {
          profileById[profile.id] = profile;
        });
      }
    }

    const countsById = {};
    for (let start = 0; start < teachers.length; start += 6) {
      const batch = teachers.slice(start, start + 6);
      const results = await Promise.all(batch.map(async function (teacher) {
        const response = await client.from('academy_courses')
          .select('id', { count: 'exact', head: true })
          .eq('instructor_id', teacher.user_id)
          .eq('status', 'published');
        if (response.error) {
          console.warn('Course count unavailable for teacher:', teacher.user_id, response.error);
          return [teacher.user_id, null];
        }
        return [teacher.user_id, Number.isInteger(response.count) ? response.count : 0];
      }));
      results.forEach(function (entry) { countsById[entry[0]] = entry[1]; });
    }

    state.teachers = teachers.map(function (teacher) {
      const profile = profileById[teacher.user_id] || {};
      return {
        user_id: teacher.user_id,
        display_name: teacher.display_name,
        bio: teacher.bio,
        expertise: teacher.expertise,
        approved_at: teacher.approved_at,
        avatar_url: profile.avatar_url || '',
        avatar_emoji: profile.avatar_emoji || '',
        is_verified: profile.is_verified === true,
        course_count: Object.prototype.hasOwnProperty.call(countsById, teacher.user_id)
          ? countsById[teacher.user_id]
          : null
      };
    });

    state.teachers.sort(function (a, b) {
      if (a.is_verified !== b.is_verified) return a.is_verified ? -1 : 1;
      const aCount = Number.isInteger(a.course_count) ? a.course_count : -1;
      const bCount = Number.isInteger(b.course_count) ? b.course_count : -1;
      if (aCount !== bCount) return bCount - aCount;
      return new Date(b.approved_at).getTime() - new Date(a.approved_at).getTime();
    });

    const total = state.teachers.length;
    const verified = state.teachers.filter(function (teacher) { return teacher.is_verified; }).length;
    const knownCounts = state.teachers.every(function (teacher) { return Number.isInteger(teacher.course_count); });
    const courseTotal = state.teachers.reduce(function (sum, teacher) {
      return sum + (Number.isInteger(teacher.course_count) ? teacher.course_count : 0);
    }, 0);

    const totalNode = $('#teacherTotal');
    const verifiedNode = $('#teacherVerified');
    const coursesNode = $('#teacherCourses');
    if (totalNode) totalNode.textContent = fa(total);
    if (verifiedNode) verifiedNode.textContent = fa(verified);
    if (coursesNode) coursesNode.textContent = knownCounts ? fa(courseTotal) : '—';

    render();
  }

  if (search) search.addEventListener('input', function () {
    state.query = search.value || '';
    render();
  });
  if (filter) filter.addEventListener('change', function () {
    state.filter = filter.value || 'all';
    render();
  });

  document.addEventListener('error', function (event) {
    if (!event.target || !event.target.matches || !event.target.matches('.teacher-avatar-photo')) return;
    const image = event.target;
    image.remove();
    const media = image.closest('.teacher-card-media');
    if (!media || media.querySelector('.teacher-avatar-fallback')) return;
    const name = image.alt || '';
    const fallback = document.createElement('div');
    fallback.className = 'teacher-avatar-fallback';
    fallback.setAttribute('aria-hidden', 'true');
    const mark = document.createElement('span');
    mark.textContent = initials(name);
    fallback.appendChild(mark);
    media.insertBefore(fallback, media.firstChild);
  }, true);

  loadDirectory().catch(function (error) {
    console.error('Teacher directory could not be loaded:', error);
    if (grid) {
      grid.innerHTML = '<div class="teachers-error"><i class="bi bi-cloud-slash"></i><b>دریافت فهرست مدرس‌ها ممکن نشد</b><p>' +
        escapeHtml(error && error.message ? error.message : 'اتصال به سرور را بررسی و دوباره تلاش کن.') +
        '</p><a href="academy.html">بازگشت به آموزشگاه</a></div>';
    }
    if (resultCount) resultCount.textContent = '';
  });
})();