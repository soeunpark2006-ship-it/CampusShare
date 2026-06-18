// --- CampusShare Application Logic & SPA Routing ---

// 글로벌 앱 상태
const state = {
  activeTab: 'books', // 'books' or 'notes' or 'mypage'
  searchQuery: '',
  filters: {
    department: 'all',
    sort: 'latest', // latest, price-asc, price-desc (for books) OR popular, rating (for notes)
    status: 'all', // all, selling, sold (for books)
  },
  verifyCodeSent: false,
  verifyCode: '123456',
  emailVerified: false,
  chatRoomId: null,
  botReplyStep: 0 // 채팅 모의 리액션 단계
};

// --- DOM 요소 캐싱 ---
const elements = {
  app: document.getElementById('app'),
  btnLogo: document.getElementById('btnLogo'),
  searchInput: document.getElementById('searchInput'),
  navBooks: document.getElementById('navBooks'),
  navNotes: document.getElementById('navNotes'),
  navMypage: document.getElementById('navMypage'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  btnAuthOpen: document.getElementById('btnAuthOpen'),
  userProfileDropdown: document.getElementById('userProfileDropdown'),
  headerAvatar: document.getElementById('headerAvatar'),
  headerUserName: document.getElementById('headerUserName'),
  
  // 모달
  authModal: document.getElementById('authModal'),
  bookUploadModal: document.getElementById('bookUploadModal'),
  noteUploadModal: document.getElementById('noteUploadModal'),
  chatModal: document.getElementById('chatModal'),
  reviewModal: document.getElementById('reviewModal'),
  
  // 폼 및 입력값
  loginForm: document.getElementById('loginForm'),
  signupForm: document.getElementById('signupForm'),
  bookUploadForm: document.getElementById('bookUploadForm'),
  noteUploadForm: document.getElementById('noteUploadForm'),
  
  // 인증
  btnSendVerifyCode: document.getElementById('btnSendVerifyCode'),
  verifyCodeGroup: document.getElementById('verifyCodeGroup'),
  signupVerifyCode: document.getElementById('signupVerifyCode'),
  btnConfirmVerifyCode: document.getElementById('btnConfirmVerifyCode'),
};

// --- 초기화 및 공통 이벤트 바인딩 ---
document.addEventListener('DOMContentLoaded', () => {
  // 세션 로드
  updateHeaderAuthUI();
  
  // 테마 초기화
  initTheme();
  
  // 라우터 초기화
  router();
  
  // 이벤트 리스너 등록
  bindGlobalEvents();
});

// 테마 초기화
function initTheme() {
  const savedTheme = localStorage.getItem('campushare_theme') || 'light';
  document.body.className = `theme-${savedTheme}`;
  updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
  const icon = elements.themeToggleBtn.querySelector('i');
  if (theme === 'dark') {
    icon.className = 'fa-solid fa-sun';
  } else {
    icon.className = 'fa-solid fa-moon';
  }
}

// --- 네비게이션 및 라우팅 ---
function router() {
  const hash = location.hash || '#books';
  const appContainer = elements.app;
  state.searchQuery = ''; // 네비게이션 변경 시 검색 초기화
  elements.searchInput.value = '';

  // 네비게이션 탭 액티브 표시 초기화
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));

  if (hash.startsWith('#books')) {
    state.activeTab = 'books';
    elements.navBooks.classList.add('active');
    renderBookMarketPage();
  } else if (hash.startsWith('#notes')) {
    state.activeTab = 'notes';
    elements.navNotes.classList.add('active');
    renderNoteSharePage();
  } else if (hash.startsWith('#mypage')) {
    state.activeTab = 'mypage';
    elements.navMypage.classList.add('active');
    const user = db.getCurrentUser();
    if (!user) {
      alert('마이페이지는 로그인이 필요합니다. 로그인 화면을 엽니다.');
      openModal(elements.authModal);
      location.hash = '#books';
    } else {
      renderMypage();
    }
  } else if (hash.startsWith('#book/')) {
    const bookId = hash.split('/')[1];
    renderBookDetailPage(bookId);
  } else if (hash.startsWith('#note/')) {
    const noteId = hash.split('/')[1];
    renderNoteDetailPage(noteId);
  } else {
    // 404 대체
    renderBookMarketPage();
  }
}

// 윈도우 해시 리스너
window.addEventListener('hashchange', router);

// 헤더 인증 UI 갱신
function updateHeaderAuthUI() {
  const user = db.getCurrentUser();
  if (user) {
    elements.btnAuthOpen.style.display = 'none';
    elements.userProfileDropdown.style.display = 'flex';
    elements.headerAvatar.textContent = user.avatar;
    elements.headerUserName.textContent = user.name;
  } else {
    elements.btnAuthOpen.style.display = 'inline-flex';
    elements.userProfileDropdown.style.display = 'none';
  }
}

// --- 공통 모달 조작 함수 ---
function openModal(modal) {
  modal.style.display = 'flex';
  setTimeout(() => {
    modal.classList.add('active');
  }, 10);
}

