// أداة تنظيف النصوص لمنع حقن HTML/XSS
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
window.escapeHtml = escapeHtml;
function safeUrl(raw) {
  const s = String(raw ?? '').trim();
  if (/^(https?:\/\/|tel:|mailto:)/i.test(s)) return s;
  return '#';
}
window.safeUrl = safeUrl;

const SB_URL = 'https://qnzmgybtysahnlfzhozz.supabase.co';
    const SB_KEY = 'sb_publishable_6bIOMApXiu-l74eYXRkjSw_qTPZHFlg';

    const DEFAULT_STATE = {
      announcement: '',
      ramadanMode: false,
      monthlyStars: [],
      socialLinks: [],
      circles: [],
      students: [],
      archives: []
    };

    let state = JSON.parse(localStorage.getItem('ku_app_v2') || 'null') || DEFAULT_STATE;
    let activeView = 'public', mode = 'home', adhkarCat = 'all', showMoreAdhkar = false;
    let gateTarget = 'teacher', pinnedCircleIds = JSON.parse(localStorage.getItem('ku_pinned_circles') || '[]'), activeCircleId = (pinnedCircleIds[0] || ''), currentStudentId = null, selectedRecType = 'حفظ', spFilter = 'all', spMonthKey = 'current', spAnimateAttendance = true;
    window._kuCirclePasswords = Object.assign({}, JSON.parse(localStorage.getItem('ku_pinned_circle_pwds') || '{}'));
    function savePinnedCircles() {
      localStorage.setItem('ku_pinned_circles', JSON.stringify(pinnedCircleIds));
      const kept = {};
      pinnedCircleIds.forEach(id => { if (window._kuCirclePasswords && window._kuCirclePasswords[id]) kept[id] = window._kuCirclePasswords[id]; });
      localStorage.setItem('ku_pinned_circle_pwds', JSON.stringify(kept));
    }
    const openAdhkarTitles = new Set();
    const counts = {};
    let selectedTeacherDay = 0;
    let teacherSubView = 'home';
    let tspMonthKey = 'current';
    let smFullJuz = false;
    let editingRecIdx = null;
    let selectedRecDay = 1;
    let isSavingRec = false;
    let selectedRecGrade = 'ممتاز';
    let smFullSurah = false;
    let smQueue = [];
    let smSelectedSurah = null;
    let editingArchiveId = null;
    let voiceRec = { active: false, timer: null, secs: 0, recorder: null, chunks: [], url: null };

    const QURAN_SURAHS = [
      [1,'الفاتحة',7],[2,'البقرة',286],[3,'آل عمران',200],[4,'النساء',176],[5,'المائدة',120],[6,'الأنعام',165],
      [7,'الأعراف',206],[8,'الأنفال',75],[9,'التوبة',129],[10,'يونس',109],[11,'هود',123],[12,'يوسف',111],
      [13,'الرعد',43],[14,'إبراهيم',52],[15,'الحجر',99],[16,'النحل',128],[17,'الإسراء',111],[18,'الكهف',110],
      [19,'مريم',98],[20,'طه',135],[21,'الأنبياء',112],[22,'الحج',78],[23,'المؤمنون',118],[24,'النور',64],
      [25,'الفرقان',77],[26,'الشعراء',227],[27,'النمل',93],[28,'القصص',88],[29,'العنكبوت',69],[30,'الروم',60],
      [31,'لقمان',34],[32,'السجدة',30],[33,'الأحزاب',73],[34,'سبأ',54],[35,'فاطر',45],[36,'يس',83],
      [37,'الصافات',182],[38,'ص',88],[39,'الزمر',75],[40,'غافر',85],[41,'فصلت',54],[42,'الشورى',53],
      [43,'الزخرف',89],[44,'الدخان',59],[45,'الجاثية',37],[46,'الأحقاف',35],[47,'محمد',38],[48,'الفتح',29],
      [49,'الحجرات',18],[50,'ق',45],[51,'الذاريات',60],[52,'الطور',49],[53,'النجم',62],[54,'القمر',55],
      [55,'الرحمن',78],[56,'الواقعة',96],[57,'الحديد',29],[58,'المجادلة',22],[59,'الحشر',24],[60,'الممتحنة',13],
      [61,'الصف',14],[62,'الجمعة',11],[63,'المنافقون',11],[64,'التغابن',18],[65,'الطلاق',12],[66,'التحريم',12],
      [67,'الملك',30],[68,'القلم',52],[69,'الحاقة',52],[70,'المعارج',44],[71,'نوح',28],[72,'الجن',28],
      [73,'المزمل',20],[74,'المدثر',56],[75,'القيامة',40],[76,'الإنسان',31],[77,'المرسلات',50],[78,'النبأ',40],
      [79,'النازعات',46],[80,'عبس',42],[81,'التكوير',29],[82,'الانفطار',19],[83,'المطففين',36],[84,'الانشقاق',25],
      [85,'البروج',22],[86,'الطارق',17],[87,'الأعلى',19],[88,'الغاشية',26],[89,'الفجر',30],[90,'البلد',20],
      [91,'الشمس',15],[92,'الليل',21],[93,'الضحى',11],[94,'الشرح',8],[95,'التين',8],[96,'العلق',19],
      [97,'القدر',5],[98,'البينة',8],[99,'الزلزلة',8],[100,'العاديات',11],[101,'القارعة',11],[102,'التكاثر',8],
      [103,'العصر',3],[104,'الهمزة',9],[105,'الفيل',5],[106,'قريش',4],[107,'الماعون',7],[108,'الكوثر',3],
      [109,'الكافرون',6],[110,'النصر',3],[111,'المسد',5],[112,'الإخلاص',4],[113,'الفلق',5],[114,'الناس',6]
    ];

    function recalcStudentAtt(s, totalDays) {
      const days = totalDays || 12;
      if (!Array.isArray(s.attGrid)) s.attGrid = Array(days).fill('');
      while (s.attGrid.length < days) s.attGrid.push('');
      const slice = s.attGrid.slice(0, days);
      const pCnt = slice.filter(x => x === 'p').length;
      const eCnt = slice.filter(x => x === 'e').length;
      const aCnt = slice.filter(x => x === 'a').length;
      const marked = pCnt + eCnt + aCnt;
      s.absences = aCnt;
      s.attendance = marked > 0 ? Math.max(0, Math.round(((pCnt + eCnt * 0.5) / marked) * 100)) : 0;
    }

    
    window._sbPushTimer = null;
    window._sbSyncing = false;
    window._sbPendingPush = false;
    window._srvLog = window._srvLog || [];
    window._srvLastSyncTime = window._srvLastSyncTime || 'لم تتم بعد';
    window._kuDirectorPassHash = window._kuDirectorPassHash || null;
    window._kuCirclePasswords = window._kuCirclePasswords || {};
    window._kuRawMeta = window._kuRawMeta || {};

    function setSyncBadge(text) {
      const el = document.getElementById('syncBadge');
      if (el) el.textContent = text;
    }

    function updateServerBadges(stateKind, label, msText) {
      const badge = document.getElementById('srvStatusBadge');
      const pingEl = document.getElementById('srvPingMs');
      const lastEl = document.getElementById('srvLastSync');
      if (pingEl && msText !== undefined) pingEl.textContent = msText;
      if (lastEl) lastEl.textContent = window._srvLastSyncTime;
      const uEl = document.getElementById('srvUsersCount');
      if (uEl && typeof state !== 'undefined') uEl.textContent = `${(state.students || []).length} طالب · ${(state.circles || []).length} حلقة`;
      const lEl = document.getElementById('srvLoadLabel');
      if (lEl && msText !== undefined) {
        const num = parseInt(String(msText), 10);
        if (isNaN(num)) { lEl.textContent = 'أوفلاين'; lEl.className = 'text-xs font-extrabold text-[#9A7336] pt-1'; }
        else if (num < 1200) { lEl.textContent = 'لا يوجد ضغط (ممتاز)'; lEl.className = 'text-xs font-extrabold text-[#19548A] dark:text-[#6DABC6] pt-1'; }
        else if (num <= 2500) { lEl.textContent = 'ضغط متوسط'; lEl.className = 'text-xs font-extrabold text-[#9A7336] pt-1'; }
        else { lEl.textContent = 'ضغط عالي'; lEl.className = 'text-xs font-extrabold text-rose-600 pt-1'; }
      }
      if (badge) {
        badge.textContent = label;
        const cls = stateKind === 'ok'
          ? 'bg-[#19548A] text-white'
          : stateKind === 'err'
            ? 'bg-rose-600 text-white'
            : 'bg-[#9A7336] text-white';
        badge.className = `px-2.5 py-1 rounded-full ${cls} text-[10px] font-extrabold`;
      }
    }

    async function sha256Hex(str) {
      const buf = new TextEncoder().encode((str || '').trim());
      const hash = await crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    async function sbRpc(fnName, body) {
      const res = await fetch(`${SB_URL}/rest/v1/rpc/${fnName}`, {
        method: 'POST',
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error(`RPC ${fnName} HTTP ${res.status}`);
      const txt = await res.text();
      return txt.trim() ? JSON.parse(txt) : null;
    }

    function mapOldAttCode(v) {
      if (v === 'present' || v === 'p') return 'p';
      if (v === 'excused' || v === 'e') return 'e';
      if (v === 'absent' || v === 'a') return 'a';
      return '';
    }

    function reverseAttCode(v) {
      if (v === 'p') return 'present';
      if (v === 'e') return 'excused';
      if (v === 'a') return 'absent';
      return 'none';
    }

    function mapOldTasmiType(v) {
      const s = (v || '').toString().toLowerCase();
      if (s === 'rev' || s === 'review' || s.includes('مراجع')) return 'مراجعة';
      if (s === 'til' || s === 'tilawa' || s.includes('تلاو')) return 'تلاوة';
      return 'حفظ';
    }

    function reverseTasmiType(v) {
      const s = (v || '').toString();
      if (s.includes('مراجع')) return 'review';
      if (s.includes('تلاو')) return 'tilawa';
      return 'new';
    }

    function parseOldMonthToUi(mObj) {
      const daysCount = Math.max(12, Math.min(30, Number(mObj?.daysCount) || 12));
      const attRaw = mObj?.attendance || {};
      const tasmiRaw = mObj?.tasmi || {};
      const attGrid = [];
      let pCnt = 0, eCnt = 0, aCnt = 0;
      for (let d = 1; d <= daysCount; d++) {
        const code = mapOldAttCode(attRaw[String(d)]);
        attGrid.push(code);
        if (code === 'p') pCnt++;
        else if (code === 'e') eCnt++;
        else if (code === 'a') aCnt++;
      }
      const totalMarked = pCnt + eCnt + aCnt;
      const attPct = totalMarked > 0 ? Math.round(((pCnt + eCnt * 0.5) / totalMarked) * 100) : 100;
      const recitations = [];
      for (let d = 1; d <= 30; d++) {
        const t = tasmiRaw[String(d)];
        if (t && typeof t === 'object' && (t.text || '').toString().trim()) {
          recitations.push({
            day: d,
            type: mapOldTasmiType(t.type),
            surah: (t.text || '').toString().trim(),
            range: (t.pages || '').toString().trim(),
            pages: (t.pages || '').toString().trim(),
            grade: (t.grade || 'ممتاز').toString(),
            note: (t.note || '').toString(),
            date: (t.date || '').toString()
          });
        }
      }
      return { attGrid, attPct, absences: aCnt, recitations, daysCount };
    }

    function buildCircleFromOld(cRaw) {
      const cid = String(cRaw.id || '');
      const studentsRaw = Array.isArray(cRaw.students) ? cRaw.students : [];
      let maxDays = 12;
      const mappedStudents = studentsRaw.map(sRaw => {
        const months = (sRaw.months && typeof sRaw.months === 'object') ? sRaw.months : {};
        const monthKeys = Object.keys(months);
        const activeKey = (sRaw.activeMonthKey && months[sRaw.activeMonthKey])
          ? sRaw.activeMonthKey
          : (monthKeys[monthKeys.length - 1] || '');
        const activeMonth = activeKey ? months[activeKey] : null;
        const parsed = parseOldMonthToUi(activeMonth);
        if (parsed.daysCount > maxDays) maxDays = parsed.daysCount;

        const monthlyArchive = {};
        monthKeys.forEach(mk => {
          const m = months[mk];
          if (m && (m.archived === true || mk !== activeKey)) {
            const mp = parseOldMonthToUi(m);
            monthlyArchive[m.label || mk] = {
              key: mk,
              attendance: mp.attPct,
              attGrid: mp.attGrid,
              recitations: mp.recitations
            };
          }
        });

        const ph = Array.isArray(sRaw.pointsHistory) ? sRaw.pointsHistory : [];
        const pointsLog = ph.map(e => ({
          id: e.id || '',
          reason: (e.reason || '').toString(),
          delta: (Number(e.delta) >= 0 ? '+' : '') + String(Number(e.delta) || 0),
          date: (e.date || '').toString()
        }));

        return {
          id: String(sRaw.id || ('st_' + Math.random().toString(36).slice(2, 8))),
          circleId: cid,
          name: (sRaw.name || '').toString(),
          age: (sRaw.age || '').toString(),
          attendance: parsed.attPct,
          juz: Number(sRaw.juzCount ?? sRaw.juz ?? 0),
          points: Number(sRaw.points ?? 0),
          absences: parsed.absences,
          pinned: false,
          badges: Array.isArray(sRaw.badges) ? sRaw.badges : [],
          attGrid: parsed.attGrid,
          pointsLog,
          recitations: parsed.recitations,
          monthlyArchive,
          _activeMonthKey: activeKey,
          _rawMonths: months
        };
      });

      return {
        circle: {
          id: cid,
          name: (cRaw.name || '').toString(),
          mosque: (cRaw.mosque || '').toString(),
          teacher: (cRaw.teacher || '').toString(),
          schedule: (cRaw.schedule || '').toString(),
          scheduleDays: Array.isArray(cRaw.scheduleDays) ? cRaw.scheduleDays : [],
          scheduleHour: cRaw.scheduleHour ?? null,
          scheduleMinute: cRaw.scheduleMinute ?? null,
          gender: cRaw.gender === 'female' ? 'female' : 'male',
          pw: '', // security: never store plaintext password from server
          ann: (cRaw.announcement || '').toString(),
          days: maxDays
        },
        students: mappedStudents
      };
    }

    function buildCirclePublicPayload(circle) {
      const cStudents = state.students.filter(s => String(s.circleId) === String(circle.id));
      const now = new Date();
      const defKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      return {
        id: String(circle.id),
        name: circle.name || '',
        mosque: circle.mosque || '',
        teacher: circle.teacher || '',
        schedule: circle.schedule || '',
        scheduleDays: Array.isArray(circle.scheduleDays) ? circle.scheduleDays : [],
        scheduleHour: circle.scheduleHour ?? null,
        scheduleMinute: circle.scheduleMinute ?? null,
        gender: circle.gender === 'female' ? 'female' : 'male',
        announcement: circle.ann || '',
        students: cStudents.map(s => {
          const months = (s._rawMonths && typeof s._rawMonths === 'object') ? JSON.parse(JSON.stringify(s._rawMonths)) : {};
          const ak = s._activeMonthKey || Object.keys(months).pop() || defKey;
          if (!months[ak]) {
            months[ak] = { key: ak, year: now.getFullYear(), month: now.getMonth() + 1, label: ak, archived: false, daysCount: Math.max(12, (s.attGrid || []).length || 12), tasmi: {}, attendance: {} };
          }
          const m = months[ak];
          m.daysCount = Math.max(12, Math.min(30, Number(circle.days || (s.attGrid || []).length || 12)));
          m.attendance = m.attendance || {};
          (s.attGrid || []).forEach((code, idx) => {
            m.attendance[String(idx + 1)] = reverseAttCode(code);
          });
          m.tasmi = m.tasmi || {};
          const serializeRecsByDay = (recs) => {
            const out = {};
            const byDay = {};
            (recs || []).forEach((r, idx) => {
              const dk = String(r.dayNum || r.day || (idx + 1));
              if (!byDay[dk]) byDay[dk] = [];
              byDay[dk].push(r);
            });
            Object.keys(byDay).forEach(dk => {
              const first = byDay[dk][0];
              if (first) {
                out[dk] = {
                  text: byDay[dk].map(x => x.surah).filter(Boolean).join('، '),
                  type: reverseTasmiType(first.type),
                  grade: first.grade || 'ممتاز',
                  note: byDay[dk].map(x => x.note).filter(Boolean).join(' · '),
                  pages: first.pages || first.range || '',
                  date: first.date || ''
                };
              }
            });
            return out;
          };
          m.tasmi = serializeRecsByDay(s.recitations || []);
          const archMap = (s.monthlyArchive && typeof s.monthlyArchive === 'object') ? s.monthlyArchive : {};
          Object.keys(archMap).forEach(archLabel => {
            const archData = archMap[archLabel];
            if (!archData) return;
            const mk = archData.key || (`arch_${archLabel}`);
            const existing = months[mk] || { key: mk, label: archLabel, archived: true, daysCount: Math.max(12, (archData.attGrid || []).length || 12), attendance: {}, tasmi: {} };
            existing.archived = true;
            existing.label = archLabel;
            existing.daysCount = Math.max(12, Math.min(30, (archData.attGrid || []).length || existing.daysCount || 12));
            existing.attendance = {};
            (archData.attGrid || []).forEach((code, idx) => {
              existing.attendance[String(idx + 1)] = reverseAttCode(code);
            });
            existing.tasmi = serializeRecsByDay(archData.recitations || []);
            months[mk] = existing;
          });
          return {
            id: String(s.id),
            name: s.name || '',
            age: s.age || '',
            juzCount: Number(s.juz || 0),
            points: Number(s.points || 0),
            badges: Array.isArray(s.badges) ? s.badges : [],
            pointsHistory: (s.pointsLog || []).map((p, i) => ({
              id: p.id || `ph_${i}`,
              delta: parseInt(String(p.delta || '0').replace(/[^\d-]/g, ''), 10) || 0,
              reason: p.reason || '',
              date: p.date || ''
            })),
            activeMonthKey: ak,
            months
          };
        })
      };
    }

    function refreshAllViewsAfterSync() {
      try { if (typeof syncRamadanMode === 'function') syncRamadanMode(); } catch (_) {}
      try { if (typeof syncNotifDot === 'function') syncNotifDot(); } catch (_) {}
      try { if (typeof renderHome === 'function') renderHome(); } catch (_) {}
      try { if (typeof renderStudents === 'function') renderStudents(); } catch (_) {}
      try { if (typeof renderTeacher === 'function') renderTeacher(); } catch (_) {}
      try { if (typeof renderTeacherStudentPage === 'function' && typeof teacherSubView !== 'undefined' && teacherSubView === 'student') renderTeacherStudentPage(); } catch (_) {}
      try { if (typeof renderAdmin === 'function') renderAdmin(); } catch (_) {}
    }

    async function pullFromSupabase() {
      if (!window._kuDirectorPassHash) {
        return { ok: false, unauthorized: true };
      }
      const t0 = performance.now();
      try {
        const rows = await sbRpc('admin_get_all_state', { p_password_hash: window._kuDirectorPassHash });
        const ms = Math.round(performance.now() - t0);
        const byId = {};
        if (Array.isArray(rows)) {
          rows.forEach(r => {
            if (r && r.data && typeof r.data === 'object') byId[String(r.id)] = r.data;
          });
        }
        const circleMap = {};
        const mainRow = byId['main'];
        if (mainRow && Array.isArray(mainRow.circles)) {
          mainRow.circles.forEach(c => {
            if (c && c.id) circleMap[String(c.id)] = c;
          });
        }
        Object.keys(byId).forEach(id => {
          if (id.startsWith('circle_')) {
            const d = byId[id];
            if (d.deleted === true) {
              delete circleMap[String(d.id || id.slice(7))];
            } else {
              circleMap[String(d.id || id.slice(7))] = d;
            }
          }
        });
        const meta = byId['meta_v12'] || {};
        window._kuRawMeta = meta;
        const orderedRaw = [];
        if (Array.isArray(meta.circleOrder)) {
          meta.circleOrder.forEach(cid => {
            const k = String(cid);
            if (circleMap[k]) { orderedRaw.push(circleMap[k]); delete circleMap[k]; }
          });
        }
        Object.values(circleMap).forEach(c => orderedRaw.push(c));

        const nextCircles = [];
        const nextStudents = [];
        orderedRaw.forEach(cRaw => {
          const built = buildCircleFromOld(cRaw);
          nextCircles.push(built.circle);
          built.students.forEach(st => nextStudents.push(st));
        });

        if (nextCircles.length > 0 || Object.keys(meta).length > 0) {
          state.circles = nextCircles;
          state.students = nextStudents;
          if (Array.isArray(meta.contacts)) {
            state.socialLinks = meta.contacts.map(cm => ({
              id: cm.id || '',
              platform: (typeof inferSocialPlatform === 'function') ? inferSocialPlatform((cm.type || '') + ' ' + (cm.label || '') + ' ' + (cm.value || '')) : 'أخرى',
              name: cm.label || cm.type || 'تواصل',
              url: cm.value || ''
            }));
          }
          if (typeof meta.generalAnnouncement === 'string') {
            state.announcement = meta.generalAnnouncement;
          }
          if (activeCircleId && !state.circles.some(c => c.id === activeCircleId)) {
            activeCircleId = state.circles[0]?.id || '';
          }
          localStorage.setItem('ku_app_v2', JSON.stringify(state));
        }

        window._srvLastSyncTime = new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' });
        setSyncBadge('متزامن سحابياً · دمشق');
        updateServerBadges('ok', 'متصل ومزامن', `${ms} ms`);
        refreshAllViewsAfterSync();
        if (typeof logServerEvent === 'function') logServerEvent(`تم جلب ${nextCircles.length} حلقات و ${nextStudents.length} طالب (${ms} ms)`, false);
        return { ok: true, pulled: true, circlesCount: nextCircles.length, studentsCount: nextStudents.length, ms };
      } catch (err) {
        const ms = Math.round(performance.now() - t0);
        setSyncBadge('وضع أوفلاين · دمشق');
        updateServerBadges('warn', 'وضع أوفلاين', 'أوفلاين');
        if (typeof logServerEvent === 'function') logServerEvent(`تعذر الاتصال بالسيرفر (${ms} ms)`, true);
        return { ok: false, offline: true };
      }
    }

    async function pushToSupabase(force = false, targetCircleId = null) {
      if (window._sbSyncing && !force) {
        window._sbPendingPush = true;
        return { ok: false, queued: true };
      }
      const dirHash = window._kuDirectorPassHash;
      const cidToSave = targetCircleId || activeCircleId;
      const cPwd = cidToSave ? window._kuCirclePasswords[cidToSave] : null;
      if (!dirHash && !cPwd) {
        return { ok: false, noAuth: true };
      }
      window._sbSyncing = true;
      window._sbPendingPush = false;
      const t0 = performance.now();
      try {
        if (dirHash) {
          for (const c of state.circles) {
            await sbRpc('admin_save_state', {
              p_pass_hash: dirHash,
              p_row_id: 'circle_' + c.id,
              p_data: buildCirclePublicPayload(c)
            });
          }
          const metaPayload = Object.assign({}, window._kuRawMeta || {}, {
            circleOrder: state.circles.map(c => c.id),
            contacts: state.socialLinks.map((l, i) => ({
              id: l.id || ('ct_' + i),
              type: l.platform || 'أخرى',
              label: l.name || l.platform || 'تواصل',
              value: l.url || ''
            })),
            generalAnnouncement: state.announcement || '',
            monthlyStars: Array.isArray(state.monthlyStars) ? state.monthlyStars : []
          });
          await sbRpc('admin_save_state', { p_pass_hash: dirHash, p_row_id: 'meta_v12', p_data: metaPayload });
          await sbRpc('admin_save_state', {
            p_pass_hash: dirHash,
            p_row_id: 'main',
            p_data: { circles: state.circles.map(c => buildCirclePublicPayload(c)) }
          });
        } else if (cPwd && cidToSave) {
          const cObj = state.circles.find(c => String(c.id) === String(cidToSave));
          if (cObj) {
            await sbRpc('teacher_save_circle', {
              p_circle_id: String(cObj.id),
              p_password: cPwd,
              p_data: buildCirclePublicPayload(cObj)
            });
          }
        }
        const ms = Math.round(performance.now() - t0);
        window._srvLastSyncTime = new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' });
        setSyncBadge('متزامن سحابياً · دمشق');
        updateServerBadges('ok', 'متصل ومزامن', `${ms} ms`);
        if (typeof logServerEvent === 'function') logServerEvent(`تم رفع التعديلات للسيرفر (${ms} ms)`, false);
        return { ok: true, pushed: true, ms };
      } catch (err) {
        const ms = Math.round(performance.now() - t0);
        updateServerBadges('err', 'خطأ بالرفع', `${ms} ms`);
        if (typeof logServerEvent === 'function') logServerEvent(`فشل الرفع للسيرفر: ${err.message || err}`, true);
        return { ok: false, error: err.message };
      } finally {
        window._sbSyncing = false;
        if (window._sbPendingPush) {
          clearTimeout(window._sbPushTimer);
          window._sbPushTimer = setTimeout(() => pushToSupabase(false), 700);
        }
      }
    }

    function scheduleCloudPush() {
      if (!window._kuDirectorPassHash && !Object.keys(window._kuCirclePasswords || {}).length) return;
      clearTimeout(window._sbPushTimer);
      window._sbPushTimer = setTimeout(() => { pushToSupabase(false); }, 900);
    }

    function saveLocal() {
      localStorage.setItem('ku_app_v2', JSON.stringify(state));
      scheduleCloudPush();
    }

    function showToast(m) {
      const t = document.getElementById('toast');
      t.textContent = m; t.classList.remove('hidden');
      clearTimeout(window._tt); window._tt = setTimeout(() => t.classList.add('hidden'), 2200);
    }

    window._kuCirclesLoaded = false;
    window._kuLoadingCircles = false;

    async function pullMetaOnlyFromSupabase() {
      const t0 = performance.now();
      try {
        const metaRaw = await sbRpc('get_public_meta', {});
        const ms = Math.round(performance.now() - t0);
        const meta = (metaRaw && typeof metaRaw === 'object') ? metaRaw : {};
        window._kuRawMeta = meta;
        if (Array.isArray(meta.contacts)) {
          state.socialLinks = meta.contacts.map(cm => ({
            id: cm.id || '',
            platform: (typeof inferSocialPlatform === 'function') ? inferSocialPlatform((cm.type || '') + ' ' + (cm.label || '') + ' ' + (cm.value || '')) : 'أخرى',
            name: cm.label || cm.type || 'تواصل',
            url: cm.value || ''
          }));
        }
        if (typeof meta.generalAnnouncement === 'string') {
          state.announcement = meta.generalAnnouncement;
        }
        if (Array.isArray(meta.monthlyStars)) {
          state.monthlyStars = meta.monthlyStars;
        }
        localStorage.setItem('ku_app_v2', JSON.stringify(state));
        window._srvLastSyncTime = new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' });
        setSyncBadge('متزامن · دمشق');
        updateServerBadges('ok', 'جاهز (تحميل ذكي)', `${ms} ms`);
        try { if (typeof renderHome === 'function') renderHome(); } catch (_) {}
        try { if (typeof syncNotifDot === 'function') syncNotifDot(); } catch (_) {}
        return { ok: true, ms };
      } catch (_) {
        setSyncBadge('وضع أوفلاين · دمشق');
        return { ok: false, offline: true };
      }
    }

    async function pullSingleCircleFromSupabase(cid) {
      if (!cid) return { ok: false };
      const pw = (window._kuCirclePasswords && window._kuCirclePasswords[String(cid)]) || '';
      if (!pw) return { ok: false, unauthorized: true };
      try {
        const cData = await sbRpc('teacher_get_circle', { p_password: pw });
        if (cData && typeof cData === 'object' && !cData.deleted) {
          const built = buildCircleFromOld(cData);
          state.circles = state.circles.filter(c => String(c.id) !== String(built.circle.id)).concat([built.circle]);
          state.students = state.students.filter(s => String(s.circleId) !== String(built.circle.id)).concat(built.students);
          localStorage.setItem('ku_app_v2', JSON.stringify(state));
          return { ok: true, circle: built.circle };
        }
        return { ok: false };
      } catch (_) {
        return { ok: false, offline: true };
      }
    }

    let _kuSearchTimer = null;
    async function searchStudentsFromServer(query) {
      const q = (query || '').trim();
      if (q.length < 2) return;
      if (window._kuLastSearchQuery === q) return;
      window._kuLastSearchQuery = q;
      try {
        const matches = await sbRpc('search_students', { p_query: q });
        if (!Array.isArray(matches)) return;
        const cMap = {};
        state.circles.forEach(c => { cMap[String(c.id)] = c; });
        const sMap = {};
        state.students.forEach(s => { sMap[String(s.id)] = s; });
        matches.forEach(m => {
          if (!m || !m.circle || !m.student) return;
          const built = buildCircleFromOld({ ...m.circle, students: [m.student] });
          if (built.circle && built.circle.id) cMap[String(built.circle.id)] = built.circle;
          built.students.forEach(st => { sMap[String(st.id)] = st; });
        });
        state.circles = Object.values(cMap);
        state.students = Object.values(sMap);
        if (typeof renderStudents === 'function') renderStudents();
      } catch (_) {}
    }

    async function ensureCirclesLoaded() {
      // Privacy hardened: never dump all circles for public users; search runs server-side
      return;
    }

    async function syncSupabase() {
      return await pullMetaOnlyFromSupabase();
    }

    function triggerReveals(scope) {
      const root = scope || document;
      root.querySelectorAll('.ku-reveal').forEach((el, idx) => {
        el.style.animation = 'none';
        el.offsetHeight;
        if (!el.style.getPropertyValue('--stagger')) el.style.setProperty('--stagger', String(idx % 8));
        el.style.animation = '';
      });
    }
    function syncFloatingHomeBtn(v) {
      const fb = document.getElementById('kuFloatingHomeBtn');
      if (fb) fb.classList.toggle('hidden', v === 'public');
    }
    function switchView(v) {
      syncFloatingHomeBtn(v);
      if (v !== 'studentProfile' && v !== 'teacher') document.body.classList.remove('ku-female-theme');
      activeView = v;
      document.getElementById('viewPublic').classList.toggle('hidden', v !== 'public');
      document.getElementById('viewStudentProfile').classList.toggle('hidden', v !== 'studentProfile');
      document.getElementById('viewTeacher').classList.toggle('hidden', v !== 'teacher');
      document.getElementById('viewAdmin').classList.toggle('hidden', v !== 'admin');
      if (document.getElementById('secAnn')) document.getElementById('secAnn').classList.toggle('is-collapsed', v !== 'public' || mode !== 'home');
      if (v === 'teacher') setTeacherSubView('home');
      if (v === 'admin') renderAdmin();
      triggerReveals(document.getElementById('view' + v.charAt(0).toUpperCase() + v.slice(1)) || document);
      if (v === 'studentProfile') renderStudentProfile();
    }

    function setMode(next) {
      mode = next;
      const isHome = mode === 'home';
      if (document.getElementById('secAnn')) document.getElementById('secAnn').classList.toggle('is-collapsed', !isHome);
      document.getElementById('secStars').classList.toggle('is-collapsed', !isHome);

      const cs = document.getElementById('cardStudent');
      const ca = document.getElementById('cardAdhkar');
      cs.classList.toggle('is-expanded', mode === 'student');
      cs.classList.toggle('is-shrunk', mode === 'adhkar');
      ca.classList.toggle('is-expanded', mode === 'adhkar');
      ca.classList.toggle('is-shrunk', mode === 'student');

      document.getElementById('drawerStudent').classList.toggle('is-open', mode === 'student');
      document.getElementById('drawerAdhkar').classList.toggle('is-open', mode === 'adhkar');
      if (mode === 'adhkar') { setTimeout(moveAdhkarLiquidPill, 40); setTimeout(moveAdhkarLiquidPill, 320); }
    }

    function openStudentProfile(s) {
      currentStudentId = s.id;
      spMonthKey = 'current';
      spAnimateAttendance = true;
      spFilter = 'all';
      switchSpTab('follow');
      switchView('studentProfile');
    }

    function animatePointsCount(target) {
      const el = document.getElementById('spPointsBalance');
      if (!el) return;
      const end = Math.max(0, Number(target) || 0);
      if (end === 0) { el.textContent = '0 نقطة'; return; }
      const start = performance.now();
      const dur = 520;
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(end * eased)} نقطة`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    function switchSpTab(tab) {
      const isFollow = tab === 'follow';
      document.getElementById('spPanelFollow').classList.toggle('hidden', !isFollow);
      document.getElementById('spPanelPoints').classList.toggle('hidden', isFollow);

      const tf = document.getElementById('spTabFollow');
      const tp = document.getElementById('spTabPoints');
      tf.style.flex = isFollow ? '3 1 0%' : '1 1 0%';
      tp.style.flex = !isFollow ? '3 1 0%' : '1 1 0%';
      tf.className = `h-11 rounded-full ${isFollow ? 'ku-btn-student-glass' : 'ku-glass-chip'} text-xs font-extrabold transition-all duration-300`;
      tp.className = `h-11 rounded-full ${!isFollow ? 'ku-btn-student-glass' : 'ku-glass-chip'} text-xs font-extrabold transition-all duration-300 flex items-center justify-center gap-1.5`;
      if (isFollow) { setTimeout(moveSpFilterLiquidPill, 40); setTimeout(moveSpFilterLiquidPill, 260); }
      if (!isFollow) {
        const sh = document.getElementById('spPointsSheet');
        if (sh) { sh.classList.remove('ku-sheet-rise'); void sh.offsetHeight; sh.classList.add('ku-sheet-rise'); }
        const curS = state.students.find(x => x.id === currentStudentId) || state.students[0];
        animatePointsCount(curS ? curS.points : 0);
        triggerReveals(document.getElementById('spPanelPoints'));
      }
    }

    function renderStudentProfile() {
      const s = state.students.find(x => x.id === currentStudentId) || state.students[0];
      const c = state.circles.find(x => x.id === s.circleId) || { name: '', gender: 'male' };
      const isFemale = c.gender === 'female';
      document.body.classList.toggle('ku-female-theme', isFemale);

      const archMap = s.monthlyArchive || {};
      const monthKeys = ['current', ...Object.keys(archMap)];
      if (!monthKeys.includes(spMonthKey)) spMonthKey = 'current';
      const lblEl = document.getElementById('spActiveMonthLabel');
      if (lblEl) lblEl.textContent = spMonthKey === 'current' ? 'الشهر الحالي (رجب 1448)' : spMonthKey;
      const aml = document.getElementById('archivesModalList');
      if (aml) {
        aml.innerHTML = '';
        monthKeys.forEach((mk, idx) => {
          const b = document.createElement('button');
          const active = mk === spMonthKey;
          const mData = mk === 'current' ? s : archMap[mk];
          b.type = 'button';
          b.className = `ku-reveal w-full rounded-2xl px-4 py-3 flex items-center justify-between text-xs font-extrabold transition active:scale-[0.98] ${active ? (isFemale ? 'ku-btn-rose-glass text-white' : 'ku-btn-student-glass text-white') : 'ku-glass-chip text-[#142938] dark:text-white'}`;
          b.style.setProperty('--stagger', String(idx));
          b.innerHTML = `<span>${mk === 'current' ? 'الشهر الحالي (رجب 1448)' : mk}</span><span class="px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/15 text-[10px]">${mData.attendance}%</span>`;
          b.addEventListener('click', () => {
            spMonthKey = mk;
            spAnimateAttendance = true;
            document.getElementById('archivesModal').classList.add('hidden');
            renderStudentProfile();
          });
          aml.appendChild(b);
        });
      }

      const activeMonth = spMonthKey === 'current'
        ? { attendance: s.attendance, attGrid: s.attGrid, recitations: s.recitations || [] }
        : archMap[spMonthKey];
      document.getElementById('spName').textContent = s.name;
      document.getElementById('spCircle').textContent = c.name;
      const pinBtn = document.getElementById('spPinToggle');
      pinBtn.textContent = s.pinned ? 'مثبت' : 'تثبيت';
      pinBtn.className = s.pinned
        ? `w-4/5 py-2 rounded-full bg-white ${isFemale ? 'text-[#8C3B52]' : 'text-[#19548A]'} text-xs font-extrabold shadow-sm active:scale-95 transition`
        : 'w-4/5 py-2 rounded-full ku-btn-gold-glass text-white text-xs font-extrabold shadow-sm active:scale-95 transition';
      document.getElementById('spJuzBar').style.width = `${Math.max(4, Math.round((s.juz / 30) * 100))}%`;
      document.getElementById('spRingAtt').textContent = `${activeMonth.attendance}%`;
      const jt = document.getElementById('spJuzText');
      if (jt) jt.textContent = `${s.juz || 0} / 30 جزء`;

      const attBox = document.getElementById('spAttGrid');
      attBox.innerHTML = '';
      const grid = Array.isArray(activeMonth.attGrid) && activeMonth.attGrid.length ? activeMonth.attGrid : Array(12).fill('');
      grid.forEach((st, idx) => {
        const cell = document.createElement('div');
        const cls = st === 'p' ? 'bg-emerald-400 text-[#064E3B]' : st === 'e' ? 'bg-amber-300 text-[#78350F]' : st === 'a' ? 'bg-rose-400 text-white' : 'bg-slate-200/90 dark:bg-white/12 text-[#0D2238] dark:text-white/85 border border-slate-300/70 dark:border-white/15';
        const lbl = st === 'p' ? 'ح' : st === 'e' ? 'م' : st === 'a' ? 'غ' : '—';
        cell.className = `${spAnimateAttendance ? 'ku-reveal ' : ''}h-9 rounded-xl ${cls} flex flex-col items-center justify-center text-[10px] font-extrabold shadow-sm`;
        if (spAnimateAttendance) cell.style.setProperty('--stagger', String(idx));
        cell.innerHTML = `<span>${idx + 1}</span><span class="text-[9px] leading-none opacity-85">${escapeHtml(lbl)}</span>`;
        attBox.appendChild(cell);
      });
      spAnimateAttendance = false;

      const recBox = document.getElementById('spRecRows');
      recBox.innerHTML = '';
      const allRecs = activeMonth.recitations || [];
      if (document.getElementById('spCntAll')) document.getElementById('spCntAll').textContent = String(allRecs.length);
      if (document.getElementById('spCntHifz')) document.getElementById('spCntHifz').textContent = String(allRecs.filter(r => r.type === 'حفظ').length);
      if (document.getElementById('spCntRev')) document.getElementById('spCntRev').textContent = String(allRecs.filter(r => r.type === 'مراجعة').length);
      if (document.getElementById('spCntTil')) document.getElementById('spCntTil').textContent = String(allRecs.filter(r => r.type === 'تلاوة').length);
      const recs = allRecs.filter(r => spFilter === 'all' || r.type === spFilter);
      if (!recs.length) {
        recBox.innerHTML = '<div class="text-center text-xs opacity-70 py-4">لا يوجد تسميع مسجل لهذا التصنيف.</div>';
      } else {
        recs.forEach((r, idx) => {
          const isFullJuz = r.isJuz || r.range === 'جزء كامل' || (r.surah || '').includes('سرد جزء');
          const row = document.createElement('button');
          row.type = 'button';
          row.className = `ku-reveal w-full rounded-2xl ${isFullJuz ? 'ku-btn-gold-glass text-white shadow-md' : 'ku-btn-student-glass'} px-3.5 py-2.5 flex items-center justify-between text-xs font-bold active:scale-[0.98] transition`;
          row.style.setProperty('--stagger', String(idx));
          row.innerHTML = `<span class="flex items-center gap-2.5"><span class="w-7 h-7 rounded-full bg-white ${isFullJuz ? 'text-[#9A7336]' : (isFemale ? 'text-[#8C3B52]' : 'text-[#19548A]')} flex items-center justify-center font-extrabold">${idx + 1}</span><span>${isFullJuz ? 'سرد ' : ''}${escapeHtml(r.surah)}${r.pages ? ` · ${r.pages}` : ` (${r.range})`}</span></span><span class="flex items-center gap-1">${r.grade ? `<span class="px-2 py-0.5 rounded-full bg-white/20 text-[10px]">${escapeHtml(r.grade)}</span>` : ''}<span class="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px]">${escapeHtml(r.type)}</span></span>`;
          row.addEventListener('click', () => openStudentDayModal(s, activeMonth.recitations || [], r.type));
          recBox.appendChild(row);
        });
      }

      const pts = Number(s.points || 0);
      const att = Number(activeMonth.attendance || 0);
      const tBadges = s.badges || [];
      const bRow = document.getElementById('spTeacherBadgesRow');
      if (bRow) {
        bRow.innerHTML = '';
        if (!tBadges.length) {
          bRow.classList.add('hidden');
        } else {
          bRow.classList.remove('hidden');
          tBadges.forEach((lbl, idx) => {
            const chip = document.createElement('div');
            chip.className = `px-3.5 py-1.5 rounded-full text-[11px] font-extrabold shadow-md text-white ${idx % 2 === 0 ? 'ku-btn-gold-glass' : (isFemale ? 'ku-btn-rose-glass' : 'bg-[#19548A]')}`;
            chip.textContent = lbl;
            bRow.appendChild(chip);
          });
        }
      }

      document.getElementById('spPointsBalance').textContent = `${pts} نقطة`;

      const logs = s.pointsLog || [];
      const badge = document.getElementById('spPtsBadge');
      if (badge) {
        if (logs.length > 0) {
          badge.textContent = String(logs.length);
          badge.classList.remove('hidden');
          badge.classList.add('inline-flex');
        } else {
          badge.classList.add('hidden');
          badge.classList.remove('inline-flex');
        }
      }
      const ph = document.getElementById('spPointsHistory');
      ph.innerHTML = '';
      if (!logs.length) {
        ph.innerHTML = `
          <div class="rounded-3xl bg-white/15 border border-white/25 py-10 px-4 text-center space-y-2.5">
            <div class="w-14 h-14 mx-auto rounded-2xl bg-white/20 flex items-center justify-center">
              <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 10v-1m9-4a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div class="text-sm font-extrabold">لا يوجد نقاط إلى هذه اللحظة</div>
            <div class="text-[11px] text-white/75">ستظهر إشعارات إرسال وخصم النقاط هنا فور إضافتها من الإدارة.</div>
          </div>`;
      } else {
        logs.slice(0, 8).forEach(item => {
          const isDeduct = String(item.delta).trim().startsWith('-');
          const row = document.createElement('div');
          row.className = `ku-reveal rounded-2xl bg-white text-[#142938] px-4 py-3.5 flex items-center justify-between gap-2 text-xs font-bold shadow-md border-r-4`;
          row.style.setProperty('--stagger', String(ph.children.length));
          row.classList.add(isDeduct ? 'border-rose-500' : 'border-emerald-500');
          row.innerHTML = `
            <div class="min-w-0 text-right">
              <div class="text-[10px] font-extrabold ${isDeduct ? 'text-rose-600' : 'text-emerald-600'}">${isDeduct ? 'خصم نقاط' : 'إرسال نقاط'}</div>
              <div class="truncate text-[#142938] font-bold">${escapeHtml(item.reason)}</div>
            </div>
            <span class="shrink-0 px-3 py-1 rounded-full text-xs font-extrabold ${isDeduct ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">${item.delta} نقطة</span>
          `;
          ph.appendChild(row);
        });
      }
    }

    function renderHome() {
      if (document.getElementById('homeAnnText')) document.getElementById('homeAnnText').textContent = state.announcement;
      const starsBox = document.getElementById('starsList');
      starsBox.innerHTML = '';
      const assigned = Array.isArray(state.monthlyStars) ? state.monthlyStars : [];
      if (assigned.length > 0) {
        assigned.forEach((st, i) => {
          const isF = st.gender === 'female';
          const row = document.createElement('div');
          row.className = 'rounded-2xl ku-glass-chip px-3.5 py-2.5 flex justify-between items-center gap-2 text-xs font-bold';
          const pagesTxt = Number(st.hifzPages || 0) > 0 ? ` · ${st.hifzPages} ص حفظ` : '';
          row.innerHTML = `<span class="flex items-center gap-2 min-w-0"><span class="w-6 h-6 rounded-lg ${isF ? 'ku-btn-rose-glass' : 'ku-btn-gold-glass'} text-white flex items-center justify-center text-[11px] font-extrabold shrink-0">${i + 1}</span><span class="truncate">${escapeHtml(st.name)} — ${escapeHtml(st.circleName || '')}</span></span><span class="ku-status-pill shrink-0">${st.attPct || 0}%${pagesTxt}</span>`;
          starsBox.appendChild(row);
        });
      } else {
        starsBox.innerHTML = '<div class="text-center text-xs font-bold opacity-75 py-3">لم يتم تعيين نجوم الشهر بعد من قِبل الإدارة.</div>';
      }

      const ms = document.getElementById('menuSocialList');
      ms.innerHTML = '';
      state.socialLinks.forEach(l => {
        const plat = inferSocialPlatform(l);
        const iconHtml = getSocialIconHtml(plat, 'w-8 h-8 rounded-xl');
        const rawUrl = (l.url || '').trim();
        const isRealUrl = /^(https?:\/\/|tel:|mailto:)/i.test(rawUrl);
        const a = document.createElement('a');
        a.href = safeUrl(rawUrl);
        if (isRealUrl) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        a.className = 'rounded-2xl ku-glass-chip px-3 py-2.5 flex items-center justify-between gap-2.5 text-xs font-bold active:scale-[0.98] transition';
        a.innerHTML = `<span class="flex items-center gap-2.5 min-w-0">${iconHtml}<span class="truncate">${escapeHtml(l.name)}</span></span><span class="ku-squircle-btn !w-7 !h-7 !rounded-lg text-[11px] shrink-0">↗</span>`;
        a.addEventListener('click', (e) => { if (!isRealUrl) { e.preventDefault(); showToast('فتح: ' + l.name); } });
        ms.appendChild(a);
      });
    }


    function inferSocialPlatform(l) {
      if (l && typeof l === 'object' && l.platform) return l.platform;
      const hay = (typeof l === 'string' ? l : ((l?.name || '') + ' ' + (l?.url || ''))).toLowerCase();
      if (hay.includes('واتس') || hay.includes('whatsapp') || hay.includes('wa.me')) return 'واتساب';
      if (hay.includes('يوتيوب') || hay.includes('youtube') || hay.includes('youtu.be')) return 'يوتيوب';
      if (hay.includes('تلغرام') || hay.includes('تليغرام') || hay.includes('telegram') || hay.includes('t.me')) return 'تلغرام';
      if (hay.includes('فيسبوك') || hay.includes('facebook') || hay.includes('fb.com')) return 'فيسبوك';
      if (hay.includes('إنستغرام') || hay.includes('انستغرام') || hay.includes('انستا') || hay.includes('instagram')) return 'إنستغرام';
      if (hay.includes('هاتف') || hay.includes('جوال') || hay.includes('رقم') || hay.includes('tel:')) return 'هاتف';
      if (hay.includes('عنوان') || hay.includes('موقع') || hay.includes('maps') || hay.includes('goo.gl')) return 'عنوان';
      return 'أخرى';
    }
    function getSocialIconHtml(plat, sizeClass = 'w-8 h-8 rounded-xl') {
      const p = inferSocialPlatform(plat);
      const map = {
        'واتساب': {
          bg: 'bg-[#25D366]',
          svg: '<svg class="w-[18px] h-[18px] text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 2C6.53 2 2.04 6.49 2.04 12.01c0 1.76.46 3.48 1.33 5L2 22l5.12-1.34a9.97 9.97 0 004.93 1.26h.01c5.52 0 10.01-4.49 10.01-10.01 0-2.67-1.04-5.19-2.93-7.08A9.93 9.93 0 0012.05 2zm0 18.23h-.01a8.26 8.26 0 01-4.21-1.15l-.3-.18-3.04.8.81-2.96-.2-.31a8.26 8.26 0 01-1.27-4.42c0-4.56 3.71-8.27 8.27-8.27 2.21 0 4.28.86 5.84 2.42a8.22 8.22 0 012.42 5.85c0 4.56-3.71 8.27-8.26 8.27z"/></svg>'
        },
        'يوتيوب': {
          bg: 'bg-[#FF0000]',
          svg: '<svg class="w-[18px] h-[18px] text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 00-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 00.5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 002.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 002.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>'
        },
        'تلغرام': {
          bg: 'bg-[#229ED9]',
          svg: '<svg class="w-[18px] h-[18px] text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M21.93 4.32a1.25 1.25 0 00-1.33-.17L2.88 11.4a1.1 1.1 0 00.06 2.06l4.46 1.54 1.72 5.47a1 1 0 001.66.4l2.58-2.42 4.65 3.43a1.2 1.2 0 001.88-.73l2.63-15.6a1.25 1.25 0 00-.59-1.23zM9.8 14.37l8.2-5.44a.22.22 0 01.28.34l-6.6 6.53-.34 3.24-1.35-4.3a.3.3 0 01-.19-.37z"/></svg>'
        },
        'فيسبوك': {
          bg: 'bg-[#1877F2]',
          svg: '<svg class="w-[18px] h-[18px] text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.1 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 16.99 22 12z"/></svg>'
        },
        'إنستغرام': {
          bg: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]',
          svg: '<svg class="w-[18px] h-[18px] text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>'
        },
        'هاتف': {
          bg: 'bg-[#19548A]',
          svg: '<svg class="w-[17px] h-[17px] text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.12.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0122 16.92z"/></svg>'
        },
        'عنوان': {
          bg: 'bg-[#9A7336]',
          svg: '<svg class="w-[17px] h-[17px] text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>'
        },
        'أخرى': {
          bg: 'bg-[#4383AC]',
          svg: '<svg class="w-[17px] h-[17px] text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>'
        }
      };
      const item = map[p] || map['أخرى'];
      return `<span class="${sizeClass} ${item.bg} inline-flex items-center justify-center shrink-0 shadow-sm">${item.svg}</span>`;
    }

    function renderStudentItem(s, idx) {
      const c = state.circles.find(x => x.id === s.circleId) || { name: '', gender: 'male' };
      const segs = Math.max(1, Math.min(5, Math.round(s.attendance / 20)));
      const bars = [1, 2, 3, 4, 5].map(n => `<span class="h-1.5 flex-1 rounded-full ${n <= segs ? 'bg-[#9EE0FF]' : 'bg-white/20'}"></span>`).join('');
      const b = document.createElement('button');
      b.type = 'button';
      b.style.animationDelay = (idx * 35) + 'ms';
      const tone = c.gender === 'female' ? 'ku-btn-rose-glass' : 'ku-btn-student-glass';
      b.className = `ku-pop-item ${tone} w-full rounded-2xl px-4 py-3 space-y-2 text-right active:scale-[0.98] transition`;
      b.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <div><div class="text-xs font-extrabold">${escapeHtml(s.name)}</div><div class="text-[11px] text-white/80">${escapeHtml(c.name)} · ${s.juz} أجزاء</div></div>
          <div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded-full bg-white/18 border border-white/30 text-[11px] font-bold">${s.attendance}%</span><span class="ku-squircle-btn !w-8 !h-8 !rounded-xl text-xs">↗</span></div>
        </div>
        <div class="flex gap-1.5">${bars}</div>`;
      b.addEventListener('click', () => openStudentProfile(s));
      return b;
    }

    function renderStudents() {
      const q = document.getElementById('searchInput').value.trim();
      const pl = document.getElementById('pinnedList');
      const rl = document.getElementById('searchResultsList');
      pl.innerHTML = ''; rl.innerHTML = '';
      if (q || document.getElementById('searchPill').classList.contains('is-open')) {
        document.getElementById('pinnedWrap').classList.add('hidden');
        document.getElementById('searchWrap').classList.remove('hidden');
        const m = state.students.filter(s => !q || s.name.includes(q));
        if (!m.length) rl.innerHTML = `
        <div class="ku-reveal rounded-3xl ku-glass-chip py-8 px-4 text-center space-y-2">
          <div class="w-12 h-12 mx-auto rounded-2xl bg-black/5 dark:bg-white/10 flex items-center justify-center">
            <svg class="w-6 h-6 opacity-70" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="M20 20l-3.5-3.5M8.5 11h5"/></svg>
          </div>
          <div class="text-xs font-extrabold">لا يوجد طالب بهذا الاسم</div>
          <div class="text-[11px] opacity-65">تأكد من كتابة الاسم أو جرّب البحث بالاسم الأول فقط.</div>
        </div>`;
        else m.forEach((s, idx) => rl.appendChild(renderStudentItem(s, idx)));
      } else {
        document.getElementById('pinnedWrap').classList.remove('hidden');
        document.getElementById('searchWrap').classList.add('hidden');
        state.students.filter(s => s.pinned).forEach((s, idx) => pl.appendChild(renderStudentItem(s, idx)));
      }
    }

    function renderAdhkar() {
      const box = document.getElementById('adhkarList');
      box.innerHTML = '';
      const list = adhkarCat === 'all' ? ADHKAR_ALL : ADHKAR_ALL.filter(a => a.cat === adhkarCat);
      list.forEach((a, idx) => {
        const cnt = counts[a.id] || 0;
        const done = cnt >= a.target;
        const pct = Math.min(100, Math.round((cnt / a.target) * 100));
        const isOpen = openAdhkarTitles.has(a.id);
        const w = document.createElement('div');
        w.style.setProperty('--stagger', String(idx % 10));
        w.className = `ku-reveal ku-acc ${isOpen ? 'is-open ' : ''}${a.tone === 'gold' ? 'ku-btn-gold-glass' : 'ku-btn-student-glass'} rounded-2xl transition-opacity ${done ? 'opacity-80' : ''}`;
        w.innerHTML = `
          <button type="button" class="ku-acc-head w-full px-3.5 py-3 flex items-center justify-between gap-2 text-xs font-bold text-right">
            <span class="flex items-center gap-1.5 min-w-0">
              <span class="dhikr-done-dot ${done ? 'inline-flex' : 'hidden'} w-4 h-4 rounded-full bg-emerald-400 text-[#064E3B] items-center justify-center text-[10px] font-extrabold shrink-0">✓</span>
              <span class="truncate">${escapeHtml(a.title)}</span>
            </span>
            <span class="flex items-center gap-2 text-white/90 shrink-0">
              <span class="dhikr-pill px-2 py-0.5 rounded-full bg-white/18 border border-white/25 text-[11px]">${cnt} / ${a.target}</span>
              <span class="ku-squircle-btn !w-7 !h-7 !rounded-lg"><svg class="ku-acc-chev w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg></span>
            </span>
          </button>
          <div class="ku-acc-body"><div class="ku-acc-inner px-3.5 pb-3.5 space-y-2.5">
            <div class="h-1.5 rounded-full bg-black/20 overflow-hidden"><div class="dhikr-bar h-full bg-white/85 rounded-full transition-all duration-200" style="width:${pct}%"></div></div>
            <p class="text-[13px] text-white/95 leading-loose whitespace-pre-line">${a.text}</p>
            <div class="flex gap-2">
              <button type="button" class="t-btn flex-1 py-2.5 rounded-xl bg-white text-[#142938] text-xs font-extrabold active:scale-95 transition">${done ? `تم بحمد الله (${cnt} / ${a.target})` : `تسبيح (${cnt} / ${a.target})`}</button>
              <button type="button" class="r-btn px-3 py-2.5 rounded-xl bg-black/20 text-white text-xs font-bold active:scale-95 transition">تصفير</button>
            </div>
          </div></div>`;

        const pill = w.querySelector('.dhikr-pill');
        const bar = w.querySelector('.dhikr-bar');
        const tBtn = w.querySelector('.t-btn');
        const doneDot = w.querySelector('.dhikr-done-dot');
        function syncDhikrCard() {
          const c = counts[a.id] || 0;
          const isDone = c >= a.target;
          const p = Math.min(100, Math.round((c / a.target) * 100));
          pill.textContent = `${c} / ${a.target}`;
          bar.style.width = `${p}%`;
          tBtn.textContent = isDone ? `تم بحمد الله (${c} / ${a.target})` : `تسبيح (${c} / ${a.target})`;
          doneDot.classList.toggle('hidden', !isDone);
          doneDot.classList.toggle('inline-flex', isDone);
          w.classList.toggle('opacity-80', isDone);
        }

        w.querySelector('.ku-acc-head').addEventListener('click', () => {
          const nowOpen = w.classList.toggle('is-open');
          if (nowOpen) openAdhkarTitles.add(a.id); else openAdhkarTitles.delete(a.id);
        });
        tBtn.addEventListener('click', () => {
          const next = Math.min(a.target, (counts[a.id] || 0) + 1);
          counts[a.id] = next;
          syncDhikrCard();
          if (next >= a.target) {
            setTimeout(() => {
              w.classList.remove('is-open');
              openAdhkarTitles.delete(a.id);
            }, 220);
          }
        });
        w.querySelector('.r-btn').addEventListener('click', () => {
          counts[a.id] = 0;
          syncDhikrCard();
        });
        box.appendChild(w);
      });
    }

    function setTeacherSubView(sv) {
      teacherSubView = sv;
      ['tSubHome','tSubStudent','tSubSchedule','tSubArchive'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
      const map = { home: 'tSubHome', student: 'tSubStudent', schedule: 'tSubSchedule', archive: 'tSubArchive' };
      const target = document.getElementById(map[sv] || 'tSubHome');
      if (target) target.classList.remove('hidden');
      if (sv === 'student') renderTeacherStudentPage();
      else renderTeacher();
    }

    function renderTeacher() {
      const circle = state.circles.find(c => c.id === activeCircleId) || state.circles[0];
      activeCircleId = circle.id;
      document.body.classList.toggle('ku-female-theme', circle.gender === 'female');
      const days = circle.days || 12;
      if (selectedTeacherDay >= days) selectedTeacherDay = 0;

      const circleStudents = state.students
        .filter(s => s.circleId === activeCircleId)
        .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
      circleStudents.forEach(s => {
        if (!Array.isArray(s.attGrid) || s.attGrid.length < days) recalcStudentAtt(s, days);
      });

      const avgAtt = circleStudents.length
        ? Math.round(circleStudents.reduce((sum, s) => sum + Number(s.attendance || 0), 0) / circleStudents.length)
        : 0;

      document.getElementById('tActiveCircleName').textContent = circle.name;
      const metaEl = document.getElementById('tCircleMeta');
      if (metaEl) metaEl.textContent = `${circleStudents.length} طالب · حضور ${avgAtt}%`;
      const dCnt = document.getElementById('tDaysCount');
      if (dCnt) dCnt.textContent = String(days);

      const pinCur = document.getElementById('tPinCurrentBtn');
      if (pinCur) {
        const isPinned = pinnedCircleIds.includes(activeCircleId);
        pinCur.textContent = isPinned ? 'إلغاء التثبيت' : 'تثبيت';
        pinCur.className = isPinned
          ? 'w-full py-2 rounded-full bg-white/95 text-rose-600 text-xs font-extrabold shadow-sm active:scale-95 transition'
          : 'w-full py-2 rounded-full bg-white text-[#19548A] text-xs font-extrabold shadow-sm active:scale-95 transition';
      }

      const bar = document.getElementById('tPinnedCirclesBar');
      if (bar) {
        bar.innerHTML = '';
        if (pinnedCircleIds.length > 1) {
          pinnedCircleIds.forEach(cid => {
            const c = state.circles.find(x => x.id === cid);
            if (!c) return;
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `px-3 py-1 rounded-full text-[10px] font-extrabold shrink-0 transition ${cid === activeCircleId ? 'bg-white text-[#19548A]' : 'bg-white/20 text-white'}`;
            b.textContent = c.name;
            b.addEventListener('click', () => { activeCircleId = cid; selectedTeacherDay = 0; renderTeacher(); });
            bar.appendChild(b);
          });
        }
      }

      const qEl = document.getElementById('tStudentSearch');
      const q = qEl ? qEl.value.trim() : '';
      const sl = document.getElementById('tStudentList');
      if (sl) {
        sl.innerHTML = '';
        const filtered = circleStudents.filter(s => !q || s.name.includes(q));
        if (!filtered.length) {
          sl.innerHTML = '<div class="text-center text-xs text-white/80 py-6 col-span-full">لا يوجد طلاب مطابقون.</div>';
        } else {
          filtered.forEach(s => {
            const isRed = (s.absences || 0) >= 4;
            const row = document.createElement('div');
            row.className = 'ku-t-row rounded-full px-2.5 py-2 flex items-center justify-between gap-2 shadow-sm';
            row.innerHTML = `
              <button type="button" class="t-open-stu ku-t-name ${isRed ? 'is-red' : ''} flex-1 min-w-0 text-right pr-2 text-xs font-extrabold truncate">${escapeHtml(s.name)} ${isRed ? '(4+ غ)' : ''}</button>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" aria-label="تعديل الطالب" class="t-edit-stu w-7 h-7 rounded-full bg-[#19548A] text-white flex items-center justify-center active:scale-95 transition">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 3.487a2.1 2.1 0 112.97 2.97L7.5 18.79 3 20l1.21-4.5L16.862 3.487z"/></svg>
                </button>
                <button type="button" aria-label="حذف الطالب" class="t-del-stu w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center active:scale-95 transition">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 7h12M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m2 0l-1 12a2 2 0 01-2 2H9a2 2 0 01-2-2L6 7"/></svg>
                </button>
              </div>`;
            const goProfile = () => {
              currentStudentId = s.id;
              tspMonthKey = 'current';
              setTeacherSubView('student');
            };
            row.querySelector('.t-open-stu').addEventListener('click', goProfile);
            row.querySelector('.t-edit-stu').addEventListener('click', goProfile);
            row.querySelector('.t-del-stu').addEventListener('click', (e) => {
              e.stopPropagation();
              if (!confirm('هل تريد حذف الطالب: ' + s.name + ' ؟')) return;
              state.students = state.students.filter(x => x.id !== s.id);
              saveLocal();
              renderTeacher();
              renderStudents();
              showToast('تم حذف الطالب');
            });
            sl.appendChild(row);
          });
        }
      }

      const annInp = document.getElementById('tCircleAnnInput');
      if (annInp && document.activeElement !== annInp) annInp.value = circle.ann || '';

      const grid = document.getElementById('tDaysGrid');
      if (grid) {
        grid.innerHTML = '';
        for (let i = 0; i < days; i++) {
          const isSel = i === selectedTeacherDay;
          const absCount = circleStudents.filter(s => (s.attGrid && s.attGrid[i]) === 'a').length;
          const excCount = circleStudents.filter(s => (s.attGrid && s.attGrid[i]) === 'e').length;
          const presCount = circleStudents.filter(s => (s.attGrid && s.attGrid[i]) === 'p').length; const st = absCount > 0 ? 'bg-rose-500/80 text-white' : excCount > 0 ? 'bg-amber-400/85 text-[#142938]' : presCount > 0 ? 'bg-emerald-500/80 text-white' : 'bg-white/20 dark:bg-white/10 opacity-70';
          const d = document.createElement('button');
          d.type = 'button';
          d.className = `h-9 rounded-xl text-[11px] font-extrabold transition ${st} ${isSel ? 'ring-2 ring-white scale-105 shadow-md' : 'opacity-85 hover:opacity-100'}`;
          d.textContent = String(i + 1);
          d.addEventListener('click', () => { selectedTeacherDay = i; renderTeacher(); });
          grid.appendChild(d);
        }
      }

      const dayTitle = document.getElementById('tSelectedDayTitle');
      if (dayTitle) dayTitle.textContent = `تحضير اليوم ${selectedTeacherDay + 1} من ${days}`;
      const attList = document.getElementById('tDayStudentsAttList');
      if (attList) {
        attList.innerHTML = '';
        circleStudents.forEach(s => {
          const cur = (s.attGrid && s.attGrid[selectedTeacherDay]) || 'p';
          const isRed = (s.absences || 0) >= 4;
          const row = document.createElement('div');
          row.className = 'rounded-2xl ku-glass-chip px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold';
          row.innerHTML = `
            <span class="truncate ${isRed ? 'text-rose-500 dark:text-rose-400 font-extrabold' : ''}">${escapeHtml(s.name)}</span>
            <div class="flex gap-1 shrink-0">
              <button type="button" data-st="p" class="att-btn px-2 py-1 rounded-lg text-[10px] font-extrabold ${cur === 'p' ? 'bg-emerald-500 text-white' : 'ku-glass-chip opacity-70'}">حاضر</button>
              <button type="button" data-st="e" class="att-btn px-2 py-1 rounded-lg text-[10px] font-extrabold ${cur === 'e' ? 'bg-amber-400 text-[#142938]' : 'ku-glass-chip opacity-70'}">بإذن</button>
              <button type="button" data-st="a" class="att-btn px-2 py-1 rounded-lg text-[10px] font-extrabold ${cur === 'a' ? 'bg-rose-500 text-white' : 'ku-glass-chip opacity-70'}">غائب</button>
            </div>`;
          row.querySelectorAll('.att-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              s.attGrid[selectedTeacherDay] = btn.dataset.st;
              recalcStudentAtt(s, days);
              saveLocal();
              renderTeacher();
              renderStudents();
            });
          });
          attList.appendChild(row);
        });
      }

      const al = document.getElementById('tArchivesList');
      if (al) {
        al.innerHTML = '';
        const archs = state.archives.filter(a => a.circleId === activeCircleId);
        if (!archs.length) {
          al.innerHTML = '<div class="text-center text-xs opacity-70 py-2">لا توجد أشهر مؤرشفة لهذه الحلقة بعد.</div>';
        } else {
          archs.forEach(a => {
            const r = document.createElement('div');
            r.className = 'rounded-xl ku-glass-chip px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold';
            r.innerHTML = `
              <div>
                <div>${escapeHtml(a.title)}</div>
                <div class="text-[10px] opacity-70">متوسط الحضور: ${a.avg || 0}% · ${a.days || 12} يوماً</div>
              </div>
              <div class="flex gap-1.5 shrink-0">
                <button type="button" class="edit-arch ku-status-pill">تعديل</button>
                <button type="button" class="del-arch ku-status-pill text-rose-500">حذف</button>
              </div>`;
            r.querySelector('.edit-arch').addEventListener('click', () => openArchiveEditModal(a.id));
            r.querySelector('.del-arch').addEventListener('click', () => {
              state.archives = state.archives.filter(x => x.id !== a.id);
              state.students.filter(s => s.circleId === activeCircleId).forEach(s => {
                if (s.monthlyArchive && s.monthlyArchive[a.title]) delete s.monthlyArchive[a.title];
              });
              saveLocal();
              renderTeacher();
              showToast('تم حذف الأرشيف: ' + a.title);
            });
            al.appendChild(r);
          });
        }
      }
    }

    function getTodayDateKey() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    function formatDayLabel(dk) {
      if (!dk || dk === getTodayDateKey()) return 'إنجاز اليوم';
      const parts = dk.split('-');
      if (parts.length === 3) return `تسميع ${Number(parts[2])}/${Number(parts[1])}`;
      return dk;
    }
    function renderTeacherStudentPage() {
      const s = state.students.find(x => x.id === currentStudentId);
      const circle = state.circles.find(c => c.id === activeCircleId) || state.circles[0];
      document.body.classList.toggle('ku-female-theme', circle.gender === 'female');
      if (!s) { setTeacherSubView('home'); return; }
      const days = circle.days || 12;
      if (!Array.isArray(s.attGrid) || s.attGrid.length < days) recalcStudentAtt(s, days);

      const archMap = s.monthlyArchive || {};
      const mData = tspMonthKey === 'current' ? s : (archMap[tspMonthKey] || s);

      document.getElementById('tspName').textContent = s.name;
      const juzVal = Number(s.juz || 0);
      document.getElementById('tspJuzText').textContent = `${juzVal} / 30 جزء`;
      document.getElementById('tspJuzBar').style.width = `${Math.max(4, Math.round((juzVal / 30) * 100))}%`;
      // slider removed per user request

      document.getElementById('tspActiveMonthNote').textContent =
        tspMonthKey === 'current' ? 'عرض الشهر الحالي (قابل للتعديل)' : `عرض الشهر المؤرشف: ${tspMonthKey} (قابل للتعديل)`;

      const bRow = document.getElementById('tspBadgesRow');
      bRow.innerHTML = '';
      (s.badges || []).forEach(b => {
        const chip = document.createElement('span');
        chip.className = 'px-2.5 py-0.5 rounded-full bg-amber-400/90 text-[#142938] text-[10px] font-extrabold';
        chip.textContent = b;
        bRow.appendChild(chip);
      });

      const gridArr = Array.isArray(mData.attGrid) ? mData.attGrid : (s.attGrid || Array(days).fill(''));
      document.getElementById('tspAttPct').textContent = `${mData.attendance || 0}%`;
      const attBox = document.getElementById('tspAttGrid');
      attBox.innerHTML = '';
      gridArr.forEach((st, idx) => {
        const cls = st === 'p' ? 'bg-emerald-400 text-[#064E3B]' : st === 'e' ? 'bg-amber-300 text-[#78350F]' : st === 'a' ? 'bg-rose-400 text-white' : 'bg-slate-200/90 dark:bg-white/12 text-[#0D2238] dark:text-white/85 border border-slate-300/70 dark:border-white/15';
        const lbl = st === 'p' ? 'ح' : st === 'e' ? 'م' : st === 'a' ? 'غ' : '—';
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `h-9 rounded-xl ${cls} flex flex-col items-center justify-center text-[10px] font-extrabold shadow-sm active:scale-95 transition`;
        cell.innerHTML = `<span>${idx + 1}</span><span class="text-[9px] leading-none opacity-85">${escapeHtml(lbl)}</span>`;
        attachDayLongPressDelete(cell, idx + 1);
        cell.addEventListener('click', () => {
          if (window._kuSuppressNextClick) return;
          const next = st === '' ? 'p' : st === 'p' ? 'e' : st === 'e' ? 'a' : '';
          gridArr[idx] = next;
          const pCnt = gridArr.filter(x => x === 'p').length;
          const aCnt = gridArr.filter(x => x === 'a').length;
          const eCnt = gridArr.filter(x => x === 'e').length;
          const marked = pCnt + aCnt + eCnt;
          mData.attendance = marked > 0 ? Math.max(0, Math.round(((pCnt + eCnt * 0.5) / marked) * 100)) : 0;
          if (tspMonthKey === 'current') s.absences = aCnt;
          saveLocal();
          renderTeacherStudentPage();
          renderStudents();
        });
        attBox.appendChild(cell);
      });

      const recs = mData.recitations || [];
      const daySquaresCount = gridArr.length || days;
      const usedDays = new Set();
      const dayCounts = {};
      recs.forEach((r, idx) => {
        const dNum = r.dayNum ? Number(r.dayNum) : ((idx % daySquaresCount) + 1);
        usedDays.add(dNum);
        dayCounts[dNum] = (dayCounts[dNum] || 0) + 1;
      });
      document.getElementById('tspRecCount').textContent = `${daySquaresCount} يوم · ${usedDays.size} مسجّل`;
      const recBox = document.getElementById('tspRecList');
      recBox.innerHTML = '';
      for (let d = 1; d <= daySquaresCount; d++) {
        const cnt = dayCounts[d] || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = cnt > 0
          ? 'h-12 rounded-2xl bg-[#9A7336] text-white flex flex-col items-center justify-center shadow-md active:scale-95 transition border border-[#E8C98F]/40'
          : 'h-12 rounded-2xl ku-t-row flex flex-col items-center justify-center shadow-sm active:scale-95 transition hover:opacity-90';
        btn.innerHTML = `<span class="text-xs font-extrabold leading-none">${d}</span><span class="text-[9px] font-bold leading-none mt-1 ${cnt > 0 ? 'text-white/90' : 'opacity-55'}">${cnt > 0 ? cnt + ' س' : 'فارغ'}</span>`;
        attachDayLongPressDelete(btn, d);
        btn.addEventListener('click', () => { if (window._kuSuppressNextClick) return; openTeacherDayPage(d); });
        recBox.appendChild(btn);
      }
    }


    window._kuSuppressNextClick = false;
    function deleteTeacherDay(dayNum) {
      const s = state.students.find(x => x.id === currentStudentId);
      const circle = state.circles.find(c => c.id === activeCircleId) || state.circles[0];
      if (!s) return;
      const archMap = s.monthlyArchive || {};
      const mData = tspMonthKey === 'current' ? s : (archMap[tspMonthKey] || s);
      if (!Array.isArray(mData.attGrid) || mData.attGrid.length <= 1) {
        showToast('يجب إبقاء يوم واحد على الأقل');
        return;
      }
      const idx = dayNum - 1;
      if (idx < 0 || idx >= mData.attGrid.length) return;
      mData.attGrid.splice(idx, 1);
      if (Array.isArray(mData.recitations)) {
        const nextRecs = [];
        mData.recitations.forEach((r, rIdx) => {
          const rDay = r.dayNum ? Number(r.dayNum) : ((rIdx % (mData.attGrid.length + 1)) + 1);
          if (rDay === dayNum) return; // remove deleted day's recitations
          const copy = Object.assign({}, r);
          if (rDay > dayNum) copy.dayNum = rDay - 1;
          else copy.dayNum = rDay;
          nextRecs.push(copy);
        });
        mData.recitations = nextRecs;
      }
      if (tspMonthKey === 'current' && circle) {
        circle.days = mData.attGrid.length;
      }
      const pCnt = mData.attGrid.filter(x => x === 'p').length;
      const aCnt = mData.attGrid.filter(x => x === 'a').length;
      const eCnt = mData.attGrid.filter(x => x === 'e').length;
      const marked = pCnt + aCnt + eCnt;
      mData.attendance = marked > 0 ? Math.max(0, Math.round(((pCnt + eCnt * 0.5) / marked) * 100)) : 0;
      if (tspMonthKey === 'current') s.absences = aCnt;
      saveLocal();
      renderTeacherStudentPage();
      if (typeof renderStudents === 'function') renderStudents();
      showToast(`تم حذف اليوم ${dayNum}`);
    }

    function attachDayLongPressDelete(el, dayNum) {
      let pressTimer = null;
      let dragging = false;
      let overTrash = false;
      const trash = document.getElementById('kuDayTrashZone');
      const trashTxt = document.getElementById('kuDayTrashText');
      const ghost = document.getElementById('kuDragDayGhost');

      const cleanup = () => {
        clearTimeout(pressTimer);
        pressTimer = null;
        if (trash) { trash.classList.add('hidden'); trash.classList.remove('flex', 'scale-110', 'ring-4', 'ring-white/60'); }
        if (ghost) ghost.classList.add('hidden');
        document.body.style.userSelect = '';
      };

      const startDrag = (cx, cy) => {
        dragging = true;
        window._kuSuppressNextClick = true;
        if (navigator.vibrate) try { navigator.vibrate(30); } catch (_) {}
        document.body.style.userSelect = 'none';
        if (trash) { trash.classList.remove('hidden'); trash.classList.add('flex'); }
        if (trashTxt) trashTxt.textContent = `اسحب اليوم ${dayNum} إلى هنا لحذفه`;
        if (ghost) {
          ghost.textContent = `اليوم ${dayNum}`;
          ghost.style.left = cx + 'px';
          ghost.style.top = cy + 'px';
          ghost.classList.remove('hidden');
        }
      };

      const moveDrag = (cx, cy) => {
        if (!dragging) return;
        if (ghost) {
          ghost.style.left = cx + 'px';
          ghost.style.top = cy + 'px';
        }
        if (trash) {
          const r = trash.getBoundingClientRect();
          const hit = cy >= r.top - 30 && cy <= r.bottom + 30 && cx >= r.left - 30 && cx <= r.right + 30;
          overTrash = hit;
          trash.classList.toggle('scale-110', hit);
          trash.classList.toggle('ring-4', hit);
          trash.classList.toggle('ring-white/60', hit);
          if (trashTxt) trashTxt.textContent = hit ? `اترك لحذف اليوم ${dayNum}` : `اسحب اليوم ${dayNum} إلى هنا لحذفه`;
        }
      };

      const endDrag = () => {
        clearTimeout(pressTimer);
        if (dragging) {
          const shouldDel = overTrash;
          dragging = false;
          overTrash = false;
          cleanup();
          if (shouldDel) deleteTeacherDay(dayNum);
          setTimeout(() => { window._kuSuppressNextClick = false; }, 120);
        } else {
          cleanup();
        }
      };

      el.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        if (!t) return;
        pressTimer = setTimeout(() => startDrag(t.clientX, t.clientY), 420);
      }, { passive: true });
      el.addEventListener('touchmove', (e) => {
        if (!dragging) { clearTimeout(pressTimer); return; }
        const t = e.touches[0];
        if (t) { e.preventDefault(); moveDrag(t.clientX, t.clientY); }
      }, { passive: false });
      el.addEventListener('touchend', endDrag);
      el.addEventListener('touchcancel', endDrag);

      el.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        const cx = e.clientX, cy = e.clientY;
        pressTimer = setTimeout(() => startDrag(cx, cy), 420);
        const onMove = (me) => { if (!dragging) { clearTimeout(pressTimer); return; } moveDrag(me.clientX, me.clientY); };
        const onUp = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          endDrag();
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
    }

    function openTeacherDayPage(dayNum) {
      selectedRecDay = dayNum;
      const s = state.students.find(x => x.id === currentStudentId);
      const circle = state.circles.find(c => c.id === activeCircleId) || state.circles[0];
      if (!s) return;
      const archMap = s.monthlyArchive || {};
      const mData = tspMonthKey === 'current' ? s : (archMap[tspMonthKey] || s);
      const recs = mData.recitations || [];
      const dayCountTotal = (mData.attGrid && mData.attGrid.length) || circle.days || 12;

      const dayEntries = [];
      recs.forEach((r, idx) => {
        const rDay = r.dayNum ? Number(r.dayNum) : ((idx % dayCountTotal) + 1);
        if (rDay === dayNum) dayEntries.push({ r, idx });
      });

      document.getElementById('tdpTitle').textContent = `تسميع اليوم ${dayNum}`;
      document.getElementById('tdpSub').textContent = `${escapeHtml(s.name)} · ${dayEntries.length} ${dayEntries.length === 1 ? 'سورة' : 'سور'}`;

      const listEl = document.getElementById('tdpList');
      listEl.innerHTML = '';
      if (!dayEntries.length) {
        listEl.innerHTML = '<div class="rounded-2xl ku-t-row py-4 px-3 text-center text-xs font-bold opacity-75">لا توجد سور مسجلة في هذا اليوم بعد.</div>';
      } else {
        dayEntries.forEach(({ r, idx }) => {
          const isJuz = r.isJuz || r.range === 'جزء كامل' || (r.surah || '').includes('سرد جزء');
          const typeCls = isJuz ? 'bg-[#9A7336] text-white' : (r.type === 'مراجعة' ? 'ku-type-rev' : r.type === 'تلاوة' ? 'ku-type-til' : 'ku-type-hifz');
          const pagesTxt = r.pages ? String(r.pages).replace(/\s*ص\s*$/, '').trim() : '';
          const extra = [r.range, pagesTxt, r.grade].filter(Boolean).join(' · ');
          const row = document.createElement('div');
          row.className = 'ku-t-row rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 text-xs font-extrabold shadow-sm';
          row.innerHTML = `
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow-sm ${typeCls}">${escapeHtml(r.type)}</span>
                <span class="ku-t-name truncate">${escapeHtml(r.surah)}</span>
              </div>
              <div class="text-[10px] font-bold opacity-80 mt-0.5 truncate">${escapeHtml(extra)}${r.note ? ' · ' + escapeHtml(r.note) : ''}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" aria-label="تعديل التسميع" class="edit-rec w-7 h-7 rounded-full bg-[#19548A] text-white flex items-center justify-center shadow-sm active:scale-95 transition">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 3.487a2.1 2.1 0 112.97 2.97L7.5 18.79 3 20l1.21-4.5L16.862 3.487z"/></svg>
              </button>
              <button type="button" aria-label="حذف التسميع" class="del-rec w-7 h-7 rounded-full bg-rose-600 text-white text-[11px] font-extrabold shadow-sm active:scale-95 transition">✕</button>
            </div>`;
          row.querySelector('.edit-rec').addEventListener('click', () => {
            document.getElementById('tDayPageModal').classList.add('hidden');
            openTeacherStudentModal(s, circle, idx, r);
          });
          row.querySelector('.del-rec').addEventListener('click', () => {
            recs.splice(idx, 1);
            saveLocal();
            renderTeacherStudentPage();
            openTeacherDayPage(dayNum);
            showToast('تم حذف السجل');
          });
          listEl.appendChild(row);
        });
      }
      document.getElementById('tDayPageModal').classList.remove('hidden');
    }

    function syncRamadanMode() {
      const on = Boolean(state.ramadanMode);
      document.body.classList.toggle('ku-ramadan-mode', on);
      const rb = document.getElementById('aRamadanToggleBtn');
      if (rb) {
        rb.textContent = on ? 'مفعّل ✓' : 'غير مفعّل';
        rb.className = `px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${on ? 'ku-btn-gold-glass text-white' : 'ku-glass-chip'}`;
      }
    }
    let adminExpandedCircleId = null;
    let adminEditingCircleId = null;

    function buildFollowTablePrintHtml(circleId) {
      const c = state.circles.find(x => x.id === circleId) || state.circles[0];
      const days = c.days || 12;
      const students = state.students.filter(s => s.circleId === c.id).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
      const totalPages = Math.ceil(days / 6);
      let pagesHtml = '';
      for (let p = 0; p < totalPages; p++) {
        const startDay = p * 6;
        const endDay = Math.min(days, startDay + 6);
        let dayHeads1 = '', dayHeads2 = '';
        for (let d = startDay; d < endDay; d++) {
          dayHeads1 += `<th colspan="4">اليوم ${d + 1} والتاريخ: ... / ...</th>`;
          dayHeads2 += `<th>السورة</th><th>من</th><th>إلى</th><th>التقدير</th>`;
        }
        const bodyRows = students.map((s, idx) => {
          const recs = s.recitations || [];
          let dayCells = '';
          for (let d = startDay; d < endDay; d++) {
            const st = (s.attGrid && s.attGrid[d]) || 'p';
            const attLbl = st === 'p' ? 'ح' : st === 'e' ? 'م' : 'غ';
            const dayRecs = recs.filter((r, ri) => (r.dayNum ? Number(r.dayNum) : ((ri % days) + 1)) === (d + 1));
            const r = dayRecs[0];
            const surahTxt = r ? dayRecs.map(x => x.surah).join(' + ') : (st === 'a' ? 'غائب' : '');
            let fromTxt = '', toTxt = '';
            if (r && r.range) {
              if (r.range.includes('-')) {
                const parts = r.range.split('-').map(x => x.trim());
                fromTxt = parts[0] || ''; toTxt = parts[1] || '';
              } else { fromTxt = r.range; toTxt = r.pages || ''; }
            }
            const gradeTxt = r ? (r.grade || attLbl) : attLbl;
            dayCells += `<td>${surahTxt}</td><td>${fromTxt}</td><td>${toTxt}</td><td>${gradeTxt}</td>`;
          }
          return `<tr><td>${idx + 1}</td><td style="text-align:right;font-weight:700;white-space:nowrap;padding:3px 5px">${escapeHtml(s.name)}</td>${dayCells}</tr>`;
        }).join('');
        pagesHtml += `
          <div class="ku-print-page">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;direction:rtl;font-size:11px;font-weight:800;border-bottom:2px solid #19548A;padding-bottom:4px;color:#0D2238">
              <span>جمعية خير أمة لتحفيظ القرآن الكريم</span>
              <span style="font-size:13px">جدول متابعة حلقات القرآن — ${escapeHtml(c.name)}</span>
              <span>صفحة ${p + 1} من ${totalPages}</span>
            </div>
            <table class="ku-print-table">
              <thead>
                <tr><th rowspan="2" style="width:24px">م</th><th rowspan="2" style="min-width:115px">الاسم</th>${dayHeads1}</tr>
                <tr>${dayHeads2}</tr>
              </thead>
              <tbody>${bodyRows}</tbody>
            </table>
          </div>`;
      }
      return pagesHtml;
    }

    function buildInfographicSummaryText() {
      const totalC = state.circles.length;
      const totalS = state.students.length;
      const maleC = state.circles.filter(c => c.gender === 'male').length;
      const femaleC = state.circles.filter(c => c.gender === 'female').length;
      const avgAtt = totalS ? Math.round(state.students.reduce((a, s) => a + Number(s.attendance || 0), 0) / totalS) : 0;
      const totalJuz = state.students.reduce((a, s) => a + Number(s.juz || 0), 0);
      const circleLines = state.circles.map(c => {
        const list = state.students.filter(s => s.circleId === c.id);
        const avg = list.length ? Math.round(list.reduce((a, s) => a + Number(s.attendance || 0), 0) / list.length) : 0;
        return `- ${escapeHtml(c.name)}: ${list.length} طالب | حضور ${avg}%`;
      }).join('\n');
      return `تقرير إنفوغرافيك جمعية خير أمة (رجب 1448)\nإجمالي الحلقات: ${totalC} (ذكور: ${maleC} | إناث: ${femaleC})\nإجمالي الطلاب: ${totalS}\nمتوسط الحضور العام: ${avgAtt}%\nإجمالي الأجزاء المحفوظة: ${totalJuz}\n\nتفاصيل الحلقات:\n${circleLines}`;
    }

    function renderAdmin() {
      syncRamadanMode();
      document.getElementById('aGenAnnInput').value = (state.announcementObj && state.announcementObj.body) || state.announcement || '';
      if (state.announcementObj) {
        if (document.getElementById('aNotifType')) document.getElementById('aNotifType').value = state.announcementObj.type || 'إعلان حلقة';
        if (document.getElementById('aNotifTitle')) document.getElementById('aNotifTitle').value = state.announcementObj.title || '';
      }

      // 1. Circles list with Enter / Edit / Expand Students (Transfer + Delete + Edit Student)
      const cl = document.getElementById('aCirclesList');
      cl.innerHTML = '';
      state.circles.forEach(c => {
        const cStudents = state.students.filter(s => s.circleId === c.id).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        const isFemale = c.gender === 'female';
        const isOpen = adminExpandedCircleId === c.id;
        const card = document.createElement('div');
        card.className = 'ku-t-row rounded-2xl p-3 space-y-2.5 shadow-sm';
        card.innerHTML = `
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="min-w-0">
              <div class="text-xs font-extrabold ku-t-name truncate">${escapeHtml(c.name)}</div>
              <div class="text-[10px] font-bold opacity-75">${isFemale ? 'إناث' : 'ذكور'} · ${cStudents.length} طالب · الرمز: ${c.pw}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" class="enter-c px-2.5 py-1 rounded-xl ${isFemale ? 'bg-[#8C3B52]' : 'bg-[#19548A]'} text-white text-[10px] font-extrabold active:scale-95 transition">دخول</button>
              <button type="button" class="edit-c px-2.5 py-1 rounded-xl bg-[#9A7336] text-white text-[10px] font-extrabold active:scale-95 transition">تعديل</button>
              <button type="button" class="toggle-st px-2.5 py-1 rounded-xl ku-glass-chip text-[10px] font-extrabold active:scale-95 transition">${isOpen ? 'إخفاء' : 'الطلاب'}</button>
            </div>
          </div>
          <div class="stu-drawer ${isOpen ? '' : 'hidden'} pt-2 border-t border-slate-300/40 dark:border-white/15 space-y-1.5"></div>`;

        card.querySelector('.enter-c').addEventListener('click', () => {
          activeCircleId = c.id;
          if (!pinnedCircleIds.includes(c.id)) pinnedCircleIds.push(c.id);
          switchView('teacher');
        });
        card.querySelector('.edit-c').addEventListener('click', () => {
          adminEditingCircleId = c.id;
          document.getElementById('aEditCircleName').value = c.name;
          document.getElementById('aEditCircleGender').value = c.gender || 'male';
          document.getElementById('aEditCirclePw').value = c.pw || '';
          document.getElementById('aEditCircleModal').classList.remove('hidden');
        });
        card.querySelector('.toggle-st').addEventListener('click', () => {
          adminExpandedCircleId = isOpen ? null : c.id;
          renderAdmin();
        });

        const drawer = card.querySelector('.stu-drawer');
        if (!cStudents.length) {
          drawer.innerHTML = '<div class="text-[10px] opacity-70 text-center py-1">لا يوجد طلاب في هذه الحلقة.</div>';
        } else {
          cStudents.forEach(s => {
            const sr = document.createElement('div');
            sr.className = 'rounded-xl bg-slate-100/90 dark:bg-white/10 px-2.5 py-1.5 flex items-center justify-between gap-1.5 text-[11px] font-extrabold flex-wrap';
            const otherOpts = state.circles.filter(x => x.id !== c.id).map(x => `<option value="${escapeHtml(x.id)}">${escapeHtml(x.name)}</option>`).join('');
            sr.innerHTML = `
              <span class="truncate flex-1 min-w-[90px] ku-t-name">${escapeHtml(s.name)}</span>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" class="open-s px-2 py-1 rounded-lg bg-[#19548A] text-white text-[10px]">تعديل</button>
                ${otherOpts ? `<select class="move-s rounded-lg bg-[#9A7336] text-white text-[10px] px-1.5 py-1 outline-none"><option value="">نقل إلى...</option>${otherOpts}</select>` : ''}
                <button type="button" class="del-s px-2 py-1 rounded-lg bg-rose-600 text-white text-[10px]">حذف</button>
              </div>`;
            sr.querySelector('.open-s').addEventListener('click', () => {
              activeCircleId = c.id;
              currentStudentId = s.id;
              tspMonthKey = 'current';
              switchView('teacher');
              setTeacherSubView('student');
            });
            const mv = sr.querySelector('.move-s');
            if (mv) mv.addEventListener('change', (e) => {
              if (!e.target.value) return;
              s.circleId = e.target.value;
              saveLocal();
              renderAdmin();
              renderStudents();
              showToast('تم نقل الطالب بنجاح');
            });
            sr.querySelector('.del-s').addEventListener('click', () => {
              if (!confirm('حذف الطالب: ' + s.name + ' ؟')) return;
              state.students = state.students.filter(x => x.id !== s.id);
              saveLocal();
              renderAdmin();
              renderStudents();
              showToast('تم حذف الطالب');
            });
            drawer.appendChild(sr);
          });
        }
        cl.appendChild(card);
      });

      // 2. Points tab
      const pq = document.getElementById('aPointsSearch').value.trim();
      const pr = document.getElementById('aPointsRows');
      pr.innerHTML = '';
      state.students.filter(s => !pq || s.name.includes(pq)).forEach(s => {
        const cName = (state.circles.find(x => x.id === s.circleId) || {}).name || '';
        const row = document.createElement('div');
        row.className = 'ku-t-row rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold';
        row.innerHTML = `
          <div class="min-w-0">
            <div class="ku-t-name truncate">${escapeHtml(s.name)}</div>
            <div class="text-[10px] opacity-70 truncate">${cName}</div>
          </div>
          <span class="flex items-center gap-1.5 shrink-0">
            <span class="ku-status-pill">${s.points} نقطة</span>
            <button type="button" class="plus-pt w-7 h-7 rounded-lg bg-[#19548A] text-white font-extrabold">+</button>
            <button type="button" class="minus-pt w-7 h-7 rounded-lg bg-[#9A7336] text-white font-extrabold">-</button>
          </span>`;
        const getAmt = () => Math.max(1, Number((document.getElementById('aPointsAmount') || {}).value || 5));
        row.querySelector('.plus-pt').addEventListener('click', () => {
          const amt = getAmt();
          const reason = (document.getElementById('aPointsReason').value || '').trim() || 'مكافأة التزام';
          s.points += amt;
          s.pointsLog = [{ reason, delta: `+${amt}` }, ...(s.pointsLog || [])];
          saveLocal(); renderAdmin(); showToast(`تم إرسال ${amt} نقاط`);
        });
        row.querySelector('.minus-pt').addEventListener('click', () => {
          const amt = getAmt();
          const reason = (document.getElementById('aPointsReason').value || '').trim() || 'خصم إداري';
          s.points = Math.max(0, s.points - amt);
          s.pointsLog = [{ reason, delta: `-${amt}` }, ...(s.pointsLog || [])];
          saveLocal(); renderAdmin(); showToast(`تم خصم ${amt} نقاط`);
        });
        pr.appendChild(row);
      });

      // 3. Social Links tab
      const sl = document.getElementById('aSocialList');
      sl.innerHTML = '';
      if (!state.socialLinks.length) {
        sl.innerHTML = '<div class="text-center text-xs opacity-70 py-3">لا توجد وسائل تواصل مضافة بعد.</div>';
      } else {
        state.socialLinks.forEach((l, idx) => {
          const row = document.createElement('div');
          row.className = 'ku-t-row rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2.5 text-xs font-bold';
          const plat = inferSocialPlatform(l);
          const iconHtml = getSocialIconHtml(plat, 'w-9 h-9 rounded-xl');
          row.innerHTML = `
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              ${iconHtml}
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="ku-t-name truncate">${escapeHtml(l.name)}</span>
                  <span class="px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-white/10 text-[9px] font-extrabold opacity-80">${escapeHtml(plat)}</span>
                </div>
                <div class="text-[10px] opacity-75 truncate mt-0.5" dir="ltr">${escapeHtml(l.url || '')}</div>
              </div>
            </div>
            <button type="button" class="del-soc px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-[10px] font-extrabold shrink-0 active:scale-95 transition">حذف</button>`;
          row.querySelector('.del-soc').addEventListener('click', () => { state.socialLinks.splice(idx, 1); saveLocal(); renderHome(); renderAdmin(); showToast('تم حذف وسيلة التواصل'); });
          sl.appendChild(row);
        });
      }

      // 4. Stats Tab: Students (M/F/Total), Circles (M/F/Total), Juz, Attendance Days, Months Count
      const totalC = state.circles.length;
      const maleCircleIds = new Set(state.circles.filter(c => c.gender !== 'female').map(c => c.id));
      const femaleCircleIds = new Set(state.circles.filter(c => c.gender === 'female').map(c => c.id));
      const maleStu = state.students.filter(s => maleCircleIds.has(s.circleId)).length;
      const femaleStu = state.students.filter(s => femaleCircleIds.has(s.circleId)).length;
      const totalS = state.students.length;
      const totalJuz = state.students.reduce((a, s) => a + Number(s.juz || 0), 0);

      let attDaysTotal = 0;
      const uniqueMonths = new Set(['الشهر الحالي']);
      state.students.forEach(s => {
        if (Array.isArray(s.attGrid)) attDaysTotal += s.attGrid.filter(x => x === 'p').length;
        if (s.monthlyArchive) Object.keys(s.monthlyArchive).forEach(m => {
          uniqueMonths.add(m);
          const g = s.monthlyArchive[m] && s.monthlyArchive[m].attGrid;
          if (Array.isArray(g)) attDaysTotal += g.filter(x => x === 'p').length;
        });
      });
      (state.archives || []).forEach(a => { if (a.title) uniqueMonths.add(a.title); });

      if (document.getElementById('statMaleStudents')) document.getElementById('statMaleStudents').textContent = String(maleStu);
      if (document.getElementById('statFemaleStudents')) document.getElementById('statFemaleStudents').textContent = String(femaleStu);
      if (document.getElementById('statStudentsTotal')) document.getElementById('statStudentsTotal').textContent = String(totalS);
      if (document.getElementById('statMaleCount')) document.getElementById('statMaleCount').textContent = String(maleCircleIds.size);
      if (document.getElementById('statFemaleCount')) document.getElementById('statFemaleCount').textContent = String(femaleCircleIds.size);
      if (document.getElementById('statCirclesTotal')) document.getElementById('statCirclesTotal').textContent = String(totalC);
      if (document.getElementById('statTotalJuz')) document.getElementById('statTotalJuz').textContent = String(totalJuz);
      if (document.getElementById('statAttDaysTotal')) document.getElementById('statAttDaysTotal').textContent = String(attDaysTotal);
      if (document.getElementById('statMonthsCount')) document.getElementById('statMonthsCount').textContent = String(uniqueMonths.size);

      const spc = document.getElementById('statPerCircle');
      spc.innerHTML = '';
      state.circles.forEach(c => {
        const list = state.students.filter(s => s.circleId === c.id);
        const avg = list.length ? Math.round(list.reduce((a, s) => a + Number(s.attendance || 0), 0) / list.length) : 0;
        const barColor = c.gender === 'female' ? 'bg-[#8C3B52]' : 'bg-[#19548A]';
        const d = document.createElement('div');
        d.className = 'ku-t-row rounded-xl p-2.5 space-y-1 text-xs font-bold';
        d.innerHTML = `
          <div class="flex justify-between"><span>${escapeHtml(c.name)} (${list.length})</span><span class="font-extrabold">${avg}%</span></div>
          <div class="w-full h-2 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden"><div class="h-full rounded-full ${barColor}" style="width:${Math.max(4, avg)}%"></div></div>`;
        spc.appendChild(d);
      });
      renderServerPanel();
    }

    document.getElementById('cardStudent').addEventListener('click', () => setMode(mode === 'student' ? 'home' : 'student'));
    document.getElementById('cardAdhkar').addEventListener('click', () => setMode(mode === 'adhkar' ? 'home' : 'adhkar'));
    document.getElementById('studentHomeBtn').addEventListener('click', () => setMode('home'));
    document.getElementById('adhkarHomeBtn').addEventListener('click', () => setMode('home'));
    document.getElementById('teacherHomeBtn').addEventListener('click', () => switchView('public'));
    document.getElementById('adminHomeBtn').addEventListener('click', () => switchView('public'));


    let _astGenderFilter = 'all';
    function parseHifzPagesCount(rawText) {
      const t = String(rawText || '').trim();
      if (!t) return 0;
      if (t.includes('جزء') || t.includes('سرد')) return 20;
      if (t.includes('أقل من')) return 0.5;
      if (t.includes('صفحتين')) return 2;
      const m = t.match(/(\d+(?:\.\d+)?)/);
      if (m) return parseFloat(m[1]) || 0;
      if (t.includes('صفحة')) return 1;
      return 0;
    }
    function computeDistinguishedRanking(genderFilter = 'all') {
      const rows = [];
      (state.students || []).forEach(s => {
        const c = (state.circles || []).find(x => String(x.id) === String(s.circleId)) || { name: '', gender: 'male' };
        const g = c.gender === 'female' ? 'female' : 'male';
        if (genderFilter !== 'all' && g !== genderFilter) return;
        const grid = Array.isArray(s.attGrid) ? s.attGrid : [];
        const presentDays = grid.filter(x => x === 'p').length;
        const attPct = Number(s.attendance || 0);
        let hifzPages = 0;
        (s.recitations || []).forEach(r => {
          const tp = String(r.type || '');
          if (tp === 'حفظ' || tp === 'new' || tp.includes('حفظ')) {
            const pVal = parseHifzPagesCount(r.pages || r.range || '');
            hifzPages += pVal > 0 ? pVal : parseHifzPagesCount(r.surah || '');
          }
        });
        hifzPages = Math.round(hifzPages * 10) / 10;
        // Combined ranking: prioritizes BOTH attendance (present days & %) AND strictly Hifz pages
        const score = (attPct * 1.2) + (presentDays * 4) + (hifzPages * 6);
        rows.push({
          studentId: String(s.id),
          name: s.name || '',
          circleId: String(s.circleId || ''),
          circleName: c.name || '',
          gender: g,
          attPct,
          presentDays,
          hifzPages,
          score
        });
      });
      rows.sort((a, b) => (b.score - a.score) || (b.hifzPages - a.hifzPages) || (b.attPct - a.attPct));
      return rows;
    }
    function renderDistinguishedPanel() {
      const list = document.getElementById('aDistinguishedList');
      const selBox = document.getElementById('aStarsSelectedBox');
      const selCnt = document.getElementById('aStarsSelectedCount');
      const selChips = document.getElementById('aStarsSelectedChips');
      if (!list) return;
      state.monthlyStars = Array.isArray(state.monthlyStars) ? state.monthlyStars : [];
      if (selBox && selCnt && selChips) {
        selCnt.textContent = String(state.monthlyStars.length);
        selBox.classList.toggle('hidden', state.monthlyStars.length === 0);
        selChips.innerHTML = '';
        state.monthlyStars.forEach(st => {
          const chip = document.createElement('span');
          chip.className = `inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold text-white ${st.gender === 'female' ? 'bg-[#8C3B52]' : 'bg-[#19548A]'}`;
          chip.innerHTML = `<span>${escapeHtml(st.name)}</span><button type="button" class="rm-st opacity-85 hover:opacity-100 px-0.5">✕</button>`;
          chip.querySelector('.rm-st').addEventListener('click', () => {
            state.monthlyStars = state.monthlyStars.filter(x => String(x.studentId) !== String(st.studentId));
            saveLocal(); renderHome(); renderDistinguishedPanel();
            showToast('تمت إزالة نجم الشهر');
          });
          selChips.appendChild(chip);
        });
      }
      const ranked = computeDistinguishedRanking(_astGenderFilter);
      if (!ranked.length) {
        list.innerHTML = '<div class="text-center text-xs opacity-70 py-4">لا يوجد طلاب في هذا التصنيف حالياً.</div>';
        return;
      }
      list.innerHTML = '';
      ranked.forEach((r, idx) => {
        const isStar = state.monthlyStars.some(x => String(x.studentId) === r.studentId);
        const row = document.createElement('div');
        row.className = 'ku-t-row rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 text-xs font-bold';
        row.innerHTML = `
          <div class="flex items-center gap-2.5 min-w-0 flex-1">
            <span class="w-7 h-7 rounded-xl ${r.gender === 'female' ? 'bg-[#8C3B52]' : 'bg-[#19548A]'} text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">${idx + 1}</span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="ku-t-name truncate font-extrabold">${escapeHtml(r.name)}</span>
                <span class="px-1.5 py-0.5 rounded-md ${r.gender === 'female' ? 'bg-[#8C3B52]/15 text-[#8C3B52]' : 'bg-[#19548A]/15 text-[#19548A] dark:text-[#6DABC6]'} text-[9px] font-extrabold">${r.gender === 'female' ? 'إناث' : 'ذكور'}</span>
              </div>
              <div class="text-[10px] opacity-80 mt-0.5">
                ${escapeHtml(r.circleName)} · حضور ${r.attPct}% (${r.presentDays} يوم) · <b>حفظ: ${r.hifzPages} ص</b>
              </div>
            </div>
          </div>
          <button type="button" class="tog-star px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold shrink-0 active:scale-95 transition ${isStar ? 'bg-[#19548A] text-white' : 'ku-btn-gold-glass text-white'}">${isStar ? 'إزالة النجم' : 'تعيين نجم'}</button>`;
        row.querySelector('.tog-star').addEventListener('click', () => {
          if (isStar) {
            state.monthlyStars = state.monthlyStars.filter(x => String(x.studentId) !== r.studentId);
            showToast('تمت إزالة ' + r.name + ' من نجوم الشهر');
          } else {
            state.monthlyStars.push(r);
            showToast('تم تعيين ' + r.name + ' نجم الشهر');
          }
          saveLocal();
          renderHome();
          renderDistinguishedPanel();
        });
        list.appendChild(row);
      });
    }
    document.querySelectorAll('.ast-filter').forEach(btn => btn.addEventListener('click', () => {
      _astGenderFilter = btn.dataset.astf || 'all';
      document.querySelectorAll('.ast-filter').forEach(b => {
        b.className = b === btn
          ? 'ast-filter py-2 rounded-xl ku-btn-student-glass text-white text-[11px] font-extrabold'
          : 'ast-filter py-2 rounded-xl ku-glass-chip text-[11px] font-extrabold';
      });
      renderDistinguishedPanel();
    }));

    function collectArchivedMonthsMap() {
      const map = {};
      (state.students || []).forEach(s => {
        const arch = s.monthlyArchive || {};
        Object.keys(arch).forEach(label => {
          if (!map[label]) map[label] = { label, students: 0, recs: 0, records: [] };
          const d = arch[label] || {};
          map[label].students += 1;
          map[label].recs += Array.isArray(d.recitations) ? d.recitations.length : 0;
          map[label].records.push({
            studentId: String(s.id),
            studentName: s.name || '',
            circleId: String(s.circleId || ''),
            attendance: Number(d.attendance || 0),
            attGrid: Array.isArray(d.attGrid) ? d.attGrid : [],
            recitations: Array.isArray(d.recitations) ? d.recitations : []
          });
        });
      });
      return map;
    }

    function renderStoragePanel() {
      const box = document.getElementById('aStorageList');
      const cnt = document.getElementById('aStorageCount');
      if (!box) return;
      const map = collectArchivedMonthsMap();
      const labels = Object.keys(map);
      if (cnt) cnt.textContent = String(labels.length);
      if (!labels.length) {
        box.innerHTML = '<div class="text-center text-xs opacity-70 py-4">لا توجد أشهر مؤرشفة حالياً. يمكنك إضافة شهر من ملف JSON.</div>';
        return;
      }
      box.innerHTML = '';
      labels.forEach(lbl => {
        const info = map[lbl];
        const row = document.createElement('div');
        row.className = 'ku-t-row rounded-2xl px-3.5 py-3 flex items-center justify-between gap-2 text-xs font-bold';
        row.innerHTML = `
          <div class="min-w-0 flex-1">
            <div class="ku-t-name truncate font-extrabold">${escapeHtml(lbl)}</div>
            <div class="text-[10px] opacity-75">${info.students} طالب · ${info.recs} تسميع</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" class="exp-m px-2.5 py-1.5 rounded-lg bg-[#19548A] text-white text-[10px] font-extrabold active:scale-95 transition">تحميل JSON</button>
            <button type="button" class="del-m px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-[10px] font-extrabold active:scale-95 transition">حذف</button>
          </div>`;
        row.querySelector('.exp-m').addEventListener('click', () => {
          const payload = { monthLabel: lbl, exportedAt: new Date().toISOString(), records: info.records };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `month_${lbl.replace(/\s+/g, '_')}.json`;
          a.click();
          showToast('تم تصدير الشهر: ' + lbl);
        });
        row.querySelector('.del-m').addEventListener('click', () => {
          if (!confirm(`حذف الشهر المؤرشف "${lbl}" من جميع الطلاب؟ (يُنصح بتحميل نسخة JSON أولاً)`)) return;
          state.students.forEach(s => {
            if (s.monthlyArchive && s.monthlyArchive[lbl]) {
              const mk = s.monthlyArchive[lbl].key;
              if (s._rawMonths && mk && s._rawMonths[mk]) delete s._rawMonths[mk];
              delete s.monthlyArchive[lbl];
            }
            if (s._rawMonths && typeof s._rawMonths === 'object') {
              Object.keys(s._rawMonths).forEach(k => {
                if ((s._rawMonths[k] && s._rawMonths[k].label) === lbl) delete s._rawMonths[k];
              });
            }
          });
          saveLocal();
          renderStoragePanel();
          if (typeof renderAdmin === 'function') renderAdmin();
          showToast('تم حذف الشهر: ' + lbl);
        });
        box.appendChild(row);
      });
    }

    const _aArchBtn = document.getElementById('aArchiveCurrentMonthBtn');
    if (_aArchBtn) _aArchBtn.addEventListener('click', () => {
      const inp = document.getElementById('aArchiveMonthName');
      const resetChk = document.getElementById('aArchiveResetChk');
      const now = new Date();
      const defaultLbl = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const lbl = (inp && inp.value.trim()) ? inp.value.trim() : defaultLbl;
      const shouldReset = resetChk ? resetChk.checked : true;
      if (!state.students.length) { showToast('لا يوجد طلاب للأرشفة'); return; }
      const msg = shouldReset
        ? `أرشفة الشهر "${lbl}" لجميع الطلاب (${state.students.length} طالب) وتصفير الشهر الحالي؟`
        : `أرشفة نسخة من الشهر "${lbl}" لجميع الطلاب (${state.students.length} طالب) دون تصفير؟`;
      if (!confirm(msg)) return;
      const mk = `arch_${now.getFullYear()}_${String(now.getMonth() + 1).padStart(2, '0')}_${Date.now()}`;
      state.students.forEach(s => {
        s.monthlyArchive = s.monthlyArchive || {};
        s.monthlyArchive[lbl] = {
          key: mk,
          attendance: Number(s.attendance || 0),
          attGrid: Array.isArray(s.attGrid) ? [...s.attGrid] : [],
          recitations: Array.isArray(s.recitations) ? JSON.parse(JSON.stringify(s.recitations)) : []
        };
        if (shouldReset) {
          const c = state.circles.find(x => String(x.id) === String(s.circleId));
          const days = Math.max(12, Math.min(30, Number((c && c.days) || (s.attGrid && s.attGrid.length) || 12)));
          s.attGrid = Array(days).fill('');
          s.recitations = [];
          s.attendance = 100;
          s.absences = 0;
        }
      });
      if (inp) inp.value = '';
      saveLocal();
      renderStoragePanel();
      if (typeof renderAdmin === 'function') renderAdmin();
      showToast(`تمت أرشفة الشهر "${lbl}" بنجاح`);
    });

    const _impMonthInp = document.getElementById('aImportMonthFile');
    if (_impMonthInp) _impMonthInp.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(String(reader.result || '{}'));
          const lbl = String(obj.monthLabel || obj.label || file.name.replace(/\.json$/i, '')).trim();
          const records = Array.isArray(obj.records) ? obj.records : [];
          if (!lbl || !records.length) { showToast('ملف JSON غير صالح أو فارغ'); return; }
          let added = 0;
          records.forEach(rec => {
            const stu = state.students.find(s => String(s.id) === String(rec.studentId) || (rec.studentName && s.name === rec.studentName));
            if (stu) {
              stu.monthlyArchive = stu.monthlyArchive || {};
              stu.monthlyArchive[lbl] = {
                attendance: Number(rec.attendance || 0),
                attGrid: Array.isArray(rec.attGrid) ? rec.attGrid : [],
                recitations: Array.isArray(rec.recitations) ? rec.recitations : []
              };
              added++;
            }
          });
          saveLocal();
          renderStoragePanel();
          if (typeof renderAdmin === 'function') renderAdmin();
          showToast(`تمت إضافة الشهر "${escapeHtml(lbl)}" (${added} طالب)`);
        } catch (_) {
          showToast('تعذر قراءة ملف JSON');
        }
        e.target.value = '';
      };
      reader.readAsText(file, 'utf-8');
    });

    const _kfhb = document.getElementById('kuFloatingHomeBtn');
    if (_kfhb) _kfhb.addEventListener('click', () => {
      const tView = document.getElementById('viewTeacher');
      if (tView && !tView.classList.contains('hidden') && typeof teacherSubView !== 'undefined' && teacherSubView === 'student' && typeof openTeacherSubView === 'function') {
        openTeacherSubView('home');
        return;
      }
      switchView('public');
    });
    document.getElementById('spHomeBtn1').addEventListener('click', () => switchView('public'));
    document.getElementById('spHomeBtn2').addEventListener('click', () => switchView('public'));

    document.getElementById('spTabFollow').addEventListener('click', () => switchSpTab('follow'));
    document.getElementById('spTabPoints').addEventListener('click', () => switchSpTab('points'));
    document.getElementById('spPinToggle').addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      if (s) {
        s.pinned = !s.pinned;
        saveLocal();
        renderStudents();
        renderStudentProfile();
        if (s.pinned) showToast('تم تثبيت الطالب · سيتم التذكير قبل موعد الحلقة بساعة');
      }
    });
    function moveSpFilterLiquidPill() {
      const wrap = document.getElementById('spFilterTabsWrap');
      const pill = document.getElementById('spFilterLiquidPill');
      if (!wrap || !pill) return;
      const activeBtn = wrap.querySelector('.sp-filter.is-active') || wrap.querySelector('.sp-filter');
      if (!activeBtn) return;
      const wRect = wrap.getBoundingClientRect();
      const bRect = activeBtn.getBoundingClientRect();
      if (wRect.width === 0 || bRect.width === 0) return;
      const offsetLeft = bRect.left - wRect.left - 4;
      pill.style.width = `${bRect.width}px`;
      pill.style.transform = `translate3d(${offsetLeft}px, 0, 0)`;
    }
    window.addEventListener('resize', moveSpFilterLiquidPill);

    document.querySelectorAll('.sp-filter').forEach(btn => btn.addEventListener('click', () => {
      spFilter = btn.dataset.f;
      document.querySelectorAll('.sp-filter').forEach(b => b.classList.toggle('is-active', b === btn));
      moveSpFilterLiquidPill();
      renderStudentProfile();
      const recBox = document.getElementById('spRecRows');
      if (recBox) { recBox.classList.remove('ku-tab-swap'); void recBox.offsetWidth; recBox.classList.add('ku-tab-swap'); }
    }));

    document.getElementById('searchTrigger').addEventListener('click', () => { document.getElementById('searchPill').classList.add('is-open'); document.getElementById('searchInput').focus(); renderStudents(); });
    document.getElementById('searchClear').addEventListener('click', (e) => { e.stopPropagation(); document.getElementById('searchInput').value = ''; document.getElementById('searchPill').classList.remove('is-open'); renderStudents(); });
    const _sInpEl = document.getElementById('searchInput');
    if (_sInpEl) {
      _sInpEl.addEventListener('input', () => {
        renderStudents();
        if (window._kuDirectorPassHash) return;
        const q = _sInpEl.value.trim();
        clearTimeout(_kuSearchTimer);
        if (q.length >= 2) {
          _kuSearchTimer = setTimeout(() => searchStudentsFromServer(q), 280);
        }
      });
    }

    function moveAdhkarLiquidPill() {
      const wrap = document.getElementById('adhkarTabsWrap');
      const pill = document.getElementById('adhkarLiquidPill');
      if (!wrap || !pill) return;
      const activeBtn = wrap.querySelector('.adhkar-cat.is-active') || wrap.querySelector('.adhkar-cat');
      if (!activeBtn) return;
      const wRect = wrap.getBoundingClientRect();
      const bRect = activeBtn.getBoundingClientRect();
      if (wRect.width === 0 || bRect.width === 0) return;
      const offsetLeft = bRect.left - wRect.left - 4;
      pill.style.width = `${bRect.width}px`;
      pill.style.transform = `translate3d(${offsetLeft}px, 0, 0)`;
    }

    document.querySelectorAll('.adhkar-cat').forEach(btn => btn.addEventListener('click', () => {
      adhkarCat = btn.dataset.cat;
      document.querySelectorAll('.adhkar-cat').forEach(b => b.classList.toggle('is-active', b === btn));
      moveAdhkarLiquidPill();
      const box = document.getElementById('adhkarList');
      if (box) { box.classList.remove('ku-tab-swap'); void box.offsetWidth; box.classList.add('ku-tab-swap'); }
      renderAdhkar();
    }));

    window.addEventListener('resize', moveAdhkarLiquidPill);

    // Global Glaze Ripple + Jelly Bounce on all buttons (inspired by Ceramic Tile & Liquid Glass UI)
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('button, .ku-morph-card, .ku-acc-head');
      if (!btn || btn.disabled) return;
      btn.classList.add('ku-ripple-host');
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 0.9;
      const x = e.clientX ? (e.clientX - rect.left) : rect.width / 2;
      const y = e.clientY ? (e.clientY - rect.top) : rect.height / 2;
      const wave = document.createElement('span');
      wave.className = 'ku-glaze-wave';
      wave.style.width = `${size}px`;
      wave.style.height = `${size}px`;
      wave.style.left = `${x}px`;
      wave.style.top = `${y}px`;
      btn.appendChild(wave);
      setTimeout(() => wave.remove(), 540);

      if (!btn.classList.contains('ku-acc-head') && !btn.classList.contains('ku-switch')) {
        btn.classList.remove('ku-jelly-pop');
        void btn.offsetWidth;
        btn.classList.add('ku-jelly-pop');
      }
    }, { passive: true });
    document.getElementById('resetAllAdhkarBtn').addEventListener('click', () => {
      Object.keys(counts).forEach(k => delete counts[k]);
      openAdhkarTitles.clear();
      renderAdhkar();
      showToast('تم تصفير جميع الأذكار');
    });

    document.querySelectorAll('.t-tab').forEach(btn => btn.addEventListener('click', () => {
      const k = btn.dataset.ttab;
      // legacy tabs removed
      document.querySelectorAll('.t-tab').forEach(b => b.className = b === btn ? 't-tab py-2.5 rounded-2xl ku-btn-student-glass text-xs font-extrabold' : 't-tab py-2.5 rounded-2xl ku-glass-chip text-xs font-extrabold');
    }));

    document.querySelectorAll('.a-tab').forEach(btn => btn.addEventListener('click', () => {
      const k = btn.dataset.atab;
      document.getElementById('aPanelCircles').classList.toggle('hidden', k !== 'circles');
      document.getElementById('aPanelPoints').classList.toggle('hidden', k !== 'points');
      document.getElementById('aPanelStats').classList.toggle('hidden', k !== 'stats');
      document.getElementById('aPanelServer').classList.toggle('hidden', k !== 'server');
      document.getElementById('aPanelSocial').classList.toggle('hidden', k !== 'social');
      const sp = document.getElementById('aPanelStorage');
      if (sp) sp.classList.toggle('hidden', k !== 'storage');
      if (k === 'storage' && typeof renderStoragePanel === 'function') renderStoragePanel();
      const np = document.getElementById('aPanelNotifs');
      if (np) np.classList.toggle('hidden', k !== 'notifs');
      if (k === 'notifs' && typeof renderAdminNotifsPanel === 'function') renderAdminNotifsPanel();
      const stp = document.getElementById('aPanelStars');
      if (stp) stp.classList.toggle('hidden', k !== 'stars');
      if (k === 'stars' && typeof renderDistinguishedPanel === 'function') renderDistinguishedPanel();
      document.querySelectorAll('.a-tab').forEach(b => b.className = b === btn ? 'a-tab px-3 py-2 rounded-2xl ku-btn-student-glass text-white text-[11px] font-extrabold' : 'a-tab px-3 py-2 rounded-2xl ku-glass-chip text-[11px] font-extrabold');
      if (k === 'server') { renderServerPanel(); checkServerHealth(); }
    }));

    if (document.getElementById('tStudentSearch')) document.getElementById('tStudentSearch').addEventListener('input', renderTeacher);
    if (document.getElementById('tSearchCircleBtn')) document.getElementById('tSearchCircleBtn').addEventListener('click', () => {
      const box = document.getElementById('tSearchBoxWrap');
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) document.getElementById('tStudentSearch').focus();
    });
    if (document.getElementById('tPinCurrentBtn')) document.getElementById('tPinCurrentBtn').addEventListener('click', () => {
      const idx = pinnedCircleIds.indexOf(activeCircleId);
      if (idx >= 0) {
        pinnedCircleIds.splice(idx, 1);
        if (window._kuCirclePasswords) delete window._kuCirclePasswords[activeCircleId];
        savePinnedCircles();
        showToast('تم إلغاء تثبيت الحلقة');
      } else {
        pinnedCircleIds.push(activeCircleId);
        savePinnedCircles();
        showToast('تم تثبيت الحلقة — لن تحتاج كلمة سر مرة ثانية');
      }
      renderTeacher();
    });
    if (document.getElementById('tOpenScheduleBtn')) document.getElementById('tOpenScheduleBtn').addEventListener('click', () => setTeacherSubView('schedule'));
    if (document.getElementById('tOpenArchiveTabBtn')) document.getElementById('tOpenArchiveTabBtn').addEventListener('click', () => setTeacherSubView('archive'));
    if (document.getElementById('tSchedBackBtn')) document.getElementById('tSchedBackBtn').addEventListener('click', () => setTeacherSubView('home'));
    if (document.getElementById('tArchBackBtn')) document.getElementById('tArchBackBtn').addEventListener('click', () => setTeacherSubView('home'));
    if (document.getElementById('tspBackBtn')) document.getElementById('tspBackBtn').addEventListener('click', () => setTeacherSubView('home'));

    if (document.getElementById('tSingleAddBtn')) document.getElementById('tSingleAddBtn').addEventListener('click', () => document.getElementById('tSingleStudentModal').classList.remove('hidden'));
    if (document.getElementById('closeTSingleBtn')) document.getElementById('closeTSingleBtn').addEventListener('click', () => document.getElementById('tSingleStudentModal').classList.add('hidden'));
    if (document.getElementById('tSingleConfirmBtn')) document.getElementById('tSingleConfirmBtn').addEventListener('click', () => {
      const name = document.getElementById('tSingleNameInput').value.trim();
      if (!name) { showToast('اكتب اسم الطالب'); return; }
      const c = state.circles.find(x => x.id === activeCircleId);
      state.students.push({ id: Date.now() + Math.random(), circleId: activeCircleId, name, attendance: 100, juz: 0, points: 0, absences: 0, pinned: false, attGrid: Array((c && c.days) || 12).fill('p'), pointsLog: [], recitations: [], badges: [] });
      document.getElementById('tSingleNameInput').value = '';
      document.getElementById('tSingleStudentModal').classList.add('hidden');
      saveLocal(); renderTeacher(); renderStudents(); showToast('تمت إضافة الطالب');
    });
    if (document.getElementById('tspAddDayBtn')) document.getElementById('tspAddDayBtn').addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      const c = state.circles.find(x => x.id === activeCircleId);
      if (!s || !c) return;
      if (tspMonthKey === 'current') {
        if ((c.days || 12) >= 30) { showToast('الحد الأقصى 30 يوماً'); return; }
        c.days = (c.days || 12) + 1;
        state.students.filter(st => st.circleId === activeCircleId).forEach(st => recalcStudentAtt(st, c.days));
      } else {
        const mData = s.monthlyArchive && s.monthlyArchive[tspMonthKey];
        if (mData && (mData.attGrid || []).length < 30) {
          mData.attGrid.push('p');
          const d = mData.attGrid.length;
          const aCnt = mData.attGrid.filter(x => x === 'a').length;
          const eCnt = mData.attGrid.filter(x => x === 'e').length;
          mData.attendance = Math.max(0, Math.round(((d - aCnt - eCnt * 0.25) / d) * 100));
        }
      }
      saveLocal(); renderTeacherStudentPage(); showToast('تمت إضافة يوم جديد');
    });

    if (document.getElementById('tspOpenAddPopupBtn')) document.getElementById('tspOpenAddPopupBtn').addEventListener('click', () => {
      setTeacherSubView('home');
    });

    if (document.getElementById('tspAddBadgeBtn')) document.getElementById('tspAddBadgeBtn').addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      if (!s) return;
      renderTsmBadges(s);
      document.getElementById('tAddBadgeModal').classList.remove('hidden');
    });
    if (document.getElementById('closeTBadgeModalBtn')) document.getElementById('closeTBadgeModalBtn').addEventListener('click', () => document.getElementById('tAddBadgeModal').classList.add('hidden'));
    if (document.getElementById('tSaveCustomBadgeBtn')) document.getElementById('tSaveCustomBadgeBtn').addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      const txt = document.getElementById('tCustomBadgeInput').value.trim();
      if (!s || !txt) { showToast('اكتب نص الوسم أولاً'); return; }
      s.badges = s.badges || [];
      if (!s.badges.includes(txt)) s.badges.push(txt);
      document.getElementById('tCustomBadgeInput').value = '';
      saveLocal(); renderTsmBadges(s); renderTeacherStudentPage(); showToast('تمت إضافة الوسم: ' + txt);
    });

    if (document.getElementById('tspOpenArchivesBtn')) document.getElementById('tspOpenArchivesBtn').addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      if (!s) return;
      const box = document.getElementById('tspArchPickerList');
      box.innerHTML = '';
      const keys = ['current', ...Object.keys(s.monthlyArchive || {})];
      keys.forEach(mk => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs font-extrabold ${mk === tspMonthKey ? 'ku-btn-student-glass text-white' : 'ku-glass-chip'}`;
        const label = mk === 'current' ? 'الشهر الحالي (رجب 1448)' : mk;
        const pct = mk === 'current' ? s.attendance : (s.monthlyArchive[mk].attendance || 0);
        b.innerHTML = `<span>${label}</span><span>${pct}%</span>`;
        b.addEventListener('click', () => {
          tspMonthKey = mk;
          document.getElementById('tStudentArchPickerModal').classList.add('hidden');
          renderTeacherStudentPage();
        });
        box.appendChild(b);
      });
      document.getElementById('tStudentArchPickerModal').classList.remove('hidden');
    });
    if (document.getElementById('closeTspArchPickerBtn')) document.getElementById('closeTspArchPickerBtn').addEventListener('click', () => document.getElementById('tStudentArchPickerModal').classList.add('hidden'));
    document.getElementById('aPointsSearch').addEventListener('input', renderAdmin);
    document.getElementById('tAddDayBtn').addEventListener('click', () => {
      const c = state.circles.find(x => x.id === activeCircleId);
      if (!c) return;
      if ((c.days || 12) >= 30) { showToast('الحد الأقصى 30 يوماً'); return; }
      c.days = (c.days || 12) + 1;
      state.students.filter(s => s.circleId === activeCircleId).forEach(s => recalcStudentAtt(s, c.days));
      selectedTeacherDay = c.days - 1;
      saveLocal();
      renderTeacher();
      showToast('تمت إضافة اليوم ' + c.days);
    });

    if (document.getElementById('tPrintTableBtn')) document.getElementById('tPrintTableBtn').addEventListener('click', () => {
      const c = state.circles.find(x => x.id === activeCircleId) || state.circles[0];
      const days = c.days || 12;
      const students = state.students.filter(s => s.circleId === activeCircleId).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
      const totalPages = Math.ceil(days / 6);
      let pagesHtml = '';
      for (let p = 0; p < totalPages; p++) {
        const startDay = p * 6;
        const endDay = Math.min(days, startDay + 6);
        let dayHeads1 = '';
        let dayHeads2 = '';
        for (let d = startDay; d < endDay; d++) {
          dayHeads1 += `<th colspan="4">اليوم ${d + 1} والتاريخ: .... / ....</th>`;
          dayHeads2 += `<th>السورة</th><th>من</th><th>إلى</th><th>التقدير</th>`;
        }
        const bodyRows = students.map((s, idx) => {
          let dayCells = '';
          const recs = s.recitations || [];
          for (let d = startDay; d < endDay; d++) {
            const st = (s.attGrid && s.attGrid[d]) || 'p';
            const attLbl = st === 'p' ? 'ح' : st === 'e' ? 'م' : 'غ';
            const r = recs[d];
            const surahTxt = r ? `${escapeHtml(r.surah)}` : (st === 'a' ? 'غائب' : '');
            let fromTxt = '', toTxt = '';
            if (r && r.range) {
              if (r.range.includes('-')) {
                const parts = r.range.split('-').map(x => x.trim());
                fromTxt = parts[0] || ''; toTxt = parts[1] || '';
              } else { fromTxt = r.range; toTxt = r.range; }
            }
            const gradeTxt = r ? (r.grade || attLbl) : attLbl;
            dayCells += `<td>${surahTxt}</td><td>${fromTxt}</td><td>${toTxt}</td><td>${gradeTxt}</td>`;
          }
          return `<tr><td>${idx + 1}</td><td style="text-align:right;font-weight:700;white-space:nowrap;padding:3px 5px">${escapeHtml(s.name)}</td>${dayCells}</tr>`;
        }).join('');
        pagesHtml += `
          <div class="ku-print-page">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;direction:rtl;font-size:11px;font-weight:800;border-bottom:2px solid #0f172a;padding-bottom:4px">
              <span>جمعية خير أمة لتحفيظ القرآن الكريم</span>
              <span style="font-size:13px">جدول متابعة حلقات القرآن — ${escapeHtml(c.name)}</span>
              <span>صفحة ${p + 1} من ${totalPages}</span>
            </div>
            <table class="ku-print-table">
              <thead>
                <tr><th rowspan="2" style="width:24px">م</th><th rowspan="2" style="min-width:110px">الاسم</th>${dayHeads1}</tr>
                <tr>${dayHeads2}</tr>
              </thead>
              <tbody>${bodyRows}</tbody>
            </table>
          </div>`;
      }
      document.getElementById('printArea').innerHTML = pagesHtml;
      window.print();
    });

    if (document.getElementById('tSaveAnnBtn')) {
      document.getElementById('tSaveAnnBtn').addEventListener('click', () => {
        const c = state.circles.find(x => x.id === activeCircleId);
        if (!c) return;
        c.ann = document.getElementById('tCircleAnnInput').value.trim();
        saveLocal();
        showToast('تم تحديث إعلان الحلقة');
      });
    }

    document.getElementById('tArchiveMonthBtn').addEventListener('click', () => {
      const c = state.circles.find(x => x.id === activeCircleId);
      if (!c) return;
      const title = prompt('أدخل اسم الشهر المراد أرشفته:', 'رجب 1448');
      if (!title || !title.trim()) return;
      const cleanTitle = title.trim();
      const days = c.days || 12;
      const cStudents = state.students.filter(s => s.circleId === activeCircleId);
      cStudents.forEach(s => {
        recalcStudentAtt(s, days);
        s.monthlyArchive = s.monthlyArchive || {};
        s.monthlyArchive[cleanTitle] = {
          attendance: s.attendance,
          attGrid: [...(s.attGrid || [])],
          recitations: JSON.parse(JSON.stringify(s.recitations || []))
        };
      });
      const avg = cStudents.length ? Math.round(cStudents.reduce((a, s) => a + s.attendance, 0) / cStudents.length) : 0;
      const existing = state.archives.find(a => a.circleId === activeCircleId && a.title === cleanTitle);
      if (existing) { existing.avg = avg; existing.days = days; }
      else state.archives.unshift({ id: 'a' + Date.now(), title: cleanTitle, circleId: activeCircleId, avg, days });
      saveLocal();
      renderTeacher();
      renderHome();
      showToast('تمت أرشفة ' + cleanTitle + ' وتحديث نجوم الشهر');
    });
    document.getElementById('tSyncBtn').addEventListener('click', async () => {
      localStorage.setItem('ku_app_v2', JSON.stringify(state));
      const r = await pushToSupabase(true);
      showToast(r.ok ? 'تم الحفظ والرفع للسيرفر' : (r.offline ? 'تم الحفظ محلياً (أوفلاين)' : `تعذر الرفع للسيرفر (${r.status || 'خطأ'})`));
    });
    document.getElementById('tBulkAddBtn').addEventListener('click', () => document.getElementById('bulkModal').classList.remove('hidden'));
    document.getElementById('closeBulkBtn').addEventListener('click', () => document.getElementById('bulkModal').classList.add('hidden'));
    document.getElementById('bulkConfirmBtn').addEventListener('click', () => {
      const lines = document.getElementById('bulkInput').value.split('\n').map(x => x.trim()).filter(Boolean);
      lines.forEach(name => state.students.push({ id: Date.now() + Math.random(), circleId: activeCircleId, name, attendance: 100, juz: 0, points: 0, absences: 0, pinned: false, pointsLog: [], recitations: [] }));
      document.getElementById('bulkInput').value = ''; document.getElementById('bulkModal').classList.add('hidden'); saveLocal(); renderTeacher(); renderStudents(); showToast('تمت إضافة ' + lines.length + ' طلاب');
    });
    document.getElementById('tPinAnotherBtn').addEventListener('click', () => {
      document.getElementById('tCirclePinInput').value = '';
      document.getElementById('tCirclePinErr').classList.add('hidden');
      document.getElementById('tCirclePinModal').classList.remove('hidden');
      setTimeout(() => document.getElementById('tCirclePinInput').focus(), 80);
    });
    document.getElementById('closeTCirclePinBtn').addEventListener('click', () => document.getElementById('tCirclePinModal').classList.add('hidden'));
    document.getElementById('tCirclePinConfirmBtn').addEventListener('click', async () => {
      const pw = document.getElementById('tCirclePinInput').value.trim();
      const errEl = document.getElementById('tCirclePinErr');
      if (!pw) {
        errEl.classList.remove('hidden');
        return;
      }
      const btn = document.getElementById('tCirclePinConfirmBtn');
      const oldTxt = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'جارٍ التحقق...';
      errEl.classList.add('hidden');
      try {
        const res = await sbRpc('verify_teacher_login', { p_password: pw });
        let cid = null;
        if (typeof res === 'string' && res) cid = res;
        else if (Array.isArray(res) && res.length) {
          const first = res[0];
          cid = typeof first === 'object' ? (first.circle_id || null) : String(first);
        }
        if (!cid) {
          errEl.classList.remove('hidden');
          return;
        }
        cid = String(cid);
        window._kuCirclePasswords[cid] = pw;
        await pullSingleCircleFromSupabase(cid);
        const found = state.circles.find(c => String(c.id) === cid);
        if (!pinnedCircleIds.includes(cid)) pinnedCircleIds.push(cid);
        savePinnedCircles();
        activeCircleId = cid;
        selectedTeacherDay = 0;
        document.getElementById('tCirclePinModal').classList.add('hidden');
        renderTeacher();
        showToast('تم تثبيت والدخول إلى ' + (found ? found.name : 'الحلقة'));
      } catch (e) {
        errEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.textContent = oldTxt;
      }
    });

    if (document.getElementById('tSearchTrigger')) document.getElementById('tSearchTrigger').addEventListener('click', () => {
      document.getElementById('tSearchPill').classList.add('is-open');
      document.getElementById('tStudentSearch').focus();
    });
    if (document.getElementById('tSearchClear')) document.getElementById('tSearchClear').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('tStudentSearch').value = '';
      document.getElementById('tSearchPill').classList.remove('is-open');
      renderTeacher();
    });

    if (document.getElementById('tspJuzMinus')) document.getElementById('tspJuzMinus').addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      if (!s) return;
      s.juz = Math.max(0, Number(s.juz || 0) - 1);
      saveLocal(); renderTeacherStudentPage();
    });
    if (document.getElementById('tspJuzPlus')) document.getElementById('tspJuzPlus').addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      if (!s) return;
      s.juz = Math.min(30, Number(s.juz || 0) + 1);
      saveLocal(); renderTeacherStudentPage();
    });

    const _KU_DAYS_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

    function renderAdminNotifsPanel() {
      const sel = document.getElementById('aNotifTargetCircle');
      if (sel) {
        const cur = sel.value;
        sel.innerHTML = '<option value="">كل الحلقات</option>' +
          state.circles.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
        sel.value = cur;
      }
      const box = document.getElementById('aActiveNotifBox');
      const txt = document.getElementById('aActiveNotifTxt');
      const obj = state.announcementObj || {};
      const body = (obj.body || state.announcement || '').trim();
      if (box && txt) {
        if (body) {
          box.classList.remove('hidden');
          txt.textContent = `${obj.type || 'إشعار'}: ${obj.title || ''} — ${body}`;
        } else {
          box.classList.add('hidden');
        }
      }
      const list = document.getElementById('aSchedulesList');
      if (!list) return;
      if (!state.circles.length) {
        list.innerHTML = '<div class="text-center text-xs opacity-70 py-3">لا توجد حلقات حالياً.</div>';
        return;
      }
      list.innerHTML = '';
      state.circles.forEach(c => {
        const card = document.createElement('div');
        card.className = 'ku-t-row rounded-2xl p-3 space-y-2.5';
        const days = Array.isArray(c.scheduleDays) ? c.scheduleDays.map(Number) : [];
        const hh = (c.scheduleHour !== null && c.scheduleHour !== undefined) ? String(c.scheduleHour).padStart(2, '0') : '';
        const mm = (c.scheduleMinute !== null && c.scheduleMinute !== undefined) ? String(c.scheduleMinute).padStart(2, '0') : '00';
        const timeVal = hh !== '' ? `${hh}:${mm}` : '';
        const dayBtns = _KU_DAYS_AR.map((dn, idx) => {
          const active = days.includes(idx);
          return `<button type="button" data-d="${idx}" class="sch-day px-2 py-1 rounded-lg text-[10px] font-extrabold transition ${active ? 'bg-[#19548A] text-white' : 'ku-glass-chip opacity-75'}">${dn}</button>`;
        }).join('');
        card.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-extrabold ku-t-name truncate">${escapeHtml(c.name)}</span>
            <span class="text-[10px] font-bold opacity-75 shrink-0">${escapeHtml(c.schedule || 'غير محدد')}</span>
          </div>
          <div class="flex flex-wrap gap-1">${dayBtns}</div>
          <div class="flex items-center gap-2">
            <input type="time" class="sch-time flex-1 rounded-xl ku-glass-chip px-3 py-1.5 text-xs font-bold outline-none" value="${timeVal}" />
            <button type="button" class="sch-save px-3 py-1.5 rounded-xl bg-[#9A7336] text-white text-[11px] font-extrabold shrink-0 active:scale-95 transition">حفظ الموعد</button>
          </div>`;
        card.querySelectorAll('.sch-day').forEach(b => {
          b.addEventListener('click', () => {
            const d = Number(b.dataset.d);
            c.scheduleDays = Array.isArray(c.scheduleDays) ? c.scheduleDays.map(Number) : [];
            if (c.scheduleDays.includes(d)) c.scheduleDays = c.scheduleDays.filter(x => x !== d);
            else c.scheduleDays.push(d);
            b.className = c.scheduleDays.includes(d)
              ? 'sch-day px-2 py-1 rounded-lg text-[10px] font-extrabold transition bg-[#19548A] text-white'
              : 'sch-day px-2 py-1 rounded-lg text-[10px] font-extrabold transition ku-glass-chip opacity-75';
          });
        });
        card.querySelector('.sch-save').addEventListener('click', () => {
          const tv = card.querySelector('.sch-time').value;
          if (!tv) { showToast('اختر وقت الحلقة أولاً'); return; }
          const [hStr, mStr] = tv.split(':');
          c.scheduleHour = Number(hStr);
          c.scheduleMinute = Number(mStr);
          const dNames = (c.scheduleDays || []).sort((a, b) => a - b).map(i => _KU_DAYS_AR[i]).join('، ');
          c.schedule = `${dNames ? dNames + ' · ' : ''}${tv}`;
          saveLocal();
          renderAdminNotifsPanel();
          showToast(`تم حفظ موعد ${c.name} (تذكير قبل ساعة)`);
        });
        list.appendChild(card);
      });
    }

    function checkCircleScheduleReminders() {
      const allowedCircleIds = new Set();
      (state.students || []).forEach(s => {
        if (s && s.pinned && s.circleId !== undefined && s.circleId !== null) {
          allowedCircleIds.add(String(s.circleId));
        }
      });
      if (Array.isArray(pinnedCircleIds)) {
        pinnedCircleIds.forEach(cid => { if (cid) allowedCircleIds.add(String(cid)); });
      }
      if (!allowedCircleIds.size) return;

      const now = new Date();
      const todayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
      const dow = now.getDay();
      const nowMin = now.getHours() * 60 + now.getMinutes();

      const byTime = {};
      (state.circles || []).forEach(c => {
        if (!allowedCircleIds.has(String(c.id))) return;
        if (!Array.isArray(c.scheduleDays) || !c.scheduleDays.map(Number).includes(dow)) return;
        if (c.scheduleHour === null || c.scheduleHour === undefined) return;
        const startMin = Number(c.scheduleHour) * 60 + Number(c.scheduleMinute || 0);
        const diff = startMin - nowMin;
        if (diff > -5 && diff <= 60) {
          if (!byTime[startMin]) byTime[startMin] = { diff, circles: [] };
          byTime[startMin].circles.push(c);
        }
      });

      Object.keys(byTime).forEach(stKey => {
        const grp = byTime[stKey];
        const cList = grp.circles;
        if (!cList.length) return;
        const idsSig = cList.map(c => String(c.id)).sort().join('_');
        const remKey = `ku_rem_${todayKey}_${stKey}_${idsSig}`;
        if (localStorage.getItem(remKey)) return;
        localStorage.setItem(remKey, '1');

        let msg = '';
        if (cList.length > 1) {
          msg = 'حان موعد الحلقات';
        } else {
          const c = cList[0];
          msg = grp.diff <= 0
            ? `حان موعد ${c.name}`
            : `تذكير: موعد ${c.name} بعد ${grp.diff} دقيقة`;
        }
        showToast(msg);
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('جمعية خير أمة', { body: msg, icon: './icon-192.png' });
          } catch (_) {}
        }
        const dot = document.getElementById('notifDot');
        if (dot) dot.classList.remove('hidden');
      });
    }

    const _aEnablePushBtn = document.getElementById('aEnablePushBtn');
    if (_aEnablePushBtn) _aEnablePushBtn.addEventListener('click', async () => {
      if (!('Notification' in window)) { showToast('المتصفح لا يدعم إشعارات الجهاز'); return; }
      const perm = await Notification.requestPermission();
      showToast(perm === 'granted' ? 'تم تفعيل إشعارات الجهاز للتذكير قبل الحلقة بساعة' : 'لم يتم منح إذن الإشعارات');
    });

    const _aClearNotifBtn = document.getElementById('aClearNotifBtn');
    if (_aClearNotifBtn) _aClearNotifBtn.addEventListener('click', () => {
      state.announcement = '';
      state.announcementObj = null;
      saveLocal();
      renderHome();
      syncNotifDot();
      renderAdminNotifsPanel();
      showToast('تم مسح الإشعار الحالي');
    });

    document.getElementById('aSaveGenAnnBtn').addEventListener('click', () => {
      const type = document.getElementById('aNotifType').value;
      const targetCid = (document.getElementById('aNotifTargetCircle') && document.getElementById('aNotifTargetCircle').value) || '';
      const targetCircle = targetCid ? state.circles.find(c => String(c.id) === String(targetCid)) : null;
      const rawTitle = document.getElementById('aNotifTitle').value.trim() || type;
      const title = targetCircle ? `${rawTitle} (${targetCircle.name})` : rawTitle;
      const body = document.getElementById('aGenAnnInput').value.trim();
      if (!body) { showToast('اكتب تفاصيل الإشعار أولاً'); return; }
      state.announcement = body;
      state.announcementObj = { type, title, body, circleId: targetCid || null };
      if (targetCircle && type === 'إعلان الحلقة') targetCircle.ann = body;
      document.getElementById('aNotifTitle').value = '';
      document.getElementById('aGenAnnInput').value = '';
      saveLocal();
      syncRamadanMode();
      renderHome();
      syncNotifDot();
      renderAdminNotifsPanel();
      showToast('تم إرسال الإشعار');
    });

    setTimeout(checkCircleScheduleReminders, 2000);
    setInterval(checkCircleScheduleReminders, 60000);
    document.getElementById('aNewCircleBtn').addEventListener('click', async () => {
      const name = (prompt('اسم الحلقة الجديدة:', 'حلقة جديدة ' + (state.circles.length + 1)) || '').trim();
      if (!name) return;
      const pw = (prompt('كلمة مرور الحلقة:', String(Math.floor(1000 + Math.random() * 9000))) || '').trim();
      const isF = confirm('اضغط موافق إذا كانت الحلقة للإناث، أو إلغاء للذكور');
      const newCid = 'c' + Date.now();
      state.circles.push({ id: newCid, name, gender: isF ? 'female' : 'male', pw, ann: '', days: 12 });
      localStorage.setItem('ku_app_v2', JSON.stringify(state));
      renderAdmin();
      if (window._kuDirectorPassHash) {
        try {
          if (pw) {
            await sbRpc('set_circle_password', {
              p_pass_hash: window._kuDirectorPassHash,
              p_circle_id: newCid,
              p_circle_password: pw
            });
            window._kuCirclePasswords[newCid] = pw;
          }
          await pushToSupabase(true);
          showToast('تمت إضافة الحلقة وحفظ كلمة السر على السيرفر');
        } catch (err) {
          if (typeof logServerEvent === 'function') logServerEvent('فشل حفظ كلمة سر الحلقة الجديدة: ' + (err.message || err), true);
          showToast('أُضيفت محلياً لكن فشل حفظ كلمة السر بالسيرفر');
        }
      } else {
        showToast('تمت إضافة الحلقة محلياً — سجل دخول الإدارة لحفظها على السيرفر');
      }
    });
    if (document.getElementById('closeAEditCircleBtn')) document.getElementById('closeAEditCircleBtn').addEventListener('click', () => document.getElementById('aEditCircleModal').classList.add('hidden'));
    if (document.getElementById('aSaveCircleEditBtn')) document.getElementById('aSaveCircleEditBtn').addEventListener('click', async () => {
      const c = state.circles.find(x => x.id === adminEditingCircleId);
      if (!c) return;
      const newName = document.getElementById('aEditCircleName').value.trim() || c.name;
      const newGender = document.getElementById('aEditCircleGender').value || 'male';
      const newPw = document.getElementById('aEditCirclePw').value.trim();
      c.name = newName;
      c.gender = newGender;
      if (newPw) c.pw = newPw;
      localStorage.setItem('ku_app_v2', JSON.stringify(state));
      const saveBtn = document.getElementById('aSaveCircleEditBtn');
      if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'جاري الحفظ...'; }
      try {
        if (window._kuDirectorPassHash) {
          if (newPw) {
            await sbRpc('set_circle_password', {
              p_pass_hash: window._kuDirectorPassHash,
              p_circle_id: String(c.id),
              p_circle_password: newPw
            });
            window._kuCirclePasswords[String(c.id)] = newPw;
            if (typeof savePinnedCircles === 'function') savePinnedCircles();
          }
          await pushToSupabase(true);
          showToast('تم حفظ الحلقة وكلمة السر على السيرفر');
        } else {
          showToast('تم الحفظ محلياً — ادخل للإدارة بكلمة السر للحفظ على السيرفر');
        }
      } catch (err) {
        if (typeof logServerEvent === 'function') logServerEvent('فشل set_circle_password: ' + (err.message || err), true);
        showToast('تعذر حفظ كلمة السر على السيرفر: ' + (err.message || 'خطأ'));
      } finally {
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'حفظ التعديلات'; }
      }
      document.getElementById('aEditCircleModal').classList.add('hidden');
      renderAdmin();
    });
    if (document.getElementById('aDelCircleBtn')) document.getElementById('aDelCircleBtn').addEventListener('click', () => {
      const c = state.circles.find(x => x.id === adminEditingCircleId);
      if (!c) return;
      if (state.circles.length <= 1) { showToast('يجب إبقاء حلقة واحدة على الأقل'); return; }
      if (!confirm('حذف الحلقة ' + c.name + ' وجميع طلابها؟')) return;
      state.circles = state.circles.filter(x => x.id !== c.id);
      state.students = state.students.filter(s => s.circleId !== c.id);
      pinnedCircleIds = pinnedCircleIds.filter(id => id !== c.id);
      saveLocal();
      document.getElementById('aEditCircleModal').classList.add('hidden');
      renderAdmin(); renderStudents();
      showToast('تم حذف الحلقة');
    });
    const _aSocPlatEl = document.getElementById('aSocialPlatform');
    const _aSocIconEl = document.getElementById('aSocialPlatformIcon');
    const updateSocialPlatformIcon = () => { if (_aSocIconEl && _aSocPlatEl) _aSocIconEl.innerHTML = getSocialIconHtml(_aSocPlatEl.value, 'w-8 h-8 rounded-xl'); };
    if (_aSocPlatEl) { _aSocPlatEl.addEventListener('change', updateSocialPlatformIcon); updateSocialPlatformIcon(); }
    document.getElementById('aAddSocialBtn').addEventListener('click', () => {
      const platform = document.getElementById('aSocialPlatform').value;
      const name = document.getElementById('aSocialName').value.trim() || platform;
      let val = document.getElementById('aSocialValue').value.trim();
      if (!val) { showToast('أدخل الرابط أو الرقم أو العنوان أولاً'); return; }
      if (platform === 'واتساب' && /^\+?\d[\d\s-]{6,}$/.test(val)) {
        val = 'https://wa.me/' + val.replace(/[^\d]/g, '');
      } else if (platform === 'هاتف' && /^\+?\d[\d\s-]{5,}$/.test(val)) {
        val = 'tel:' + val.replace(/[^\d+]/g, '');
      }
      state.socialLinks.push({ platform, name, url: val });
      document.getElementById('aSocialName').value = '';
      document.getElementById('aSocialValue').value = '';
      saveLocal(); renderHome(); renderAdmin();
      showToast('تمت إضافة ' + name);
    });
    document.getElementById('aExportJsonBtn').addEventListener('click', () => { const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'khayr_ummah_backup.json'; a.click(); });

    window._srvLog = window._srvLog || [];
    window._srvLastSyncTime = window._srvLastSyncTime || 'لم تتم بعد';
    function logServerEvent(msg, isErr = false) {
      const t = new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      window._srvLog.unshift({ t, msg, isErr });
      if (window._srvLog.length > 25) window._srvLog.pop();
      renderServerPanel();
    }
    window.addEventListener('error', (e) => {
      logServerEvent('خطأ برمجي: ' + (e.message || 'غير معروف'), true);
    });
    function renderServerPanel() {
      const jsonStr = JSON.stringify(state);
      const jsonBytes = new Blob([jsonStr]).size;
      let lsBytes = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          lsBytes += (k.length + (localStorage.getItem(k) || '').length) * 2;
        }
      } catch (_) {}
      const quotaBytes = 5 * 1024 * 1024;
      const pct = Math.min(100, Math.max(1, Math.round((lsBytes / quotaBytes) * 100)));
      const fmt = (b) => b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB';

      if (document.getElementById('srvStorageText')) document.getElementById('srvStorageText').textContent = `${fmt(lsBytes)} / 5 MB`;
      if (document.getElementById('srvJsonSize')) document.getElementById('srvJsonSize').textContent = fmt(jsonBytes);
      if (document.getElementById('srvStoragePct')) document.getElementById('srvStoragePct').textContent = `${pct}%`;
      if (document.getElementById('srvStorageBar')) {
        const bar = document.getElementById('srvStorageBar');
        bar.style.width = `${pct}%`;
        bar.className = `h-full rounded-full transition-all duration-300 ${pct >= 80 ? 'bg-rose-600' : pct >= 50 ? 'bg-[#9A7336]' : 'bg-[#19548A]'}`;
      }
      if (document.getElementById('srvLastSync')) document.getElementById('srvLastSync').textContent = window._srvLastSyncTime;
      const ec = document.getElementById('srvErrCount');
      if (ec) ec.textContent = String(window._srvLog.filter(x => x.isErr).length);
      const box = document.getElementById('srvErrorLog');
      if (box) {
        if (!window._srvLog.length) {
          box.innerHTML = '<div class="text-center opacity-70 py-2">لا توجد أخطاء مسجّلة — السيرفر يعمل بشكل طبيعي.</div>';
        } else {
          box.innerHTML = window._srvLog.map(ev =>
            `<div class="rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 ${ev.isErr ? 'bg-rose-600/15 text-rose-600 dark:text-rose-400' : 'bg-slate-100 dark:bg-white/10'}"><span class="truncate">${escapeHtml(ev.msg)}</span><span class="text-[9px] opacity-70 shrink-0">${ev.t}</span></div>`
          ).join('');
        }
      }
    }
    async function checkServerHealth() {
      const badge = document.getElementById('srvStatusBadge');
      const pingEl = document.getElementById('srvPingMs');
      if (badge) { badge.textContent = 'جاري الفحص...'; badge.className = 'px-2.5 py-1 rounded-full bg-[#9A7336] text-white text-[10px] font-extrabold'; }
      const t0 = performance.now();
      try {
        const metaCheck = await sbRpc('get_public_meta', {});
        const ms = Math.round(performance.now() - t0);
        if (pingEl) pingEl.textContent = `${ms} ms`;
        if (metaCheck !== undefined) {
          window._srvLastSyncTime = new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' });
          if (badge) { badge.textContent = 'متصل وسليم'; badge.className = 'px-2.5 py-1 rounded-full bg-[#19548A] text-white text-[10px] font-extrabold'; }
          logServerEvent(`فحص السيرفر ناجح (${ms} ms)`, false);
        } else {
          if (badge) { badge.textContent = `استجابة ${res.status}`; badge.className = 'px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold'; }
          logServerEvent(`خطأ استجابة من السيرفر: HTTP ${res.status}`, true);
        }
      } catch (err) {
        const ms = Math.round(performance.now() - t0);
        if (pingEl) pingEl.textContent = 'أوفلاين';
        if (badge) { badge.textContent = 'وضع أوفلاين'; badge.className = 'px-2.5 py-1 rounded-full bg-[#9A7336] text-white text-[10px] font-extrabold'; }
        logServerEvent(`تعذر الاتصال بالسيرفر (${ms} ms)`, true);
      }
    }
    if (document.getElementById('srvCheckNowBtn')) document.getElementById('srvCheckNowBtn').addEventListener('click', checkServerHealth);
    if (document.getElementById('srvSyncNowBtn')) document.getElementById('srvSyncNowBtn').addEventListener('click', async () => {
      showToast('جاري المزامنة مع السيرفر...');
      if (window._kuDirectorPassHash || Object.keys(window._kuCirclePasswords || {}).length) {
        await pushToSupabase(true);
      }
      const r = await pullFromSupabase();
      if (r.ok) showToast(`تم جلب ${r.circlesCount} حلقات و ${r.studentsCount} طالب (${r.ms} ms)`);
      else if (r.offline) showToast('لا يوجد اتصال — البيانات محفوظة محلياً');
      else showToast(`تعذرت المزامنة (HTTP ${r.status || '?'})`);
    });
    if (document.getElementById('srvClearLogBtn')) document.getElementById('srvClearLogBtn').addEventListener('click', () => { window._srvLog = []; renderServerPanel(); showToast('تم مسح سجل السيرفر'); });

    document.getElementById('aRamadanToggleBtn').addEventListener('click', () => {
      state.ramadanMode = !state.ramadanMode;
      saveLocal();
      syncRamadanMode();
      showToast(state.ramadanMode ? 'تم تفعيل الوضع الرمضاني' : 'تم إيقاف الوضع الرمضاني');
    });
    if (document.getElementById('adminInfographicBtn')) document.getElementById('adminInfographicBtn').addEventListener('click', () => {
      const totalC = state.circles.length;
      const totalS = state.students.length;
      const maleC = state.circles.filter(c => c.gender === 'male').length;
      const femaleC = state.circles.filter(c => c.gender === 'female').length;
      const avgAtt = totalS ? Math.round(state.students.reduce((a, s) => a + Number(s.attendance || 0), 0) / totalS) : 0;
      const totalJuz = state.students.reduce((a, s) => a + Number(s.juz || 0), 0);
      const top3 = [...state.students].sort((a, b) => (b.attendance || 0) - (a.attendance || 0)).slice(0, 3);
      const bars = state.circles.map(c => {
        const list = state.students.filter(s => s.circleId === c.id);
        const avg = list.length ? Math.round(list.reduce((a, s) => a + Number(s.attendance || 0), 0) / list.length) : 0;
        const col = c.gender === 'female' ? '#8C3B52' : '#19548A';
        return `<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:3px"><span>${escapeHtml(c.name)} (${list.length} طالب)</span><span>${avg}%</span></div><div style="width:100%;height:10px;background:#e2e8f0;border-radius:99px;overflow:hidden"><div style="width:${Math.max(4,avg)}%;height:100%;background:${col}"></div></div></div>`;
      }).join('');
      document.getElementById('printArea').innerHTML = `
        <div class="ku-print-page" style="direction:rtl;font-family:sans-serif;padding:18px;border:3px solid #19548A;border-radius:18px">
          <div style="background:#19548A;color:#fff;padding:16px 20px;border-radius:12px;display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <div><div style="font-size:20px;font-weight:900">جمعية خير أمة لتحفيظ القرآن الكريم</div><div style="font-size:12px;opacity:.9">إنفوغرافيك تقرير الحلقات الشهري — رجب 1448</div></div>
            <div style="background:#9A7336;padding:6px 14px;border-radius:99px;font-size:12px;font-weight:800">تقرير رسمي</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;text-align:center;margin-bottom:18px">
            <div style="background:#f1f5f9;padding:12px;border-radius:12px"><div style="font-size:22px;font-weight:900;color:#19548A">${totalC}</div><div style="font-size:10px">الحلقات</div></div>
            <div style="background:#f1f5f9;padding:12px;border-radius:12px"><div style="font-size:22px;font-weight:900;color:#9A7336">${totalS}</div><div style="font-size:10px">الطلاب</div></div>
            <div style="background:#f1f5f9;padding:12px;border-radius:12px"><div style="font-size:22px;font-weight:900;color:#19548A">${maleC}</div><div style="font-size:10px">حلقات الذكور</div></div>
            <div style="background:#f1f5f9;padding:12px;border-radius:12px"><div style="font-size:22px;font-weight:900;color:#8C3B52">${femaleC}</div><div style="font-size:10px">حلقات الإناث</div></div>
            <div style="background:#f1f5f9;padding:12px;border-radius:12px"><div style="font-size:22px;font-weight:900;color:#19548A">${avgAtt}%</div><div style="font-size:10px">متوسط الحضور</div></div>
            <div style="background:#f1f5f9;padding:12px;border-radius:12px"><div style="font-size:22px;font-weight:900;color:#9A7336">${totalJuz}</div><div style="font-size:10px">الأجزاء المحفوظة</div></div>
          </div>
          <div style="display:grid;grid-template-columns:2fr 1fr;gap:16px">
            <div style="background:#f8fafc;padding:14px;border-radius:12px;border:1px solid #cbd5e1"><div style="font-size:13px;font-weight:900;color:#19548A;margin-bottom:10px">نسب الحضور حسب الحلقة</div>${bars}</div>
            <div style="background:#f8fafc;padding:14px;border-radius:12px;border:1px solid #cbd5e1"><div style="font-size:13px;font-weight:900;color:#9A7336;margin-bottom:10px">نجوم الشهر</div>${top3.map((s,i) => `<div style="display:flex;justify-content:space-between;padding:8px;background:#fff;border-radius:8px;margin-bottom:6px;font-size:12px;font-weight:800"><span>${i+1}. ${escapeHtml(s.name)}</span><span style="color:#19548A">${s.attendance}%</span></div>`).join('')}</div>
          </div>
        </div>`;
      window.print();
    });
    if (document.getElementById('adminShareInfoBtn')) if (document.getElementById('adminShareInfoBtn')) document.getElementById('adminShareInfoBtn').addEventListener('click', async () => {
      const text = buildInfographicSummaryText();
      if (navigator.share) {
        try { await navigator.share({ title: 'إنفوغرافيك جمعية خير أمة', text }); return; } catch (_) {}
      }
      if (navigator.clipboard) {
        try { await navigator.clipboard.writeText(text); showToast('تم نسخ تقرير الإنفوغرافيك للمشاركة'); return; } catch (_) {}
      }
      showToast('جاهز للمشاركة — استخدم تصدير PDF');
    });
    if (document.getElementById('aPrintFollowTableBtn')) if (document.getElementById('aPrintFollowTableBtn')) document.getElementById('aPrintFollowTableBtn').addEventListener('click', () => {
      const cid = document.getElementById('aReportCircleSelect').value;
      document.getElementById('printArea').innerHTML = buildFollowTablePrintHtml(cid);
      window.print();
    });

    function renderSurahDropdown(query) {
      const dd = document.getElementById('smSurahDropdown');
      if (!dd) return;
      const q = (query || '').trim();
      const matches = QURAN_SURAHS.filter(([num, name]) => !q || name.includes(q) || String(num) === q).slice(0, 20);
      dd.innerHTML = '';
      if (!matches.length) {
        dd.innerHTML = '<div class="text-[11px] opacity-70 text-center py-2">لا توجد سورة مطابقة</div>';
        return;
      }
      matches.forEach(([num, name, ayahs]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'w-full rounded-xl bg-slate-100 hover:bg-[#19548A]/10 text-[#0D2238] px-3 py-2 flex items-center justify-between text-xs font-extrabold transition';
        b.innerHTML = `<span>${num}. سورة ${name}</span><span class="text-[10px] font-extrabold text-[#19548A]">${ayahs} آية</span>`;
        b.addEventListener('click', () => {
          smSelectedSurah = { num, name: 'سورة ' + name, ayahs };
          document.getElementById('smSurahSearch').value = 'سورة ' + name;
          document.getElementById('smFromAyah').max = String(ayahs);
          document.getElementById('smToAyah').max = String(ayahs);
          if (smFullSurah) {
            document.getElementById('smFromAyah').value = '1';
            document.getElementById('smToAyah').value = String(ayahs);
          } else {
            document.getElementById('smFromAyah').value = '1';
            document.getElementById('smToAyah').value = String(Math.min(10, ayahs));
          }
          hideSurahDD();
          autoEstimatePages();
        });
        dd.appendChild(b);
      });
    }

    function renderSmQueue() {
      const box = document.getElementById('smQueueList');
      if (!box) return;
      if (!smQueue.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
      box.classList.remove('hidden');
      box.innerHTML = '';
      smQueue.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'rounded-full bg-[#1E5C96] px-3.5 py-1.5 flex items-center justify-between text-[11px] font-extrabold text-white';
        row.innerHTML = `<span class="truncate">${escapeHtml(item.surah)} (${escapeHtml(item.range)})</span><button type="button" class="text-rose-400 text-sm font-extrabold px-1">✕</button>`;
        row.querySelector('button').addEventListener('click', () => { smQueue.splice(idx, 1); renderSmQueue(); });
        box.appendChild(row);
      });
    }

    function openTeacherStudentModal(s, circle, editIdx = null, editObj = null) {
      currentStudentId = s.id;
      editingRecIdx = editIdx;
      smQueue = [];
      smFullSurah = false;
      smFullJuz = false;
      smSelectedSurah = null;
      document.getElementById('tsmName').textContent = editObj ? `تعديل تسميع · ${escapeHtml(s.name)}` : s.name;
      document.getElementById('tsmCircle').textContent = circle.name;
      document.getElementById('smSurahDropdown').classList.add('hidden');

      const addQBtn = document.getElementById('smAddSurahQueueBtn');
      if (addQBtn) addQBtn.classList.toggle('hidden', editObj !== null);

      const pEl = document.getElementById('smPagesCount');
      const jWrap = document.getElementById('smJuzNameWrap'); if (jWrap) jWrap.classList.add('hidden');
      const jInp = document.getElementById('smJuzNameInput'); if (jInp) jInp.value = '';
      const fjBtn = document.getElementById('smFullJuzBtn');
      if (editObj) {
        selectedRecType = editObj.type || 'حفظ';
        selectedRecGrade = editObj.grade || 'ممتاز';
        document.getElementById('smSurahSearch').value = editObj.surah || '';
        const rg = (editObj.range || '').trim();
        if (rg === 'جزء كامل') {
          smFullJuz = true;
          document.getElementById('smFromAyah').value = '';
          document.getElementById('smToAyah').value = '';
        } else if (rg === 'كاملة') {
          smFullSurah = true;
          document.getElementById('smFromAyah').value = '';
          document.getElementById('smToAyah').value = '';
        } else if (rg.includes('-')) {
          const parts = rg.split('-').map(x => x.trim());
          document.getElementById('smFromAyah').value = parts[0] || '';
          document.getElementById('smToAyah').value = parts[1] || '';
        } else {
          document.getElementById('smFromAyah').value = rg;
          document.getElementById('smToAyah').value = '';
        }
        if (pEl) pEl.value = editObj.pages || '';
        document.getElementById('smParentNote').value = editObj.note || '';
      } else {
        selectedRecType = 'حفظ';
        selectedRecGrade = 'ممتاز';
        document.getElementById('smSurahSearch').value = '';
        document.getElementById('smFromAyah').value = '';
        document.getElementById('smToAyah').value = '';
        if (pEl) pEl.value = '';
        document.getElementById('smParentNote').value = '';
      }

      document.querySelectorAll('.rec-type').forEach(b => {
        b.className = b.dataset.type === selectedRecType
          ? 'rec-type py-1.5 rounded-full bg-[#19548A] text-white text-[11px] font-extrabold transition'
          : 'rec-type py-1.5 rounded-full text-[#19548A] text-[11px] font-extrabold transition';
      });
      document.querySelectorAll('.sm-grade').forEach(b => {
        b.className = b.dataset.g === selectedRecGrade
          ? 'sm-grade py-1.5 rounded-full bg-[#19548A] text-white text-[10px] font-extrabold'
          : 'sm-grade py-1.5 rounded-full bg-[#19548A]/15 dark:bg-white/15 ku-t-name text-[10px] font-extrabold';
      });
      if (document.getElementById('smFullSurahBtn')) document.getElementById('smFullSurahBtn').className = `py-1.5 rounded-full text-[11px] font-extrabold transition ${smFullSurah ? 'bg-[#1E5C96] text-white' : 'bg-white/15 text-white'}`;
      if (fjBtn) fjBtn.className = `py-1.5 rounded-full text-[11px] font-extrabold transition ${smFullJuz ? 'bg-[#1E5C96] text-white' : 'bg-white/15 text-white'}`;

      isSavingRec = false;
      const ov = document.getElementById('smSaveOverlay');
      if (ov) ov.classList.add('hidden');
      renderSmQueue();
      document.getElementById('teacherStudentModal').classList.remove('hidden');
    }

    const showSurahDD = (q) => {
      renderSurahDropdown(q);
      document.getElementById('smSurahDropdown').classList.remove('hidden');
      const cb = document.getElementById('smSurahClearBtn');
      if (cb) cb.classList.remove('hidden');
    };
    const hideSurahDD = () => {
      document.getElementById('smSurahDropdown').classList.add('hidden');
      const cb = document.getElementById('smSurahClearBtn');
      if (cb) cb.classList.add('hidden');
    };
    document.getElementById('smSurahSearch').addEventListener('focus', () => showSurahDD(document.getElementById('smSurahSearch').value));
    document.getElementById('smSurahSearch').addEventListener('input', (e) => {
      showSurahDD(e.target.value);
      autoEstimatePages();
    });
    if (document.getElementById('smSurahClearBtn')) {
      document.getElementById('smSurahClearBtn').addEventListener('click', () => hideSurahDD());
    }
    if (document.getElementById('smFullSurahBtn')) document.getElementById('smFullSurahBtn').addEventListener('click', () => {
      smFullSurah = !smFullSurah;
      if (document.getElementById('smFullSurahBtn')) document.getElementById('smFullSurahBtn').className = `py-1.5 rounded-full text-[11px] font-extrabold transition ${smFullSurah ? 'bg-[#1E5C96] text-white' : 'bg-white/15 text-white'}`;
      if (smFullSurah && smSelectedSurah) {
        document.getElementById('smFromAyah').value = '1';
        document.getElementById('smToAyah').value = String(smSelectedSurah.ayahs);
      }
    });

    (document.getElementById('smJuzSlider')||{addEventListener:()=>{},style:{},value:0,innerHTML:'',textContent:''}).addEventListener('input', (e) => {
      document.getElementById('smJuzVal').textContent = `${e.target.value} / 30`;
    });
    (document.getElementById('smJuzMinus')||{addEventListener:()=>{},style:{},value:0,innerHTML:'',textContent:''}).addEventListener('click', () => {
      const sl = document.getElementById('smJuzSlider');
      sl.value = String(Math.max(0, Number(sl.value) - 1));
      document.getElementById('smJuzVal').textContent = `${sl.value} / 30`;
    });
    (document.getElementById('smJuzPlus')||{addEventListener:()=>{},style:{},value:0,innerHTML:'',textContent:''}).addEventListener('click', () => {
      const sl = document.getElementById('smJuzSlider');
      sl.value = String(Math.min(30, Number(sl.value) + 1));
      document.getElementById('smJuzVal').textContent = `${sl.value} / 30`;
    });

    document.querySelectorAll('.sm-grade').forEach(btn => btn.addEventListener('click', () => {
      selectedRecGrade = btn.dataset.g;
      document.querySelectorAll('.sm-grade').forEach(b => b.className = b === btn ? 'sm-grade py-1.5 rounded-full bg-[#19548A] text-white text-[10px] font-extrabold' : 'sm-grade py-1.5 rounded-full bg-[#19548A]/15 dark:bg-white/15 ku-t-name text-[10px] font-extrabold');
    }));

    let sdmType = 'حفظ';
    let sdmAllRecs = [];
    function renderStudentDayModal() {
      const box = document.getElementById('sdmRows');
      if (!box) return;
      box.innerHTML = '';
      const items = sdmAllRecs.filter(r => r.type === sdmType);
      if (!items.length) {
        box.innerHTML = '<div class="rounded-full bg-white/70 dark:bg-white/10 py-3 px-4 text-center text-xs ku-t-name font-bold">لا يوجد إنجاز مسجل لهذا التصنيف.</div>';
      } else {
        items.forEach(r => {
          const isJuz = r.isJuz || r.range === 'جزء كامل' || (r.surah || '').includes('سرد جزء');
          const row = document.createElement('div');
          row.className = 'flex items-center gap-1.5';
          const pillCls = isJuz ? 'bg-[#9A7336] text-white shadow-md' : 'bg-[#DCE4EA] text-[#102536]';
          const rightInfo = isJuz ? (r.surah || 'سرد جزء') : `${escapeHtml(r.surah)}${r.pages ? ` · ${r.pages}` : ` (${r.range})`}`;
          row.innerHTML = `
            <div class="flex-1 min-w-0 rounded-full ${pillCls} px-4 py-2 text-xs font-extrabold flex items-center justify-between gap-2 shadow-sm">
              <span class="truncate">${rightInfo}</span>
            </div>
            <div class="px-3.5 py-2 rounded-full bg-[#1E5C96] text-white text-[11px] font-extrabold shrink-0 shadow-sm">${r.grade || 'ممتاز'}</div>`;
          box.appendChild(row);
        });
      }
      const notes = [...new Set(items.map(r => r.note).filter(Boolean))];
      const nt = document.getElementById('sdmNoteText');
      if (nt) nt.textContent = notes.length ? notes.join(' · ') : 'لا توجد ملاحظات مسجلة لهذا التصنيف.';
    }
    function openStudentDayModal(s, recs, initialType) {
      sdmAllRecs = recs || [];
      sdmType = initialType || 'حفظ';
      document.querySelectorAll('.sdm-type').forEach(b => {
        b.className = b.dataset.type === sdmType
          ? 'sdm-type py-1.5 rounded-full bg-[#19548A] text-white text-[11px] font-extrabold transition'
          : 'sdm-type py-1.5 rounded-full text-[#19548A] text-[11px] font-extrabold transition';
      });
      renderStudentDayModal();
      document.getElementById('studentDayModal').classList.remove('hidden');
    }
    document.querySelectorAll('.sdm-type').forEach(b => b.addEventListener('click', () => {
      sdmType = b.dataset.type;
      document.querySelectorAll('.sdm-type').forEach(x => {
        x.className = x === b
          ? 'sdm-type py-1.5 rounded-full bg-[#19548A] text-white text-[11px] font-extrabold transition'
          : 'sdm-type py-1.5 rounded-full text-[#19548A] text-[11px] font-extrabold transition';
      });
      renderStudentDayModal();
    }));
    if (document.getElementById('closeTdpBtn')) document.getElementById('closeTdpBtn').addEventListener('click', () => document.getElementById('tDayPageModal').classList.add('hidden'));
    if (document.getElementById('tdpAddSurahBtn')) document.getElementById('tdpAddSurahBtn').addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      const c = state.circles.find(x => x.id === activeCircleId) || state.circles[0];
      document.getElementById('tDayPageModal').classList.add('hidden');
      if (s) openTeacherStudentModal(s, c, null, null);
    });
    ['studentDayModal', 'tDayPageModal', 'teacherStudentModal'].forEach(mid => {
      const mEl = document.getElementById(mid);
      if (mEl) mEl.addEventListener('click', (e) => {
        if (e.target === mEl && !isSavingRec) mEl.classList.add('hidden');
      });
    });
    if (document.getElementById('closeSdmBtn')) document.getElementById('closeSdmBtn').addEventListener('click', () => document.getElementById('studentDayModal').classList.add('hidden'));
    if (document.getElementById('sdmDoneBtn')) document.getElementById('sdmDoneBtn').addEventListener('click', () => document.getElementById('studentDayModal').classList.add('hidden'));

    if (document.getElementById('smFullJuzBtn')) {
      document.getElementById('smFullJuzBtn').addEventListener('click', () => {
        smFullJuz = !smFullJuz;
        document.getElementById('smFullJuzBtn').className = `py-2 rounded-full text-[11px] font-extrabold transition ${smFullJuz ? 'bg-[#9A7336] text-white shadow-md' : 'bg-white/10 text-white'}`;
        const wrap = document.getElementById('smJuzNameWrap');
        if (wrap) wrap.classList.toggle('hidden', !smFullJuz);
        if (smFullJuz) setTimeout(() => document.getElementById('smJuzNameInput').focus(), 60);
      });
    }

    // Approximate Madani Mushaf page counts per Surah (1..114) for automatic page estimation
    const SURAH_PAGES = [
      1,48,27,30,22,23,26,10,21,14,14,14,6,6,6,14,12,12,7,10,9,10,8,10,7,11,9,11,8,
      7,4,3,10,7,6,6,8,5,9,10,6,6,7,3,4,5,4,4,3,3,3,3,3,3,3,4,5,3,3,3,2,2,2,2,2,2,
      2.5,2.5,2,2,2,2,1.5,2,1.5,2,1.5,1.5,1.5,1,1,1,1.5,1,1,0.5,0.5,0.5,1,0.5,0.5,0.5,
      0.5,0.3,0.3,0.5,0.3,0.5,0.3,0.3,0.3,0.2,0.1,0.2,0.2,0.2,0.2,0.1,0.2,0.1,0.2,0.1,0.2,0.2
    ];
    function formatArabicPages(p) {
      if (!p || p < 0.75) return 'أقل من 1';
      const n = Math.round(p);
      if (n <= 0) return 'أقل من 1';
      if (n === 1) return 'صفحة';
      if (n === 2) return 'صفحتين';
      if (n >= 3 && n <= 10) return `${n} صفحات`;
      return `${n} صفحة`;
    }
    function autoEstimatePages() {
      const pEl = document.getElementById('smPagesCount');
      if (!pEl) return;
      const f = Number(document.getElementById('smFromAyah').value);
      const t = Number(document.getElementById('smToAyah').value);
      let sObj = smSelectedSurah;
      if (!sObj) {
        const txt = (document.getElementById('smSurahSearch').value || '').replace(/^سورة\s*/, '').trim();
        const found = QURAN_SURAHS.find(([, nm]) => nm === txt);
        if (found) sObj = { num: found[0], name: 'سورة ' + found[1], ayahs: found[2] };
      }
      if (!sObj || !f || !t || t < f) return;
      const totalPages = SURAH_PAGES[sObj.num - 1] || 1;
      const count = Math.min(sObj.ayahs, t) - Math.max(1, f) + 1;
      const est = (count / sObj.ayahs) * totalPages;
      pEl.value = formatArabicPages(est);
    }
    document.getElementById('smFromAyah').addEventListener('input', autoEstimatePages);
    document.getElementById('smToAyah').addEventListener('input', autoEstimatePages);

    function buildCurrentSurahEntry() {
      const juzNameInp = document.getElementById('smJuzNameInput');
      const juzName = juzNameInp ? juzNameInp.value.trim() : '';
      if (smFullJuz) {
        return {
          type: selectedRecType,
          surah: juzName ? (juzName.startsWith('جزء') || juzName.startsWith('سرد') ? juzName : 'سرد جزء ' + juzName) : 'سرد جزء كامل',
          range: 'جزء كامل',
          isJuz: true,
          pages: (document.getElementById('smPagesCount') || {}).value || '20',
          grade: selectedRecGrade,
          note: document.getElementById('smParentNote').value.trim()
        };
      }
      const surahName = document.getElementById('smSurahSearch').value.trim();
      if (!surahName) return null;
      const f = document.getElementById('smFromAyah').value.trim();
      const t = document.getElementById('smToAyah').value.trim();
      const pagesEl = document.getElementById('smPagesCount');
      const pages = pagesEl ? pagesEl.value.trim() : '';
      const range = smFullSurah ? 'كاملة' : (f && t ? `${f} - ${t}` : (f || t || 'كاملة'));
      const sLabel = surahName.startsWith('سورة') ? surahName : 'سورة ' + surahName;
      return {
        type: selectedRecType,
        surah: sLabel,
        range,
        isJuz: false,
        pages,
        grade: selectedRecGrade,
        note: document.getElementById('smParentNote').value.trim()
      };
    }

    document.getElementById('smAddSurahQueueBtn').addEventListener('click', () => {
      const entry = buildCurrentSurahEntry();
      if (!entry) { showToast('اختر السورة أولاً'); return; }
      smQueue.push(entry);
      document.getElementById('smSurahSearch').value = '';
      document.getElementById('smFromAyah').value = '';
      document.getElementById('smToAyah').value = '';
      smSelectedSurah = null;
      smFullSurah = false;
      if (document.getElementById('smFullSurahBtn')) document.getElementById('smFullSurahBtn').className = 'py-1.5 rounded-full bg-white/15 text-white text-[11px] font-extrabold transition';
      renderSmQueue();
      showToast('تمت إضافة السورة للقائمة');
    });

    document.getElementById('closeTsmBtn').addEventListener('click', () => {
            document.getElementById('teacherStudentModal').classList.add('hidden');
    });
    document.querySelectorAll('.rec-type').forEach(btn => btn.addEventListener('click', () => {
      selectedRecType = btn.dataset.type;
      document.querySelectorAll('.rec-type').forEach(b => b.className = b === btn ? 'rec-type py-1.5 rounded-full bg-[#19548A] text-white text-[11px] font-extrabold transition' : 'rec-type py-1.5 rounded-full text-[#19548A] text-[11px] font-extrabold transition');
    }));
    function renderTsmBadges(s) {
      const list = s.badges || [];
      document.querySelectorAll('.tsm-badge-btn').forEach(btn => {
        const has = list.includes(btn.dataset.b);
        btn.className = `tsm-badge-btn py-1.5 rounded-xl text-[11px] font-extrabold transition ${has ? 'ku-btn-gold-glass text-white shadow-sm' : 'ku-glass-chip opacity-70'}`;
      });
      const activeBox = document.getElementById('tActiveBadgesList');
      if (activeBox) {
        activeBox.innerHTML = '';
        list.forEach(b => {
          const tag = document.createElement('button');
          tag.type = 'button';
          tag.className = 'px-2.5 py-1 rounded-full ku-btn-gold-glass text-white text-[10px] font-extrabold flex items-center gap-1';
          tag.innerHTML = `<span>${escapeHtml(b)}</span><span>✕</span>`;
          tag.addEventListener('click', () => {
            s.badges = (s.badges || []).filter(x => x !== b);
            saveLocal(); renderTsmBadges(s); if (teacherSubView === 'student') renderTeacherStudentPage();
          });
          activeBox.appendChild(tag);
        });
      }
    }
    document.querySelectorAll('.tsm-badge-btn').forEach(btn => btn.addEventListener('click', () => {
      const s = state.students.find(x => x.id === currentStudentId);
      if (!s) return;
      s.badges = s.badges || [];
      const b = btn.dataset.b;
      if (s.badges.includes(b)) s.badges = s.badges.filter(x => x !== b);
      else s.badges.push(b);
      saveLocal();
      renderTsmBadges(s);
      showToast(s.badges.includes(b) ? `تم منح وسام: ${escapeHtml(b)}` : `تم سحب وسام: ${escapeHtml(b)}`);
    }));

    document.getElementById('smSaveRecBtn').addEventListener('click', () => {
      if (isSavingRec) return;
      const s = state.students.find(x => x.id === currentStudentId);
      if (!s) return;
      const pending = buildCurrentSurahEntry();
      const allToAdd = [...smQueue, ...(pending ? [pending] : [])];
      const targetRecs = (tspMonthKey === 'current' || !s.monthlyArchive || !s.monthlyArchive[tspMonthKey])
        ? (s.recitations = s.recitations || [])
        : (s.monthlyArchive[tspMonthKey].recitations = s.monthlyArchive[tspMonthKey].recitations || []);
      const wasEdit = editingRecIdx !== null && editingRecIdx >= 0 && editingRecIdx < targetRecs.length;
      if (wasEdit && !pending) { showToast('أدخل السورة أو اسم الجزء للتعديل'); return; }
      if (!wasEdit && !allToAdd.length) { showToast('أدخل السورة أو اسم الجزء أولاً'); return; }

      isSavingRec = true;
      const ov = document.getElementById('smSaveOverlay');
      const sp = document.getElementById('smSaveSpinner');
      const dn = document.getElementById('smSaveDoneIcon');
      const tx = document.getElementById('smSaveOverlayText');
      if (ov) {
        ov.classList.remove('hidden');
        if (sp) sp.classList.remove('hidden');
        if (dn) dn.classList.add('hidden');
        if (tx) tx.textContent = 'جاري الحفظ...';
      }

      if (wasEdit) {
        pending.date = (targetRecs[editingRecIdx] && targetRecs[editingRecIdx].date) || getTodayDateKey();
        pending.dayNum = (targetRecs[editingRecIdx] && targetRecs[editingRecIdx].dayNum) || selectedRecDay;
        targetRecs[editingRecIdx] = pending;
        editingRecIdx = null;
      } else {
        const dk = getTodayDateKey();
        allToAdd.forEach(item => {
          item.date = item.date || dk;
          item.dayNum = selectedRecDay;
          targetRecs.push(item);
          if (item.isJuz) s.juz = Math.min(30, Number(s.juz || 0) + 1);
        });
      }
      const pNote = document.getElementById('smParentNote').value.trim();
      if (pNote) s.parentNote = pNote;
      saveLocal();

      setTimeout(() => {
        if (sp) sp.classList.add('hidden');
        if (dn) dn.classList.remove('hidden');
        if (tx) tx.textContent = wasEdit ? 'تم التعديل' : 'تم الحفظ';
        setTimeout(() => {
          isSavingRec = false;
          if (ov) ov.classList.add('hidden');
          document.getElementById('teacherStudentModal').classList.add('hidden');
          if (teacherSubView === 'student') {
            renderTeacherStudentPage();
            const tdp = document.getElementById('tDayPageModal');
            if (tdp && !tdp.classList.contains('hidden')) openTeacherDayPage(selectedRecDay);
          } else renderTeacher();
        }, 260);
      }, 320);
    });

    function openArchiveEditModal(archId) {
      editingArchiveId = archId;
      const arch = state.archives.find(a => a.id === archId);
      if (!arch) return;
      document.getElementById('tArchTitleInput').value = arch.title;
      const list = document.getElementById('tArchStudentsEditList');
      list.innerHTML = '';
      const cStudents = state.students.filter(s => s.circleId === activeCircleId).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
      cStudents.forEach(s => {
        s.monthlyArchive = s.monthlyArchive || {};
        if (!s.monthlyArchive[arch.title]) {
          s.monthlyArchive[arch.title] = { attendance: s.attendance, attGrid: [...(s.attGrid || Array(arch.days || 12).fill('p'))], recitations: [] };
        }
        const mData = s.monthlyArchive[arch.title];
        const row = document.createElement('div');
        row.className = 'rounded-2xl ku-glass-chip p-3 space-y-2 text-xs font-bold';
        row.innerHTML = `
          <div class="flex items-center justify-between">
            <span>${escapeHtml(s.name)}</span>
            <span class="ku-status-pill">${mData.attendance}%</span>
          </div>
          <div class="flex flex-wrap gap-1">${(mData.attGrid || []).map((st, idx) => `<button type="button" data-i="${idx}" class="arch-day-cell w-6 h-6 rounded-lg text-[10px] font-extrabold ${st === 'p' ? 'bg-emerald-500 text-white' : st === 'e' ? 'bg-amber-400 text-[#142938]' : 'bg-rose-500 text-white'}">${idx + 1}</button>`).join('')}</div>`;
        row.querySelectorAll('.arch-day-cell').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.i);
            const cur = mData.attGrid[idx] || 'p';
            const next = cur === 'p' ? 'e' : cur === 'e' ? 'a' : 'p';
            mData.attGrid[idx] = next;
            const days = mData.attGrid.length || 12;
            const aCnt = mData.attGrid.filter(x => x === 'a').length;
            const eCnt = mData.attGrid.filter(x => x === 'e').length;
            mData.attendance = Math.max(0, Math.round(((days - aCnt - eCnt * 0.25) / days) * 100));
            openArchiveEditModal(archId);
          });
        });
        list.appendChild(row);
      });
      document.getElementById('tArchiveEditModal').classList.remove('hidden');
    }

    document.getElementById('closeTArchEditBtn').addEventListener('click', () => document.getElementById('tArchiveEditModal').classList.add('hidden'));
    document.getElementById('tArchAddDayBtn').addEventListener('click', () => {
      const arch = state.archives.find(a => a.id === editingArchiveId);
      if (!arch) return;
      arch.days = Math.min(30, (arch.days || 12) + 1);
      state.students.filter(s => s.circleId === activeCircleId).forEach(s => {
        const mData = s.monthlyArchive && s.monthlyArchive[arch.title];
        if (mData) {
          mData.attGrid = mData.attGrid || [];
          if (mData.attGrid.length < 30) mData.attGrid.push('p');
          const days = mData.attGrid.length;
          const aCnt = mData.attGrid.filter(x => x === 'a').length;
          const eCnt = mData.attGrid.filter(x => x === 'e').length;
          mData.attendance = Math.max(0, Math.round(((days - aCnt - eCnt * 0.25) / days) * 100));
        }
      });
      openArchiveEditModal(editingArchiveId);
      showToast('تمت إضافة يوم للشهر المؤرشف');
    });
    document.getElementById('tArchSaveBtn').addEventListener('click', () => {
      const arch = state.archives.find(a => a.id === editingArchiveId);
      if (!arch) return;
      const newTitle = document.getElementById('tArchTitleInput').value.trim() || arch.title;
      const oldTitle = arch.title;
      const cStudents = state.students.filter(s => s.circleId === activeCircleId);
      if (newTitle !== oldTitle) {
        cStudents.forEach(s => {
          if (s.monthlyArchive && s.monthlyArchive[oldTitle]) {
            s.monthlyArchive[newTitle] = s.monthlyArchive[oldTitle];
            delete s.monthlyArchive[oldTitle];
          }
        });
        arch.title = newTitle;
      }
      arch.avg = cStudents.length
        ? Math.round(cStudents.reduce((sum, s) => sum + ((s.monthlyArchive && s.monthlyArchive[arch.title] && s.monthlyArchive[arch.title].attendance) || 0), 0) / cStudents.length)
        : 0;
      saveLocal();
      document.getElementById('tArchiveEditModal').classList.add('hidden');
      renderTeacher();
      showToast('تم حفظ تعديلات الأرشيف');
    });

    document.getElementById('themeBtn').addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
    });
    document.getElementById('menuBtn').addEventListener('click', () => document.getElementById('menuOverlay').classList.remove('hidden'));
    document.getElementById('closeMenuBtn').addEventListener('click', () => document.getElementById('menuOverlay').classList.add('hidden'));
    document.getElementById('spOpenArchivesBtn').addEventListener('click', () => {
      document.getElementById('archivesModal').classList.remove('hidden');
      triggerReveals(document.getElementById('archivesModal'));
    });
    document.getElementById('closeArchivesBtn').addEventListener('click', () => document.getElementById('archivesModal').classList.add('hidden'));

    window._gateShowChars = false;
    function renderGateBoxes(val) {
      const boxWrap = document.getElementById('gateBoxesContainer');
      if (!boxWrap) return;
      const chars = Array.from(val || '');
      const count = Math.max(1, chars.length);
      const compact = count > 5;
      boxWrap.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const div = document.createElement('div');
        div.className = 'ku-pin-box' + (compact ? ' !w-9 !h-10 !rounded-xl !text-sm' : '');
        if (i < chars.length) {
          div.classList.add('is-filled');
          if (window._gateShowChars) {
            div.innerHTML = `<span class="font-extrabold ku-t-name">${chars[i]}</span>`;
          } else {
            div.innerHTML = '<span class="ku-pin-dot"></span>';
          }
        } else if (i === chars.length) {
          div.classList.add('is-active');
          div.innerHTML = '<span class="ku-pin-dot"></span>';
        } else {
          div.innerHTML = '<span class="ku-pin-dot"></span>';
        }
        boxWrap.appendChild(div);
      }
    }
    function resetGateStage() {
      const wrap = document.getElementById('gatePinWrap');
      const inp = document.getElementById('gateInput');
      const chk = document.getElementById('gateCheckOverlay');
      wrap.classList.remove('is-success', 'is-error');
      chk.classList.add('hidden');
      inp.value = '';
      renderGateBoxes('');
      setTimeout(() => inp.focus(), 80);
    }
    function openGateModal(target, title) {
      gateTarget = target;
      document.getElementById('menuOverlay').classList.add('hidden');
      document.getElementById('gateTitle').textContent = title;
      document.getElementById('gateModal').classList.remove('hidden');
      resetGateStage();
    }

    const KU_ADMIN_FAIL_KEY = 'ku_admin_fail_count';
    const KU_ADMIN_LOCK_KEY = 'ku_admin_lock_until';
    function getAdminLockRemainingMs() {
      const until = Number(localStorage.getItem(KU_ADMIN_LOCK_KEY) || 0);
      return Math.max(0, until - Date.now());
    }
    function formatLockRemaining(ms) {
      const totalSec = Math.ceil(ms / 1000);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return `${mins} د و ${secs} ث`;
    }
    function recordAdminLoginFailure() {
      const fails = Number(localStorage.getItem(KU_ADMIN_FAIL_KEY) || 0) + 1;
      if (fails >= 3) {
        localStorage.setItem(KU_ADMIN_LOCK_KEY, String(Date.now() + 5 * 60 * 1000));
        localStorage.setItem(KU_ADMIN_FAIL_KEY, '0');
        return true; // locked
      }
      localStorage.setItem(KU_ADMIN_FAIL_KEY, String(fails));
      return false;
    }
    function resetAdminLoginFailures() {
      localStorage.removeItem(KU_ADMIN_FAIL_KEY);
      localStorage.removeItem(KU_ADMIN_LOCK_KEY);
    }

    async function verifyGatePin() {
      const inp = document.getElementById('gateInput');
      const pw = (inp.value || '').trim();
      const wrap = document.getElementById('gatePinWrap');
      const chk = document.getElementById('gateCheckOverlay');
      const btn = document.getElementById('gateSubmitBtn');
      if (gateTarget === 'admin') {
        const rem = getAdminLockRemainingMs();
        if (rem > 0) {
          showToast(`دخول الإدارة مقفل مؤقتاً — حاول بعد ${formatLockRemaining(rem)}`);
          return;
        }
      }
      if (!pw) {
        if (wrap) { wrap.classList.add('is-error'); setTimeout(() => wrap.classList.remove('is-error'), 400); }
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = 'جاري التحقق...'; }
      let valid = false;
      try {
        if (gateTarget === 'admin') {
          const hash = await sha256Hex(pw);
          const ok = await sbRpc('verify_director_password', { p_pass_hash: hash });
          if (ok === true) {
            resetAdminLoginFailures();
            window._kuDirectorPassHash = hash;
            await pullFromSupabase();
            window._kuCirclesLoaded = true;
            valid = true;
          }
        } else if (gateTarget === 'teacher') {
          const res = await sbRpc('verify_teacher_login', { p_password: pw });
          let cid = null;
          if (typeof res === 'string' && res) cid = res;
          else if (Array.isArray(res) && res.length) {
            const first = res[0];
            cid = typeof first === 'object' ? (first.circle_id || null) : String(first);
          }
          if (cid) {
            window._kuCirclePasswords[String(cid)] = pw;
            activeCircleId = String(cid);
            await pullSingleCircleFromSupabase(String(cid));
            if (!pinnedCircleIds.includes(String(cid))) pinnedCircleIds.push(String(cid));
            savePinnedCircles();
            valid = true;
          }
        }
      } catch (err) {
        if (gateTarget === 'teacher') {
          const m = state.circles.find(c => c.pw && c.pw === pw);
          if (m) {
            activeCircleId = m.id;
            window._kuCirclePasswords[m.id] = pw;
            if (!pinnedCircleIds.includes(m.id)) pinnedCircleIds.push(m.id);
            savePinnedCircles();
            valid = true;
          }
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'دخول'; }
      }
      if (valid) {
        if (wrap) wrap.classList.add('is-success');
        if (chk) { chk.classList.remove('hidden', 'ku-check-pop'); void chk.offsetWidth; chk.classList.add('ku-check-pop'); }
        if (typeof logServerEvent === 'function') logServerEvent(gateTarget === 'admin' ? 'تم تسجيل دخول الإدارة عبر السيرفر' : 'تم تسجيل دخول المعلم عبر السيرفر', false);
        setTimeout(() => {
          document.getElementById('gateModal').classList.add('hidden');
          switchView(gateTarget);
        }, 620);
      } else {
        if (wrap) wrap.classList.add('is-error');
        if (gateTarget === 'admin') {
          const lockedNow = recordAdminLoginFailure();
          if (lockedNow) {
            showToast('تجاوزت 3 محاولات — تم قفل دخول الإدارة 5 دقائق');
          } else {
            const left = 3 - Number(localStorage.getItem(KU_ADMIN_FAIL_KEY) || 0);
            showToast(`كلمة المرور غير صحيحة — متبقي ${left} محاولات`);
          }
        } else {
          showToast('كلمة المرور غير صحيحة');
        }
        setTimeout(() => resetGateStage(), 520);
      }
    }
    document.getElementById('openTeacherGateBtn').addEventListener('click', async () => {
      if (Array.isArray(pinnedCircleIds) && pinnedCircleIds.length > 0) {
        document.getElementById('menuOverlay').classList.add('hidden');
        if (!activeCircleId || !pinnedCircleIds.includes(activeCircleId)) activeCircleId = pinnedCircleIds[0];
        switchView('teacher');
        const r = await pullSingleCircleFromSupabase(String(activeCircleId));
        if (r && r.ok && typeof renderTeacher === 'function') renderTeacher();
        return;
      }
      openGateModal('teacher', 'دخول المعلم (كلمة سر الحلقة)');
    });
    document.getElementById('openAdminGateBtn').addEventListener('click', () => openGateModal('admin', 'دخول الإدارة العامة'));
    document.getElementById('closeGateBtn').addEventListener('click', () => document.getElementById('gateModal').classList.add('hidden'));
    document.getElementById('gatePinWrap').addEventListener('click', () => document.getElementById('gateInput').focus());
    document.getElementById('gateInput').addEventListener('input', (e) => {
      renderGateBoxes(e.target.value);
    });
    document.getElementById('gateInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verifyGatePin();
    });
    const _gateEyeBtn = document.getElementById('gateEyeBtn');
    if (_gateEyeBtn) _gateEyeBtn.addEventListener('click', () => {
      window._gateShowChars = !window._gateShowChars;
      const inp = document.getElementById('gateInput');
      renderGateBoxes(inp ? inp.value : '');
      if (inp) inp.focus();
    });
    document.getElementById('gateSubmitBtn').addEventListener('click', verifyGatePin);
    function getActiveNotifKey() {
      const obj = state.announcementObj || {};
      const txt = (obj.body || state.announcement || '').trim();
      const t = (obj.type || 'إعلان حلقة').trim();
      const ttl = (obj.title || 'إعلان الجمعية').trim();
      return txt ? `${t}|${ttl}|${txt}` : '';
    }
    function syncNotifDot() {
      const dot = document.getElementById('notifDot');
      const btn = document.getElementById('notifBtn');
      const seen = localStorage.getItem('ku_seen_ann') || '';
      const key = getActiveNotifKey();
      const hasUnread = Boolean(key && seen !== key);
      if (dot) dot.classList.toggle('hidden', !hasUnread);
      if (btn) btn.classList.toggle('ku-bell-unread', hasUnread);
    }
    function openAnnPopup() {
      const obj = state.announcementObj || {};
      const txt = (obj.body || state.announcement || '').trim();
      if (!txt) { showToast('لا يوجد إشعارات حالياً'); return; }
      const modal = document.getElementById('annPopupModal');
      const card = document.getElementById('annPopupCard');
      card.classList.remove('ku-ann-tuck');
      document.getElementById('annPopupType').textContent = obj.type || 'إعلان حلقة';
      document.getElementById('annPopupTitle').textContent = obj.title || 'إعلان الجمعية';
      document.getElementById('annPopupText').textContent = txt;
      modal.classList.remove('hidden');
    }
    document.getElementById('annAckBtn').addEventListener('click', () => {
      const card = document.getElementById('annPopupCard');
      const modal = document.getElementById('annPopupModal');
      localStorage.setItem('ku_seen_ann', getActiveNotifKey());
      syncNotifDot();
      card.classList.add('ku-ann-tuck');
      setTimeout(() => {
        modal.classList.add('hidden');
        card.classList.remove('ku-ann-tuck');
      }, 390);
    });
    document.getElementById('notifBtn').addEventListener('click', openAnnPopup);

    renderHome();
    renderStudents();
    renderAdhkar();
    syncSupabase();
    syncNotifDot();
    if (getActiveNotifKey() && (localStorage.getItem('ku_seen_ann') || '') !== getActiveNotifKey()) {
      setTimeout(openAnnPopup, 420);
    }
