'use strict';

// ── State ──────────────────────────────────────────────
let clubs = [];
let currentCategory = 'all';
let isAdmin = false;
let nextId = 100;

const ADMIN_ID = '0000';
const ADMIN_PW = '0000';
const STORAGE_KEY = 'cbnu_clubs';

// ── Default Data ───────────────────────────────────────
const defaultClubs = [
  {
    id: 1, name: 'CBNU 프로그래밍 클럽', category: '학술', department: '공과대학',
    description: '알고리즘, 웹/앱 개발, 오픈소스를 함께 공부하는 동아리입니다. 매주 알고리즘 스터디와 코딩 테스트 대비 세션을 운영하며, 학기마다 해커톤과 사이드 프로젝트를 진행합니다. 전공 무관, 코딩에 관심 있다면 누구든 환영합니다.',
    contact: 'cbnu.prog@gmail.com', recruiting: true, members: 45, founded: '2018'
  },
  {
    id: 2, name: 'AI·빅데이터 연구회', category: '학술', department: '공과대학',
    description: '머신러닝, 딥러닝, 데이터 분석을 연구하는 동아리입니다. 논문 리뷰 세미나, Kaggle 대회 참가, 자체 프로젝트 등 다양한 활동을 합니다. Python과 기초 수학 지식이 있으면 누구든 지원 가능합니다.',
    contact: 'cbnu.ai@gmail.com', recruiting: true, members: 32, founded: '2020'
  },
  {
    id: 3, name: '경영전략 연구회', category: '학술', department: '경영대학',
    description: '실제 기업의 경영 전략, 마케팅, 재무 사례를 분석하고 토론하는 동아리입니다. 취업 준비와 창업에 관심 있는 학생들이 함께 성장하는 공동체입니다. 매주 케이스 스터디를 진행합니다.',
    contact: 'cbnu.biz@naver.com', recruiting: false, members: 28, founded: '2016'
  },
  {
    id: 4, name: '법학 토론 동아리', category: '학술', department: '법과대학',
    description: '법학 현안을 주제로 토론하고 모의 재판을 진행하는 동아리입니다. 법학전문대학원 진학을 목표로 하는 학생들이 모여 함께 준비합니다. 법학 관련 뉴스와 판례를 매주 분석합니다.',
    contact: 'cbnu.law@gmail.com', recruiting: true, members: 20, founded: '2015'
  },
  {
    id: 5, name: 'CBNU Debate', category: '학술', department: '인문대학',
    description: '다양한 사회 이슈를 영어로 토론하는 동아리입니다. 영어 실력 향상은 물론 논리적 사고와 발표 능력을 키울 수 있습니다. 매주 토요일 오전에 정기 모임을 진행합니다.',
    contact: 'cbnu.debate@gmail.com', recruiting: true, members: 24, founded: '2012'
  },
  {
    id: 6, name: '투자·금융 연구회', category: '학술', department: '경영대학',
    description: '주식, 채권, 파생상품 등 다양한 금융 상품을 공부하고 모의투자 대회에 참가합니다. 금융권 취업을 목표로 하는 학생들이 함께 정보를 공유하고 성장합니다.',
    contact: 'cbnu.invest@naver.com', recruiting: true, members: 35, founded: '2019'
  },
  {
    id: 7, name: '바이오 연구 동아리', category: '학술', department: '자연과학대학',
    description: '생명과학·생화학 분야의 최신 연구 동향을 탐구하고 실험을 진행합니다. 대학원 진학이나 바이오 기업 취업을 목표로 하는 학생들에게 적합한 동아리입니다.',
    contact: 'cbnu.bio@gmail.com', recruiting: false, members: 18, founded: '2017'
  },
  {
    id: 8, name: '충북대 농구부', category: '스포츠', department: '전체',
    description: '충북대 대표 농구 동아리입니다. 매주 화·목요일에 정기 훈련을 하고, 교내 및 지역 대학 간 농구 대회에 참가합니다. 초보자도 환영하며 함께 즐겁게 배울 수 있습니다.',
    contact: 'cbnu.basketball@gmail.com', recruiting: true, members: 30, founded: '2005'
  },
  {
    id: 9, name: '충북대 축구부', category: '스포츠', department: '전체',
    description: '축구를 사랑하는 학생들의 동아리입니다. 매주 주말 정기 훈련과 친선 경기를 진행하며, 전국 대학 축구 대회에도 참가합니다.',
    contact: 'cbnu.soccer@gmail.com', recruiting: true, members: 40, founded: '2003'
  },
  {
    id: 10, name: '배드민턴 동아리', category: '스포츠', department: '전체',
    description: '배드민턴을 즐기는 학생들의 모임입니다. 실력에 관계없이 누구나 참여 가능하며 매주 월·수·금 저녁 실내 체육관에서 활동합니다. 초보자를 위한 기초 레슨도 제공합니다.',
    contact: 'cbnu.badminton@naver.com', recruiting: true, members: 50, founded: '2010'
  },
  {
    id: 11, name: '태권도부', category: '스포츠', department: '전체',
    description: '한국의 전통 무술 태권도를 수련하는 동아리입니다. 체력 향상과 정신 수양을 함께 목표로 합니다. 유단자부터 입문자까지 모두 환영합니다.',
    contact: 'cbnu.taekwondo@gmail.com', recruiting: true, members: 22, founded: '2008'
  },
  {
    id: 12, name: '산악 동아리', category: '스포츠', department: '전체',
    description: '등산과 트레킹을 즐기는 학생들의 모임입니다. 매달 충청북도 명산을 등반하고, 여름에는 전국 고산 등반도 진행합니다. 자연 속에서 건강한 대학 생활을 즐겨보세요.',
    contact: 'cbnu.mountain@naver.com', recruiting: true, members: 36, founded: '2001'
  },
  {
    id: 13, name: '수영 동아리', category: '스포츠', department: '전체',
    description: '수영을 배우거나 실력을 향상하고 싶은 학생 모두 환영합니다. 교내 수영장에서 매주 3회 정기 훈련을 진행하며 전문 코치가 지도합니다.',
    contact: 'cbnu.swim@gmail.com', recruiting: false, members: 28, founded: '2014'
  },
  {
    id: 14, name: '사진 동아리', category: '문화/예술', department: '전체',
    description: '사진을 통해 세상을 기록하고 표현하는 동아리입니다. 정기 출사, 전시회 개최, 라이트룸·포토샵 강의 등을 운영합니다. DSLR부터 스마트폰 촬영까지 모두 환영합니다.',
    contact: 'cbnu.photo@gmail.com', recruiting: true, members: 38, founded: '2009'
  },
  {
    id: 15, name: '연극 동아리', category: '문화/예술', department: '전체',
    description: '연극을 사랑하는 학생들이 모여 연기, 연출, 극작 등 다양한 공연 예술을 경험합니다. 매 학기 정기 공연을 개최하며 학내 문화 행사에 참여합니다.',
    contact: 'cbnu.theater@gmail.com', recruiting: true, members: 26, founded: '1995'
  },
  {
    id: 16, name: '영화 제작 동아리', category: '문화/예술', department: '전체',
    description: '단편 영화 제작, 영상 편집, 시나리오 쓰기를 함께 배웁니다. 전국 대학생 영화제 참가와 자체 영상 콘텐츠 제작 등 다양한 활동을 합니다.',
    contact: 'cbnu.film@naver.com', recruiting: true, members: 22, founded: '2013'
  },
  {
    id: 17, name: '웹툰·일러스트 동아리', category: '문화/예술', department: '전체',
    description: '웹툰, 일러스트, 캐릭터 디자인에 관심 있는 학생들의 모임입니다. 디지털 드로잉 툴 활용부터 스토리텔링까지 함께 배웁니다. 초보자도 즐겁게 시작할 수 있습니다.',
    contact: 'cbnu.webtoon@gmail.com', recruiting: true, members: 30, founded: '2018'
  },
  {
    id: 18, name: '밴드부', category: '음악', department: '전체',
    description: '록, 팝, 인디 등 다양한 장르를 연주하는 밴드 동아리입니다. 기타, 베이스, 드럼, 키보드, 보컬 파트별로 활동하며 매 학기 버스킹과 정기 공연을 개최합니다.',
    contact: 'cbnu.band@gmail.com', recruiting: true, members: 35, founded: '1998'
  },
  {
    id: 19, name: '합창단', category: '음악', department: '전체',
    description: '클래식부터 팝까지 다양한 합창 음악을 연습하는 동아리입니다. 충청북도 합창 경연 대회 참가 및 교내외 문화 행사에서 공연합니다. 악보를 읽을 수 있으면 지원 가능합니다.',
    contact: 'cbnu.choir@naver.com', recruiting: false, members: 42, founded: '1990'
  },
  {
    id: 20, name: '어쿠스틱 기타 동아리', category: '음악', department: '전체',
    description: '어쿠스틱 기타를 함께 배우고 연주하는 동아리입니다. 입문자를 위한 기초 강의부터 앙상블 연주까지 단계별로 진행합니다. 캠퍼스 야외 소공연도 즐깁니다.',
    contact: 'cbnu.guitar@gmail.com', recruiting: true, members: 25, founded: '2011'
  },
  {
    id: 21, name: '힙합·댄스 동아리', category: '음악', department: '전체',
    description: '힙합, 팝핀, 비보잉, 걸스힙합 등 다양한 댄스 장르를 배우고 공연하는 동아리입니다. 교내 축제 공연과 전국 대학 댄스 경연에 참가합니다.',
    contact: 'cbnu.hiphop@naver.com', recruiting: true, members: 40, founded: '2016'
  },
  {
    id: 22, name: '환경 봉사단', category: '봉사', department: '전체',
    description: '환경 보호와 탄소중립을 실천하는 봉사 동아리입니다. 캠퍼스 내외 환경 정화 활동, 업사이클링 프로젝트, 환경 인식 캠페인 등을 진행합니다.',
    contact: 'cbnu.eco@gmail.com', recruiting: true, members: 34, founded: '2015'
  },
  {
    id: 23, name: '다문화 봉사 동아리', category: '봉사', department: '전체',
    description: '충북 지역 다문화 가정 아이들을 대상으로 학습 지도 및 문화 체험 활동을 지원합니다. 언어 교육, 예체능 지도 등 다양한 재능 봉사를 합니다.',
    contact: 'cbnu.multicultural@naver.com', recruiting: true, members: 28, founded: '2017'
  },
  {
    id: 24, name: '의료 봉사단', category: '봉사', department: '의과대학',
    description: '의과대학·약학대학·간호학과 학생들이 함께하는 농어촌 의료 봉사 동아리입니다. 방학 중 의료 취약 지역을 방문하여 기초 진료 및 건강 검진을 지원합니다.',
    contact: 'cbnu.medical@gmail.com', recruiting: false, members: 20, founded: '2010'
  },
  {
    id: 25, name: '보드게임 동아리', category: '친목', department: '전체',
    description: '다양한 보드게임을 즐기며 친구를 사귀는 동아리입니다. 매주 금요일 저녁 정기 모임을 하며, 학기마다 보드게임 대회를 개최합니다. 처음 오시는 분도 편하게 참여할 수 있습니다.',
    contact: 'cbnu.board@naver.com', recruiting: true, members: 52, founded: '2019'
  },
  {
    id: 26, name: '요리 동아리', category: '친목', department: '생활과학대학',
    description: '한식, 양식, 베이킹 등 다양한 요리를 함께 배우고 나누는 동아리입니다. 명절 전통 음식 만들기, 여름 바베큐 파티 등 즐거운 행사를 진행합니다.',
    contact: 'cbnu.cook@gmail.com', recruiting: true, members: 32, founded: '2016'
  },
  {
    id: 27, name: '독서 토론 동아리', category: '친목', department: '인문대학',
    description: '매달 한 권의 책을 함께 읽고 토론하는 동아리입니다. 인문학, 사회과학, 소설 등 다양한 장르를 통해 생각을 넓히고 독서 습관을 기릅니다.',
    contact: 'cbnu.reading@naver.com', recruiting: true, members: 20, founded: '2014'
  },
  {
    id: 28, name: '기독교 학생회 (IVF)', category: '종교', department: '전체',
    description: 'Inter-Varsity Fellowship 충북대 지부입니다. 성경 공부, 예배, 선교 활동 등 신앙 중심의 캠퍼스 사역을 진행합니다. 기독교 신앙을 가진 학생이라면 누구든 환영합니다.',
    contact: 'cbnu.ivf@naver.com', recruiting: true, members: 45, founded: '1985'
  },
  {
    id: 29, name: '가톨릭 학생회', category: '종교', department: '전체',
    description: '가톨릭 신앙을 가진 학생들이 함께 미사, 피정, 봉사 활동을 하는 동아리입니다. 신앙을 통해 서로 격려하고 성장하는 공동체를 지향합니다.',
    contact: 'cbnu.catholic@naver.com', recruiting: true, members: 30, founded: '1980'
  }
];