function closeModal(modal) {
  modal.classList.remove('active');
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

function bindGlobalEvents() {
  // 로고 클릭시 홈으로
  elements.btnLogo.addEventListener('click', () => {
    location.hash = '#books';
  });

  // 헤더 네비게이션 클릭
  elements.navBooks.addEventListener('click', () => location.hash = '#books');
  elements.navNotes.addEventListener('click', () => location.hash = '#notes');
  elements.navMypage.addEventListener('click', () => location.hash = '#mypage');

  // 테마 토글 버튼
  elements.themeToggleBtn.addEventListener('click', () => {
    const isDark = document.body.classList.contains('theme-dark');
    const newTheme = isDark ? 'light' : 'dark';
    document.body.className = `theme-${newTheme}`;
    localStorage.setItem('campushare_theme', newTheme);
    updateThemeIcon(newTheme);
  });

  // 로그인 모달 열기 버튼
  elements.btnAuthOpen.addEventListener('click', () => {
    // 로그인 상태 폼 초기화
    elements.loginForm.style.display = 'block';
    elements.signupForm.style.display = 'none';
    document.getElementById('authModalTitle').textContent = '로그인';
    openModal(elements.authModal);
  });

  // 유저 프로필 드롭다운 클릭 시 로그아웃 처리 (과제 제출용 간소화)
  elements.userProfileDropdown.addEventListener('click', () => {
    if (confirm('로그아웃 하시겠습니까?')) {
      db.setCurrentUser(null);
      updateHeaderAuthUI();
      location.hash = '#books';
      alert('로그아웃 되었습니다.');
    }
  });

  // 모든 모달 닫기 버튼 설정
  document.querySelectorAll('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      closeModal(e.target.closest('.modal-overlay'));
    });
  });

  // 모달 취소 버튼들 설정
  document.querySelectorAll('.modal-close-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      closeModal(e.target.closest('.modal-overlay'));
    });
  });

  // 바깥 영역 클릭 시 모달 닫기
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      closeModal(e.target);
    }
  });

  // 실시간 검색 인풋 이벤트
  elements.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value.trim().toLowerCase();
    if (state.activeTab === 'books' && location.hash.startsWith('#books')) {
      filterAndRenderBooks();
    } else if (state.activeTab === 'notes' && location.hash.startsWith('#notes')) {
      filterAndRenderNotes();
    }
  });

  // --- Auth 인증 로직 ---
  // 로그인 서브밋
  elements.loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const studentId = document.getElementById('loginStudentId').value.trim();
    const password = document.getElementById('loginPassword').value;

    const users = db.getUsers();
    const matchedUser = users.find(u => u.studentId === studentId && u.password === password);

    if (matchedUser) {
      db.setCurrentUser(matchedUser);
      updateHeaderAuthUI();
      closeModal(elements.authModal);
      alert(`${matchedUser.name}님, 환영합니다!`);
      // 마이페이지 가려다 막힌 경우 복귀
      if (location.hash === '#mypage') {
        renderMypage();
      } else {
        router();
      }
    } else {
      alert('학번 또는 비밀번호가 올바르지 않습니다.');
    }
  });

  // 회원가입 및 로그인 폼 전환
  document.getElementById('toggleToSignup').addEventListener('click', (e) => {
    e.preventDefault();
    elements.loginForm.style.display = 'none';
    elements.signupForm.style.display = 'block';
    document.getElementById('authModalTitle').textContent = '회원가입';
  });

  document.getElementById('toggleToLogin').addEventListener('click', (e) => {
    e.preventDefault();
    elements.loginForm.style.display = 'block';
    elements.signupForm.style.display = 'none';
    document.getElementById('authModalTitle').textContent = '로그인';
  });

  // 이메일 인증번호 전송 시뮬레이션
  elements.btnSendVerifyCode.addEventListener('click', () => {
    const email = document.getElementById('signupEmail').value.trim();
    if (!email || !email.includes('@')) {
      alert('올바른 이메일 주소를 입력해 주세요.');
      return;
    }
    
    state.verifyCodeSent = true;
    elements.verifyCodeGroup.style.display = 'block';
    alert(`[메일 발송 완료] ${email} 주소로 인증번호가 발송되었습니다. \n(실습용 모의 인증번호는 "123456" 입니다.)`);
  });

  // 이메일 인증번호 확인 시뮬레이션
  elements.btnConfirmVerifyCode.addEventListener('click', () => {
    const codeInput = elements.signupVerifyCode.value.trim();
    if (codeInput === state.verifyCode) {
      state.emailVerified = true;
      alert('이메일 인증이 완료되었습니다.');
      elements.signupVerifyCode.disabled = true;
      elements.btnConfirmVerifyCode.disabled = true;
      elements.btnSendVerifyCode.disabled = true;
      document.getElementById('signupEmail').disabled = true;
    } else {
      alert('인증코드가 일치하지 않습니다. 다시 입력해 주세요.');
    }
  });

  // 회원가입 완료 서브밋
  elements.signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!state.emailVerified) {
      alert('이메일 인증을 먼저 완료해 주세요.');
      return;
    }

    const studentId = document.getElementById('signupStudentId').value.trim();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const department = document.getElementById('signupDepartment').value.trim();
    const grade = document.getElementById('signupGrade').value;
    const password = document.getElementById('signupPassword').value;
    const passwordConfirm = document.getElementById('signupPasswordConfirm').value;

    if (studentId.length !== 10 || isNaN(studentId)) {
      alert('학번은 10자리 숫자로 입력해 주세요.');
      return;
    }

    if (password !== passwordConfirm) {
      alert('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    const res = db.saveUser({
      studentId,
      name,
      email,
      department,
      grade,
      password
    });

    if (res.success) {
      alert('회원가입이 성공적으로 완료되었습니다! 가입하신 계정으로 로그인해 주세요.');
      // 인증 초기화 후 로그인 창으로 전환
      state.emailVerified = false;
      state.verifyCodeSent = false;
      elements.signupVerifyCode.disabled = false;
      elements.btnConfirmVerifyCode.disabled = false;
      elements.btnSendVerifyCode.disabled = false;
      document.getElementById('signupEmail').disabled = false;
      elements.signupForm.reset();
      
      elements.signupForm.style.display = 'none';
      elements.loginForm.style.display = 'block';
      document.getElementById('authModalTitle').textContent = '로그인';
    } else {
      alert(res.message);
    }
  });

  // --- 전공 서적 판매 등록 ---
  elements.bookUploadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const curUser = db.getCurrentUser();
    if (!curUser) {
      alert('로그인이 필요한 서비스입니다.');
      return;
    }

    const title = document.getElementById('bookTitle').value.trim();
    const subject = document.getElementById('bookSubject').value.trim();
    const professor = document.getElementById('bookProfessor').value.trim();
    const department = document.getElementById('bookDepartment').value.trim();
    const status = document.getElementById('bookStatus').value;
    const price = parseInt(document.getElementById('bookPrice').value);
    const image = document.getElementById('bookImage').value;
    const description = document.getElementById('bookDescription').value.trim();

    db.saveBook({
      title,
      subject,
      professor,
      department,
      status,
      price,
      image,
      description,
      sellerId: curUser.studentId,
      sellerName: curUser.name
    });

    alert('판매 도서가 성공적으로 등록되었습니다!');
    elements.bookUploadForm.reset();
    closeModal(elements.bookUploadModal);
    
    // 리스트 갱신
    if (location.hash.startsWith('#books')) {
      filterAndRenderBooks();
    } else {
      location.hash = '#books';
    }
  });

  // --- 강의 노트 등록 ---
  elements.noteUploadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const curUser = db.getCurrentUser();
    if (!curUser) {
      alert('로그인이 필요한 서비스입니다.');
      return;
    }

    const title = document.getElementById('noteTitle').value.trim();
    const subject = document.getElementById('noteSubject').value.trim();
    const professor = document.getElementById('noteProfessor').value.trim();
    const department = document.getElementById('noteDepartment').value.trim();
    const semester = document.getElementById('noteSemester').value.trim();
    const description = document.getElementById('noteDescription').value.trim();

    db.saveNote({
      title,
      subject,
      professor,
      department,
      semester,
      description,
      uploaderId: curUser.studentId,
      uploaderName: curUser.name
    });

    alert('강의 노트가 성공적으로 등록되었습니다!');
    elements.noteUploadForm.reset();
    closeModal(elements.noteUploadModal);
    
    if (location.hash.startsWith('#notes')) {
      filterAndRenderNotes();
    } else {
      location.hash = '#notes';
    }
  });

  // --- 채팅방 메시지 전송 로직 ---
  document.getElementById('btnChatSend').addEventListener('click', sendChatMessage);
  document.getElementById('chatInputText').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendChatMessage();
    }
  });
}

