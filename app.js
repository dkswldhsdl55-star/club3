'use strict';

// ── Supabase Client ────────────────────────────────────
const SUPABASE_URL = 'https://lgnatvpxuguiaaisjtlb.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxnbmF0dnB4dWd1aWFhaXNqdGxiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3NzU1MDIsImV4cCI6MjA5NTM1MTUwMn0.40yc24iWZvGCZhIfJzfxEcwTD5yzuX2-7cOS7oxRGiA';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── State ──────────────────────────────────────────────
let clubs = [];
let currentCategory = 'all';
let isAdmin = false;

// ── Utilities ──────────────────────────────────────────
function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function catBadge(cat) {
  return `<span class="cat-badge" data-cat="${esc(cat)}">${esc(cat)}</span>`;
}

function recBadge(recruiting) {
  return recruiting
    ? '<span class="rec-badge open">모집중</span>'
    : '<span class="rec-badge closed">모집마감</span>';
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2800);
}

// ── Data Fetch ─────────────────────────────────────────
async function fetchClubs() {
  const { data, error } = await sb.from('clubs').select('*');
  if (error) {
    console.error('clubs 조회 오류:', error);
    showToast('동아리 목록을 불러오지 못했습니다.');
    return;
  }
  clubs = data ?? [];
}

// ── Filtering ──────────────────────────────────────────
function getFiltered() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  return clubs.filter(c => {
    const matchCat = currentCategory === 'all' || c.category === currentCategory;
    const matchQ = !q ||
      c.name.toLowerCase().includes(q) ||
      (c.description || '').toLowerCase().includes(q) ||
      (c.department || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });
}

function setCategory(cat, el) {
  currentCategory = cat;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  renderClubs();
}

function filterClubs() {
  renderClubs();
}

// ── Rendering ──────────────────────────────────────────
function renderClubs() {
  const list = getFiltered();
  const grid = document.getElementById('grid');
  const count = document.getElementById('resultCount');

  count.textContent = `총 ${list.length}개 동아리`;

  if (list.length === 0) {
    grid.innerHTML = '<div class="empty">검색 결과가 없습니다.</div>';
    return;
  }

  // UUID는 문자열이므로 onclick에 단따옴표로 감싼다
  grid.innerHTML = list.map(c => `
    <div class="card" onclick="showDetail('${esc(c.id)}')">
      <div class="card-top">
        ${catBadge(c.category)}
        ${recBadge(c.recruiting)}
      </div>
      <div class="card-name">${esc(c.name)}</div>
      <div class="card-dept">${esc(c.department || '')}</div>
      <div class="card-desc">${esc(c.description || '')}</div>
      <div class="card-footer">
        <span>회원 ${esc(String(c.members || '-'))}명</span>
        <span>창설 ${esc(String(c.founded || '-'))}년</span>
      </div>
    </div>
  `).join('');
}

function renderAdminList() {
  const list = document.getElementById('adminList');
  if (clubs.length === 0) {
    list.innerHTML = '<p style="color:var(--text-muted);font-size:14px;">등록된 동아리가 없습니다.</p>';
    return;
  }
  list.innerHTML = clubs.map(c => `
    <div class="admin-row">
      <div class="admin-row-info">
        <div class="admin-row-name">${esc(c.name)}</div>
        <div class="admin-row-meta">${esc(c.category)} · ${esc(c.department || '')} · ${c.recruiting ? '모집중' : '모집마감'}</div>
      </div>
      <div class="admin-row-acts">
        <button class="btn-edit" onclick="openFormEdit('${esc(c.id)}')">수정</button>
        <button class="btn-del"  onclick="deleteClub('${esc(c.id)}')">삭제</button>
      </div>
    </div>
  `).join('');
}

// ── Detail ─────────────────────────────────────────────
function showDetail(id) {
  const c = clubs.find(x => x.id === id);
  if (!c) return;

  document.getElementById('detailBody').innerHTML = `
    <div class="detail-badges">
      ${catBadge(c.category)}
      ${recBadge(c.recruiting)}
    </div>
    <div class="detail-name">${esc(c.name)}</div>
    <div class="detail-dept">소속: ${esc(c.department || '')}</div>
    <div class="detail-desc">${esc(c.description || '')}</div>
    <div class="detail-grid">
      <div class="detail-item">
        <div class="di-label">회원 수</div>
        <div class="di-val">${esc(String(c.members || '-'))}명</div>
      </div>
      <div class="detail-item">
        <div class="di-label">창설 연도</div>
        <div class="di-val">${esc(String(c.founded || '-'))}년</div>
      </div>
      <div class="detail-item" style="grid-column:1/-1">
        <div class="di-label">연락처</div>
        <div class="di-val">${esc(c.contact || '-')}</div>
      </div>
    </div>
  `;
  openModal('overlayDetail');
}