// ── Storage ────────────────────────────────────────────
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      clubs = parsed.clubs || [];
      nextId = parsed.nextId || 100;
    } else {
      clubs = defaultClubs.map(c => Object.assign({}, c));
      nextId = 100;
      saveData();
    }
  } catch (e) {
    clubs = defaultClubs.map(c => Object.assign({}, c));
    nextId = 100;
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ clubs, nextId }));
}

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

// ── Filtering ──────────────────────────────────────────
function getFiltered() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  return clubs.filter(c => {
    const matchCat = currentCategory === 'all' || c.category === currentCategory;
    const matchQ = !q ||
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q);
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

  grid.innerHTML = list.map(c => `
    <div class="card" onclick="showDetail(${c.id})">
      <div class="card-top">
        ${catBadge(c.category)}
        ${recBadge(c.recruiting)}
      </div>
      <div class="card-name">${esc(c.name)}</div>
      <div class="card-dept">${esc(c.department)}</div>
      <div class="card-desc">${esc(c.description)}</div>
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
        <div class="admin-row-meta">${esc(c.category)} · ${esc(c.department)} · ${c.recruiting ? '모집중' : '모집마감'}</div>
      </div>
      <div class="admin-row-acts">
        <button class="btn-edit" onclick="openFormEdit(${c.id})">수정</button>
        <button class="btn-del"  onclick="deleteClub(${c.id})">삭제</button>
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
    <div class="detail-dept">소속: ${esc(c.department)}</div>
    <div class="detail-desc">${esc(c.description)}</div>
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
function openAdminLogin() {
  if (isAdmin) {
    renderAdminList();
    openModal('overlayAdmin');
    return;
  }
  document.getElementById('loginId').value = '';
  document.getElementById('loginPw').value = '';
  document.getElementById('loginErr').textContent = '';
  openModal('overlayLogin');
  setTimeout(() => document.getElementById('loginId').focus(), 100);
}

function doLogin() {
  const id = document.getElementById('loginId').value.trim();
  const pw = document.getElementById('loginPw').value;
  if (id === ADMIN_ID && pw === ADMIN_PW) {
    isAdmin = true;
    closeModal('overlayLogin');
    renderAdminList();
    openModal('overlayAdmin');
  } else {
    document.getElementById('loginErr').textContent = '아이디 또는 비밀번호가 올바르지 않습니다.';
  }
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
  document.getElementById('fDept').value = c.department;
  document.getElementById('fMembers').value = c.members || '';
  document.getElementById('fDesc').value = c.description;
  document.getElementById('fContact').value = c.contact || '';
  document.getElementById('fFounded').value = c.founded || '';
  document.getElementById('fRecruiting').checked = !!c.recruiting;
  openModal('overlayForm');
}

function saveClub(e) {
  e.preventDefault();
  const id = document.getElementById('fId').value;
  const data = {
    name:        document.getElementById('fName').value.trim(),
    category:    document.getElementById('fCat').value,
    department:  document.getElementById('fDept').value,
    members:     parseInt(document.getElementById('fMembers').value) || 0,
    description: document.getElementById('fDesc').value.trim(),
    contact:     document.getElementById('fContact').value.trim(),
    founded:     document.getElementById('fFounded').value.trim(),
    recruiting:  document.getElementById('fRecruiting').checked
  };

  if (id) {
    const idx = clubs.findIndex(c => c.id === parseInt(id));
    if (idx !== -1) clubs[idx] = Object.assign(clubs[idx], data);
    showToast('동아리 정보가 수정되었습니다.');
  } else {
    data.id = nextId++;
    clubs.push(data);
    showToast('새 동아리가 추가되었습니다.');
  }

  saveData();
  renderClubs();
  renderAdminList();
  closeModal('overlayForm');
}

function deleteClub(id) {
  const c = clubs.find(x => x.id === id);
  if (!c) return;
  if (!confirm(`"${c.name}" 동아리를 삭제하시겠습니까?`)) return;
  clubs = clubs.filter(x => x.id !== id);
  saveData();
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
window.addEventListener('load', () => {
  loadData();
  renderClubs();
});