// --- 1:1 채팅방 전송 및 모의 답변 처리 ---
function sendChatMessage() {
  const input = document.getElementById('chatInputText');
  const text = input.value.trim();
  const curUser = db.getCurrentUser();
  if (!text || !curUser || !state.chatRoomId) return;

  // 메시지 추가 및 렌더링
  const newMsg = db.addMessageToChat(state.chatRoomId, curUser.studentId, curUser.name, text);
  input.value = '';
  
  appendChatBubble(newMsg, true);
  scrollChatToBottom();

  // 판매자의 리액션 모의 응답 (1.5초 딜레이)
  setTimeout(() => {
    const chats = db.getChats();
    const room = chats.find(c => c.id === state.chatRoomId);
    if (!room) return;

    let botReplyText = '';
    state.botReplyStep++;

    if (state.botReplyStep === 1) {
      botReplyText = `안녕하세요! 전공책에 관심 가져주셔서 감사합니다. ${room.bookTitle} 책은 필기도 깨끗하게 보관된 상태라 공부하시기 편할 거예요. 혹시 직거래는 언제쯤이 좋으실까요?`;
    } else if (state.botReplyStep === 2) {
      botReplyText = "아, 말씀하신 시간 다 가능합니다! 내일 오후 3시에서 5시 사이 학생회관 2층 커피숍 입구 앞에서 뵈어도 괜찮을까요? 파란색 모자를 쓰고 나갈게요.";
    } else if (state.botReplyStep === 3) {
      botReplyText = "좋습니다! 계좌이체 하실 거면 신한 110-123-456789 (박소은)로 보내주시면 되고, 현장에서 실물 보시고 보내주셔도 괜찮습니다. 내일 뵙겠습니다!";
    } else {
      botReplyText = "감사합니다! 조심히 오세요~ :)";
    }

    const botMsg = db.addMessageToChat(state.chatRoomId, room.sellerId, room.sellerName, botReplyText);
    appendChatBubble(botMsg, false);
    scrollChatToBottom();
  }, 1500);
}

function appendChatBubble(msg, isMe) {
  const container = document.getElementById('chatMessages');
  const wrapper = document.createElement('div');
  wrapper.className = `chat-bubble-wrapper ${isMe ? 'me' : 'other'}`;
  
  const timeStr = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  wrapper.innerHTML = `
    <span style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 0.2rem; display: block;">${msg.senderName}</span>
    <div class="chat-bubble">
      ${msg.text}
    </div>
    <div class="chat-bubble-time">${timeStr}</div>
  `;
  container.appendChild(wrapper);
}

function scrollChatToBottom() {
  const container = document.getElementById('chatMessages');
  container.scrollTop = container.scrollHeight;
}

// ==================== 페이지 렌더링 함수군 ====================

// --- 1. 전공서적 마켓 페이지 ---
function renderBookMarketPage() {
  elements.app.innerHTML = `
    <section class="hero-section">
      <h1 class="hero-title">CampusShare 중고장터</h1>
      <p class="hero-subtitle">전공도서는 정가 대비 최대 70% 절약하고, 우리 학과 선후배 간에 따뜻한 캠퍼스 거래 신뢰를 느껴보세요.</p>
      <button class="btn btn-primary" id="btnBookUploadOpen"><i class="fa-solid fa-plus"></i> 내 책 판매하기</button>
    </section>

    <div class="control-bar">
      <!-- 학과 대분류 탭 -->
      <div class="sub-tabs" id="bookDeptTabs">
        <button class="tab-btn active" data-dept="all">전체 학과</button>
        <button class="tab-btn" data-dept="언어학과">언어학</button>
        <button class="tab-btn" data-dept="컴퓨터공학과">컴공</button>
        <button class="tab-btn" data-dept="경영학과">경영</button>
      </div>

      <!-- 상세 필터 -->
      <div class="filter-options">
        <select class="filter-select" id="filterBookStatus">
          <option value="all">전체 상태</option>
          <option value="selling">판매 중</option>
          <option value="sold">판매 완료</option>
        </select>
        <select class="filter-select" id="filterBookSort">
          <option value="latest">최신 등록순</option>
          <option value="price-asc">가격 낮은순</option>
          <option value="price-desc">가격 높은순</option>
        </select>
      </div>
    </div>

    <!-- 책 리스트 영역 -->
    <div class="content-grid" id="bookListContainer">
      <!-- JS 렌더링 -->
    </div>
  `;

  // 도서 업로드 모달 트리거
  document.getElementById('btnBookUploadOpen').addEventListener('click', () => {
    if (!db.getCurrentUser()) {
      alert('책 판매글 등록은 로그인이 필요합니다.');
      openModal(elements.authModal);
      return;
    }
    openModal(elements.bookUploadModal);
  });

  // 학과 탭 버튼 클릭 핸들링
  document.querySelectorAll('#bookDeptTabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('#bookDeptTabs .tab-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      state.filters.department = e.target.dataset.dept;
      filterAndRenderBooks();
    });
  });

  // 셀렉트 필터 변경 핸들링
  document.getElementById('filterBookStatus').addEventListener('change', (e) => {
    state.filters.status = e.target.value;
    filterAndRenderBooks();
  });

  document.getElementById('filterBookSort').addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    filterAndRenderBooks();
  });

  // 초기 렌더링 호출
  filterAndRenderBooks();
}