// ── Admin Auth ─────────────────────────────────────────
async function openAdminLogin() {
  if (isAdmin) {
    renderAdminList();
    openModal('overlayAdmin');
    return;
  }

  const { data: { user }, error: authErr } = await sb.auth.getUser();
  if (authErr || !user) {
    showToast('로그인이 필요합니다.');
    return;
  }

  // users 테이블의 is_president 컬럼으로 회장 권한 확인
  const { data: userData, error: userErr } = await sb
    .from('users')
    .select('is_president')
    .eq('id', user.id)
    .maybeSingle();

  if (userErr) {
    console.error('권한 조회 오류:', userErr);
    showToast('권한 확인 중 오류가 발생했습니다.');
    return;
  }

  if (!userData?.is_president) {
    showToast('관리자(회장) 권한이 없습니다.');
    return;
  }

  isAdmin = true;
  renderAdminList();
  openModal('overlayAdmin');
}

function doLogout() {
  isAdmin = false;
  closeModal('overlayAdmin');
  showToast('로그아웃 되었습니다.');
}

// ── Club Form ──────────────────────────────────────────
function openFormAdd() {
  document.getElementById('formTitle').textContent = '동아리 추가';
  document.getElementById('fId').value = '';
  document.getElementById('fName').value = '';
  document.getElementById('fCat').value = '';
  document.getElementById('fDept').value = '전체';
  document.getElementById('fMembers').value = '';
  document.getElementById('fDesc').value = '';
  document.getElementById('fContact').value = '';
  document.getElementById('fFounded').value = '';
  document.getElementById('fRecruiting').checked = false;
  openModal('overlayForm');
  setTimeout(() => document.getElementById('fName').focus(), 100);
}

function openFormEdit(id) {
  const c = clubs.find(x => x.id === id);
  if (!c) return;
  document.getElementById('formTitle').textContent = '동아리 수정';
  document.getElementById('fId').value = c.id;
  document.getElementById('fName').value = c.name;
  document.getElementById('fCat').value = c.category;
  document.getElementById('fDept').value = c.department || '';
  document.getElementById('fMembers').value = c.members || '';
  document.getElementById('fDesc').value = c.description || '';
  document.getElementById('fContact').value = c.contact || '';
  document.getElementById('fFounded').value = c.founded || '';
  document.getElementById('fRecruiting').checked = !!c.recruiting;
  openModal('overlayForm');
}

async function saveClub(e) {
  e.preventDefault();
  const id = document.getElementById('fId').value; // UUID 문자열 (수정) 또는 '' (추가)
  const payload = {
    name: document.getElementById('fName').value.trim(),
    category: document.getElementById('fCat').value,
    department: document.getElementById('fDept').value,
    members: parseInt(document.getElementById('fMembers').value) || 0,
    description: document.getElementById('fDesc').value.trim(),
    contact: document.getElementById('fContact').value.trim(),
    founded: document.getElementById('fFounded').value.trim(),
    recruiting: document.getElementById('fRecruiting').checked,
  };

  let error;
  if (id) {
    ({ error } = await sb.from('clubs').update(payload).eq('id', id));
    if (!error) showToast('동아리 정보가 수정되었습니다.');
  } else {
    ({ error } = await sb.from('clubs').insert(payload));
    if (!error) showToast('새 동아리가 추가되었습니다.');
  }

  if (error) {
    console.error('saveClub 오류:', error);
    showToast('저장 중 오류가 발생했습니다.');
    return;
  }

  await fetchClubs();
  renderClubs();
  renderAdminList();
  closeModal('overlayForm');
}

async function deleteClub(id) {
  const c = clubs.find(x => x.id === id);
  if (!c) return;
  if (!confirm(`"${c.name}" 동아리를 삭제하시겠습니까?`)) return;

  const { error } = await sb.from('clubs').delete().eq('id', id);
  if (error) {
    console.error('deleteClub 오류:', error);
    showToast('삭제 중 오류가 발생했습니다.');
    return;
  }

  await fetchClubs();
  renderClubs();
  renderAdminList();
  showToast('동아리가 삭제되었습니다.');
}

// ── Modal helpers ──────────────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function handleOverlay(e, id) {
  if (e.target === document.getElementById(id)) closeModal(id);
}

// ── Init ───────────────────────────────────────────────
window.addEventListener('load', async () => {
  await fetchClubs();
  renderClubs();
});