function filterAndRenderBooks() {
  const container = document.getElementById('bookListContainer');
  if (!container) return;

  let books = db.getBooks();

  // 1. 검색어 필터링
  if (state.searchQuery) {
    books = books.filter(b => 
      b.title.toLowerCase().includes(state.searchQuery) ||
      b.subject.toLowerCase().includes(state.searchQuery) ||
      b.professor.toLowerCase().includes(state.searchQuery) ||
      b.department.toLowerCase().includes(state.searchQuery)
    );
  }

  // 2. 학과 탭 필터링
  if (state.filters.department !== 'all') {
    books = books.filter(b => b.department === state.filters.department);
  }

  // 3. 책 상태(판매 중/완료) 필터링
  if (state.filters.status !== 'all') {
    books = books.filter(b => b.statusLabel === state.filters.status);
  }

  // 4. 정렬
  if (state.filters.sort === 'latest') {
    books.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (state.filters.sort === 'price-asc') {
    books.sort((a, b) => a.price - b.price);
  } else if (state.filters.sort === 'price-desc') {
    books.sort((a, b) => b.price - a.price);
  }

  if (books.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon"><i class="fa-solid fa-face-sad-tear"></i></div>
        <div class="empty-state-title">해당하는 전공 서적이 없습니다.</div>
        <p>다른 키워드나 조건으로 검색해보세요.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = books.map(book => {
    const isSold = book.statusLabel === 'sold';
    const badgeClass = isSold ? 'badge-sold' : 'badge-selling';
    const badgeText = isSold ? '판매완료' : '판매중';
    
    return `
      <div class="card-item" onclick="location.hash='#book/${book.id}'" style="cursor: pointer;">
        <div class="card-image-wrapper">
          <img src="${book.image}" alt="${book.title}" loading="lazy">
          <span class="card-badge ${badgeClass}">${badgeText}</span>
        </div>
        <div class="card-body">
          <span class="card-tag">${book.department}</span>
          <h3 class="card-title">${book.title}</h3>
          <div class="card-meta-info">
            <span><i class="fa-solid fa-chalkboard-user"></i> ${book.professor} 교수</span>
            <span><i class="fa-solid fa-tag"></i> ${book.status}급</span>
          </div>
          <div class="card-footer">
            <span class="card-price">${book.price.toLocaleString()}원</span>
            <span style="font-size: 0.8rem; color: var(--text-muted);"><i class="fa-solid fa-user"></i> ${book.sellerName}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}


// --- 2. 강의 노트 공유 페이지 ---
function renderNoteSharePage() {
  elements.app.innerHTML = `
    <section class="hero-section" style="background: linear-gradient(135deg, rgba(168, 85, 247, 0.08), rgba(99, 102, 241, 0.08));">
      <h1 class="hero-title" style="background: linear-gradient(135deg, var(--color-secondary), var(--color-primary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">CampusShare 강의 노트</h1>
      <p class="hero-subtitle">선배들이 직접 타이핑하고 A+를 검증받은 고퀄리티 요약본 및 기말고사 족보를 지금 확인하세요.</p>
      <button class="btn btn-primary" id="btnNoteUploadOpen" style="background: linear-gradient(135deg, var(--color-secondary), var(--color-primary));"><i class="fa-solid fa-cloud-arrow-up"></i> 내 강의 노트 업로드</button>
    </section>

    <div class="control-bar">
      <div class="sub-tabs" id="noteDeptTabs">
        <button class="tab-btn active" data-dept="all">전체 학과</button>
        <button class="tab-btn" data-dept="언어학과">언어학</button>
        <button class="tab-btn" data-dept="컴퓨터공학과">컴공</button>
        <button class="tab-btn" data-dept="경영학과">경영</button>
      </div>

      <div class="filter-options">
        <select class="filter-select" id="filterNoteSort">
          <option value="latest">최신 등록순</option>
          <option value="popular">다운로드순</option>
          <option value="rating">평점 높은순</option>
        </select>
      </div>
    </div>

    <!-- 노트 그리드 -->
    <div class="content-grid" id="noteListContainer">
      <!-- JS 렌더링 -->
    </div>
  `;

  // 노트 업로드 트리거
  document.getElementById('btnNoteUploadOpen').addEventListener('click', () => {
    if (!db.getCurrentUser()) {
      alert('노트 업로드는 로그인이 필요합니다.');
      openModal(elements.authModal);
      return;
    }
    openModal(elements.noteUploadModal);
  });

  // 학과 탭
  document.querySelectorAll('#noteDeptTabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('#noteDeptTabs .tab-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      state.filters.department = e.target.dataset.dept;
      filterAndRenderNotes();
    });
  });

  // 정렬 필터
  document.getElementById('filterNoteSort').addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    filterAndRenderNotes();
  });

  filterAndRenderNotes();
}

function filterAndRenderNotes() {
  const container = document.getElementById('noteListContainer');
  if (!container) return;

  let notes = db.getNotes();

  // 1. 검색어 필터링
  if (state.searchQuery) {
    notes = notes.filter(n => 
      n.title.toLowerCase().includes(state.searchQuery) ||
      n.subject.toLowerCase().includes(state.searchQuery) ||
      n.professor.toLowerCase().includes(state.searchQuery) ||
      n.department.toLowerCase().includes(state.searchQuery)
    );
  }

  // 2. 학과 탭 필터링
  if (state.filters.department !== 'all') {
    notes = notes.filter(n => n.department === state.filters.department);
  }

  // 3. 정렬
  if (state.filters.sort === 'latest') {
    notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (state.filters.sort === 'popular') {
    notes.sort((a, b) => b.downloads - a.downloads);
  } else if (state.filters.sort === 'rating') {
    notes.sort((a, b) => b.rating - a.rating);
  }

  if (notes.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon"><i class="fa-solid fa-folder-open"></i></div>
        <div class="empty-state-title">등록된 강의 노트가 없습니다.</div>
        <p>첫 족보 요약본을 여러분의 이름으로 등록해 보세요!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = notes.map(note => {
    return `
      <div class="card-item" onclick="location.hash='#note/${note.id}'" style="cursor: pointer;">
        <div class="card-image-wrapper" style="background-color: linear-gradient(135deg, #a855f7, #6366f1); color: white; display: flex; flex-direction: column; justify-content: center; gap: 0.5rem; padding: 1.5rem; text-align: center;">
          <!-- 모의 문서 디자인 -->
          <i class="fa-regular fa-file-pdf" style="font-size: 3.5rem; color: #ff5252;"></i>
          <span style="font-size: 0.8rem; font-weight: 600; opacity: 0.85; max-width: 90%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${note.subject} (${note.professor})</span>
          <span class="card-badge badge-note">DOCS</span>
        </div>
        <div class="card-body">
          <span class="card-tag">${note.department}</span>
          <h3 class="card-title">${note.title}</h3>
          <div class="card-meta-info" style="margin-bottom: 0.75rem; padding-bottom: 0.5rem;">
            <span><i class="fa-solid fa-calendar-days"></i> ${note.semester}</span>
            <span><i class="fa-solid fa-user"></i> ${note.uploaderName}</span>
          </div>
          <div class="card-footer">
            <span class="card-rating">
              <i class="fa-solid fa-star"></i> ${note.rating > 0 ? note.rating : '평점 없음'}
            </span>
            <span style="font-size: 0.85rem; color: var(--text-secondary);">
              <i class="fa-solid fa-download"></i> 다운 ${note.downloads} &nbsp;
              <i class="fa-solid fa-heart" style="color: var(--color-danger)"></i> ${note.likes}
            </span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}


// --- 3. 전공서적 상세 페이지 ---
function renderBookDetailPage(id) {
  const book = db.getBookById(id);
  if (!book) {
    elements.app.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="fa-solid fa-ban"></i></div>
        <div class="empty-state-title">도서 정보를 찾을 수 없습니다.</div>
        <button class="btn btn-primary mt-4" onclick="location.hash='#books'">장터 목록으로</button>
      </div>
    `;
    return;
  }

  const isSold = book.statusLabel === 'sold';
  const priceStr = book.price.toLocaleString();
  const dateStr = new Date(book.createdAt).toLocaleDateString();

  elements.app.innerHTML = `
    <button class="btn btn-secondary mb-4" onclick="location.hash='#books'"><i class="fa-solid fa-arrow-left"></i> 목록으로 돌아가기</button>
    
    <div class="detail-container">
      <!-- 왼쪽: 이미지 박스 -->
      <div class="detail-img-box">
        <img src="${book.image}" alt="${book.title}">
      </div>

      <!-- 오른쪽: 상세 내용 -->
      <div class="detail-info-box">
        <div>
          <span class="detail-category">${book.department} &bull; 전공서적</span>
          <h1 class="detail-title mt-4">${book.title}</h1>
        </div>

        <div class="detail-price-row">
          ${priceStr}원 
          <span style="font-size: 0.95rem; font-weight: 500; color: ${isSold ? 'var(--color-danger)' : 'var(--color-primary)'}; margin-left: 0.5rem;">
            [${isSold ? '판매완료' : '판매 중'}]
          </span>
        </div>

        <div class="detail-meta-grid">
          <div>
            <div class="detail-meta-label">과목명</div>
            <div class="detail-meta-value">${book.subject}</div>
          </div>
          <div>
            <div class="detail-meta-label">담당 교수</div>
            <div class="detail-meta-value">${book.professor} 교수</div>
          </div>
          <div>
            <div class="detail-meta-label">책 상태</div>
            <div class="detail-meta-value">${book.status}급</div>
          </div>
          <div>
            <div class="detail-meta-label">등록일</div>
            <div class="detail-meta-value">${dateStr}</div>
          </div>
        </div>

        <div>
          <h4 style="font-weight: 700; margin-bottom: 0.5rem;"><i class="fa-solid fa-align-left"></i> 도서 및 거래 설명</h4>
          <div class="detail-desc-box">${book.description}</div>
        </div>

        <!-- 판매자 정보 -->
        <div class="detail-user-card">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="avatar" style="width: 44px; height: 44px; font-size: 1.15rem;">${book.sellerName.slice(-2)}</div>
            <div>
              <div style="font-weight: 700;">${book.sellerName} 선배</div>
              <div style="font-size: 0.8rem; color: var(--text-secondary);">인증된 재학생 판매자</div>
            </div>
          </div>
          <div class="profile-rating">
            <i class="fa-solid fa-star"></i> 4.8 / 5.0 (거래 만족도)
          </div>
        </div>

        <!-- 구매 액션 버튼 -->
        <div class="detail-action-buttons">
          ${isSold 
            ? `<button class="btn btn-secondary" disabled style="cursor: not-allowed;"><i class="fa-solid fa-check"></i> 거래가 완료된 책입니다</button>`
            : `<button class="btn btn-primary" id="btnChatRequest"><i class="fa-solid fa-comments"></i> 판매자와 1:1 대화 요청</button>`
          }
        </div>
      </div>
    </div>
  `;

  // 채팅방 개설 및 연결 핸들러
  const chatBtn = document.getElementById('btnChatRequest');
  if (chatBtn) {
    chatBtn.addEventListener('click', () => {
      const curUser = db.getCurrentUser();
      if (!curUser) {
        alert('1:1 구매 대화는 로그인이 필요합니다.');
        openModal(elements.authModal);
        return;
      }

      if (curUser.studentId === book.sellerId) {
        alert('자신의 판매글에는 대화를 열 수 없습니다.');
        return;
      }

      // 채팅방 생성 및 열기
      const room = db.createChatRoom(book, curUser);
      state.chatRoomId = room.id;
      state.botReplyStep = 0; // 챗봇 대답 시퀀스 리셋
      
      // 모달 UI 업데이트
      document.getElementById('chatTargetName').innerHTML = `<i class="fa-solid fa-comments"></i> ${book.sellerName}님과의 거래 대화`;
      document.getElementById('chatRelTitle').textContent = `대상 도서: ${book.title}`;
      
      // 대화 내역 그리기
      const messagesContainer = document.getElementById('chatMessages');
      messagesContainer.innerHTML = '';
      
      if (room.messages.length === 0) {
        // 첫 진입 팁 메시지 출력
        messagesContainer.innerHTML = `
          <div class="text-center" style="font-size: 0.85rem; color: var(--text-muted); padding: 1rem 0;">
            <i class="fa-solid fa-circle-info"></i> 매칭이 이루어졌습니다! 매너 거래를 위해 학번과 거래장소를 명시해 보세요.
          </div>
        `;
      } else {
        room.messages.forEach(msg => {
          const isMe = msg.senderId === curUser.studentId;
          appendChatBubble(msg, isMe);
        });
      }

      openModal(elements.chatModal);
      scrollChatToBottom();
    });
  }
}


// --- 4. 강의 노트 상세 페이지 ---
function renderNoteDetailPage(id) {
  const note = db.getNoteById(id);
  if (!note) {
    elements.app.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="fa-solid fa-ban"></i></div>
        <div class="empty-state-title">노트 자료를 찾을 수 없습니다.</div>
        <button class="btn btn-primary mt-4" onclick="location.hash='#notes'">노트 공유 목록으로</button>
      </div>
    `;
    return;
  }

  const dateStr = new Date(note.createdAt).toLocaleDateString();

  elements.app.innerHTML = `
    <button class="btn btn-secondary mb-4" onclick="location.hash='#notes'"><i class="fa-solid fa-arrow-left"></i> 목록으로 돌아가기</button>
    
    <div class="detail-container">
      <!-- 왼쪽: PDF 아이콘 박스 및 통계 -->
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <div class="detail-img-box" style="background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); height: 320px; display: flex; flex-direction: column; color: white;">
          <i class="fa-regular fa-file-pdf" style="font-size: 6rem; color: #ff5252; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2));"></i>
          <span style="font-weight: 700; margin-top: 1rem; font-size: 1.25rem;">PDF DOCUMENT</span>
          <span style="font-size: 0.85rem; opacity: 0.75;">${note.subject} (${note.professor} 교수)</span>
        </div>
        
        <!-- 추천 및 통계 카드 -->
        <div class="detail-meta-grid" style="grid-template-columns: repeat(3, 1fr); text-align: center;">
          <div>
            <div class="detail-meta-label">다운로드 수</div>
            <div class="detail-meta-value" id="detailNoteDownloads" style="font-size: 1.5rem; color: var(--color-primary);">${note.downloads}회</div>
          </div>
          <div>
            <div class="detail-meta-label">추천 수</div>
            <div class="detail-meta-value" id="detailNoteLikes" style="font-size: 1.5rem; color: var(--color-danger);"><i class="fa-solid fa-heart"></i> ${note.likes}</div>
          </div>
          <div>
            <div class="detail-meta-label">만족도 평점</div>
            <div class="detail-meta-value" id="detailNoteRating" style="font-size: 1.5rem; color: var(--color-warning);"><i class="fa-solid fa-star"></i> ${note.rating > 0 ? note.rating : '0.0'}</div>
          </div>
        </div>
      </div>

      <!-- 오른쪽: 상세 요약 및 액션 -->
      <div class="detail-info-box">
        <div>
          <span class="detail-category">${note.department} &bull; 강의 노트</span>
          <h1 class="detail-title mt-4">${note.title}</h1>
        </div>

        <div class="detail-meta-grid">
          <div>
            <div class="detail-meta-label">과목명</div>
            <div class="detail-meta-value">${note.subject}</div>
          </div>
          <div>
            <div class="detail-meta-label">담당 교수</div>
            <div class="detail-meta-value">${note.professor} 교수</div>
          </div>
          <div>
            <div class="detail-meta-label">학기</div>
            <div class="detail-meta-value">${note.semester}</div>
          </div>
          <div>
            <div class="detail-meta-label">등록일</div>
            <div class="detail-meta-value">${dateStr}</div>
          </div>
        </div>

        <div>
          <h4 style="font-weight: 700; margin-bottom: 0.5rem;"><i class="fa-solid fa-file-text"></i> 요약 및 자료 설명</h4>
          <div class="detail-desc-box">${note.description}</div>
        </div>

        <!-- 업로더 정보 -->
        <div class="detail-user-card">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="avatar" style="width: 44px; height: 44px; font-size: 1.15rem; background: linear-gradient(135deg, var(--color-secondary), var(--color-primary));">${note.uploaderName.slice(-2)}</div>
            <div>
              <div style="font-weight: 700;">${note.uploaderName}</div>
              <div style="font-size: 0.8rem; color: var(--text-secondary);">강의 자료 우수 공유자</div>
            </div>
          </div>
          <span style="font-size: 0.85rem; color: var(--text-muted);">등록자 학번: ${note.uploaderId.slice(0, 4)}*****</span>
        </div>

        <!-- 액션 버튼 -->
        <div class="detail-action-buttons" style="flex-wrap: wrap;">
          <button class="btn btn-primary" id="btnDownloadNote" style="background: linear-gradient(135deg, var(--color-secondary), var(--color-primary));"><i class="fa-solid fa-download"></i> PDF 다운로드</button>
          <button class="btn btn-secondary" id="btnLikeNote" style="color: var(--color-danger); border-color: var(--color-danger);"><i class="fa-regular fa-heart"></i> 추천하기</button>
          <button class="btn btn-secondary" id="btnRateNoteOpen"><i class="fa-solid fa-star"></i> 평점 부여</button>
        </div>
      </div>
    </div>
  `;

  // --- 노트 관련 기능 바인딩 ---

  // 1. 모의 다운로드 처리
  document.getElementById('btnDownloadNote').addEventListener('click', () => {
    const curUser = db.getCurrentUser();
    if (!curUser) {
      alert('자료 다운로드는 로그인이 필요합니다.');
      openModal(elements.authModal);
      return;
    }

    const newDownloads = db.incrementNoteDownloads(note.id);
    document.getElementById('detailNoteDownloads').textContent = `${newDownloads}회`;
    
    // 모의 PDF 다운로드 저장 시뮬레이션
    const docContent = `
========================================
[CampusShare 강의 노트 다운로드 완료]
========================================
- 과목명: ${note.subject}
- 담당교수: ${note.professor}
- 학기: ${note.semester}
- 자료명: ${note.title}
- 공유자: ${note.uploaderName}
----------------------------------------
[핵심 강의 요약본 내용]
${note.description}

* 본 자료는 CampusShare 기말고사 대체과제 제출용 모의 파일 다운로드 결과물입니다.
========================================
    `;
    
    const blob = new Blob([docContent], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `[CampusShare]_${note.subject}_필기자료.txt`;
    link.click();
    
    alert('모의 다운로드가 실행되었습니다! 텍스트 요약본 파일이 브라우저에서 다운로드됩니다.');
  });

  // 2. 추천하기 처리
  document.getElementById('btnLikeNote').addEventListener('click', (e) => {
    if (!db.getCurrentUser()) {
      alert('추천은 로그인이 필요합니다.');
      openModal(elements.authModal);
      return;
    }
    const newLikes = db.likeNote(note.id);
    document.getElementById('detailNoteLikes').innerHTML = `<i class="fa-solid fa-heart"></i> ${newLikes}`;
    
    // 버튼 비활성화 및 채워진 하트로 갱신
    e.target.innerHTML = `<i class="fa-solid fa-heart"></i> 추천완료`;
    e.target.disabled = true;
    e.target.style.opacity = '0.7';
    alert('이 자료를 추천하셨습니다!');
  });

  // 3. 평점 모달 띄우기
  document.getElementById('btnRateNoteOpen').addEventListener('click', () => {
    if (!db.getCurrentUser()) {
      alert('평점 부여는 로그인이 필요합니다.');
      openModal(elements.authModal);
      return;
    }

    // 모달 데이터 셋업
    document.getElementById('reviewTargetInfo').textContent = `자료명: ${note.title}`;
    
    // 별점 바인딩 초기화
    setupReviewModalRatingInput();

    // 등록 버튼 바인딩
    const submitBtn = document.getElementById('btnSubmitReview');
    // 이전 이벤트 핸들러 초기화
    const newSubmitBtn = submitBtn.cloneNode(true);
    submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);

    newSubmitBtn.addEventListener('click', () => {
      const selectedRating = parseInt(document.querySelector('#starRatingSelect span.active').dataset.val);
      const textVal = document.getElementById('reviewContentText').value.trim();

      const newRatingAvg = db.rateNote(note.id, selectedRating);
      document.getElementById('detailNoteRating').innerHTML = `<i class="fa-solid fa-star"></i> ${newRatingAvg}`;

      // 후기 작성 텍스트도 mock UI 출력
      alert(`평가(${selectedRating}점) 및 후기가 성공적으로 제출되었습니다. \n후기 내용: ${textVal || '없음'}`);
      
      // 마이페이지 판매자 평가 점수도 함께 상승 시뮬레이션
      db.updateUserRating(note.uploaderId, selectedRating);

      closeModal(elements.reviewModal);
      document.getElementById('reviewContentText').value = '';
    });

    openModal(elements.reviewModal);
  });
}

// 별점 모달 내 클릭 핸들러 설정
function setupReviewModalRatingInput() {
  const stars = document.querySelectorAll('#starRatingSelect span');
  const label = document.getElementById('starScoreLabel');
  
  // 기본값 5로 초기화
  stars.forEach(s => s.classList.add('active'));
  label.textContent = "5점 (최고에요!)";

  stars.forEach(star => {
    star.addEventListener('click', (e) => {
      const val = parseInt(e.currentTarget.dataset.val);
      stars.forEach(s => {
        const sVal = parseInt(s.dataset.val);
        if (sVal <= val) {
          s.classList.add('active');
        } else {
          s.classList.remove('active');
        }
      });

      // 점수 라벨
      let text = `${val}점`;
      if (val === 5) text += " (최고에요!)";
      else if (val === 4) text += " (만족해요)";
      else if (val === 3) text += " (보통이에요)";
      else if (val === 2) text += " (아쉬워요)";
      else text += " (실망스러워요)";
      
      label.textContent = text;
    });
  });
}


// --- 5. 마이페이지 렌더링 ---
function renderMypage() {
  const curUser = db.getCurrentUser();
  if (!curUser) return;

  // 전체 거래 및 업로드 수 카운트
  const books = db.getBooks().filter(b => b.sellerId === curUser.studentId);
  const notes = db.getNotes().filter(n => n.uploaderId === curUser.studentId);
  const chats = db.getChatsForUser(curUser.studentId);

  elements.app.innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar-large">${curUser.avatar}</div>
      <div class="profile-info">
        <h2 class="profile-name">${curUser.name} <span style="font-size: 1rem; font-weight: 500; color: var(--text-secondary);">(${curUser.department} / ${curUser.grade})</span></h2>
        <div class="profile-meta">
          <span><i class="fa-solid fa-id-card"></i> 학번: ${curUser.studentId}</span>
          <span><i class="fa-solid fa-envelope"></i> ${curUser.email}</span>
        </div>
        <div class="profile-rating">
          <i class="fa-solid fa-star"></i> 신뢰 점수: ${curUser.rating} / 5.0 (${curUser.ratingCount}회 평가)
        </div>
      </div>
      <div>
        <button class="btn btn-secondary" id="btnMyLogOut"><i class="fa-solid fa-right-from-bracket"></i> 로그아웃</button>
      </div>
    </div>

    <div class="mypage-grid">
      <!-- 1. 판매 도서 관리 -->
      <div>
        <h3 class="mypage-section-title">
          <span><i class="fa-solid fa-book"></i> 등록한 판매 책 (${books.length}건)</span>
          <button class="btn btn-secondary" style="padding: 0.35rem 0.75rem; font-size: 0.8rem;" id="btnMyBookAdd"><i class="fa-solid fa-plus"></i> 추가</button>
        </h3>
        <div id="myBooksContainer">
          <!-- 도서 로드 -->
        </div>
      </div>

      <!-- 2. 업로드한 노트 관리 -->
      <div>
        <h3 class="mypage-section-title">
          <span><i class="fa-solid fa-file-pdf"></i> 업로드한 노트 (${notes.length}건)</span>
          <button class="btn btn-secondary" style="padding: 0.35rem 0.75rem; font-size: 0.8rem;" id="btnMyNoteAdd"><i class="fa-solid fa-plus"></i> 추가</button>
        </h3>
        <div id="myNotesContainer">
          <!-- 노트 로드 -->
        </div>
      </div>
    </div>

    <!-- 3. 활성화된 직거래 채팅방 목록 -->
    <div style="margin-top: 3rem;">
      <h3 class="mypage-section-title" style="border-bottom: 2px solid var(--border-color); padding-bottom: 0.5rem;">
        <span><i class="fa-solid fa-comments"></i> 실시간 거래 문의 채팅방 (${chats.length}개)</span>
      </h3>
      <div id="myChatsContainer" style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1rem;">
        <!-- 채팅방 목록 로드 -->
      </div>
    </div>
  `;

  // 로그아웃
  document.getElementById('btnMyLogOut').addEventListener('click', () => {
    db.setCurrentUser(null);
    updateHeaderAuthUI();
    location.hash = '#books';
    alert('로그아웃 되었습니다.');
  });

  // 퀵 업로드 트리거
  document.getElementById('btnMyBookAdd').addEventListener('click', () => openModal(elements.bookUploadModal));
  document.getElementById('btnMyNoteAdd').addEventListener('click', () => openModal(elements.noteUploadModal));

  renderMyBooksList(books);
  renderMyNotesList(notes);
  renderMyChatsList(chats, curUser.studentId);
}

function renderMyBooksList(books) {
  const container = document.getElementById('myBooksContainer');
  if (books.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem; padding: 1rem 0;">아직 등록된 서적이 없습니다.</p>`;
    return;
  }

  container.innerHTML = books.map(book => {
    const isSold = book.statusLabel === 'sold';
    return `
      <div class="list-item-row">
        <div class="item-row-info">
          <div class="item-row-title" onclick="location.hash='#book/${book.id}'" style="cursor: pointer; text-decoration: underline;">${book.title}</div>
          <div class="item-row-meta">
            <span>가격: ${book.price.toLocaleString()}원</span>
            <span>학과: ${book.department}</span>
            <span style="font-weight: 700; color: ${isSold ? 'var(--color-danger)' : 'var(--color-primary)'};">[${isSold ? '판매완료' : '판매 중'}]</span>
          </div>
        </div>
        <div class="item-row-actions">
          ${isSold
            ? `<button class="btn btn-secondary" style="padding: 0.35rem 0.6rem; font-size: 0.8rem;" onclick="toggleBookStatus('${book.id}', 'selling')">판매 중 전환</button>`
            : `<button class="btn btn-success" style="padding: 0.35rem 0.6rem; font-size: 0.8rem;" onclick="toggleBookStatus('${book.id}', 'sold')">판매완료 처리</button>`
          }
          <button class="btn btn-danger" style="padding: 0.35rem 0.6rem; font-size: 0.8rem; background-color: var(--color-danger); color: white;" onclick="deleteBookItem('${book.id}')"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </div>
    `;
  }).join('');
}

function renderMyNotesList(notes) {
  const container = document.getElementById('myNotesContainer');
  if (notes.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem; padding: 1rem 0;">아직 등록된 강의 노트가 없습니다.</p>`;
    return;
  }

  container.innerHTML = notes.map(note => {
    return `
      <div class="list-item-row">
        <div class="item-row-info">
          <div class="item-row-title" onclick="location.hash='#note/${note.id}'" style="cursor: pointer; text-decoration: underline;">${note.title}</div>
          <div class="item-row-meta">
            <span>과목: ${note.subject}</span>
            <span>다운로드: ${note.downloads}회</span>
            <span>추천: ${note.likes}</span>
          </div>
        </div>
        <div class="item-row-actions">
          <button class="btn btn-danger" style="padding: 0.35rem 0.6rem; font-size: 0.8rem;" onclick="deleteNoteItem('${note.id}')"><i class="fa-solid fa-trash-can"></i> 삭제</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderMyChatsList(chats, myId) {
  const container = document.getElementById('myChatsContainer');
  if (chats.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem; padding: 1rem 0;">현재 진행 중인 거래 대화가 없습니다.</p>`;
    return;
  }

  container.innerHTML = chats.map(chat => {
    const isSeller = chat.sellerId === myId;
    const partnerName = isSeller ? chat.buyerName : chat.sellerName;
    const roleBadge = isSeller ? '<span style="font-size: 0.7rem; padding: 0.1rem 0.4rem; background-color: var(--color-primary); color: white; border-radius: 4px; margin-left: 0.5rem;">구매 대기자</span>' : '<span style="font-size: 0.7rem; padding: 0.1rem 0.4rem; background-color: var(--color-secondary); color: white; border-radius: 4px; margin-left: 0.5rem;">판매자</span>';
    
    // 가장 최근 메시지 가져오기
    const lastMsgText = chat.messages.length > 0 ? chat.messages[chat.messages.length - 1].text : '신규 대화방이 개설되었습니다. 대화를 시작해 보세요!';

    return `
      <div class="list-item-row" style="cursor: pointer; flex-direction: column; align-items: stretch; gap: 0.5rem;" onclick="openExistingChatRoom('${chat.id}')">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="font-weight: 700;">
            <i class="fa-solid fa-user"></i> ${partnerName}님 ${roleBadge}
          </div>
          <span style="font-size: 0.8rem; color: var(--text-muted);">도서: ${chat.bookTitle}</span>
        </div>
        <div style="font-size: 0.9rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0.25rem 0; border-top: 1px dashed var(--border-color);">
          ${lastMsgText}
        </div>
      </div>
    `;
  }).join('');
}

// --- 마이페이지 액션 헬퍼 ---

// 도서 상태 전환
window.toggleBookStatus = function(id, newStatus) {
  db.updateBookStatus(id, newStatus);
  renderMypage();
};

// 도서 삭제
window.deleteBookItem = function(id) {
  if (confirm('이 도서 판매글을 삭제하시겠습니까?')) {
    db.deleteBook(id);
    renderMypage();
  }
};

// 노트 삭제
window.deleteNoteItem = function(id) {
  if (confirm('이 강의 자료를 삭제하시겠습니까?')) {
    db.deleteNote(id);
    renderMypage();
  }
};

// 마이페이지에서 기존 채팅방 열기
window.openExistingChatRoom = function(roomId) {
  const chats = db.getChats();
  const room = chats.find(c => c.id === roomId);
  const curUser = db.getCurrentUser();
  if (!room || !curUser) return;

  state.chatRoomId = room.id;
  state.botReplyStep = 0; // 시퀀스 리셋

  const isSeller = room.sellerId === curUser.studentId;
  const partnerName = isSeller ? room.buyerName : room.sellerName;

  document.getElementById('chatTargetName').innerHTML = `<i class="fa-solid fa-comments"></i> ${partnerName}님과의 거래 대화`;
  document.getElementById('chatRelTitle').textContent = `대상 도서: ${room.bookTitle}`;

  const messagesContainer = document.getElementById('chatMessages');
  messagesContainer.innerHTML = '';

  room.messages.forEach(msg => {
    const isMe = msg.senderId === curUser.studentId;
    appendChatBubble(msg, isMe);
  });

  openModal(elements.chatModal);
  scrollChatToBottom();
};
