// --- CampusShare Mock Database (localStorage Wrapper) ---

const DB_KEYS = {
  USERS: 'campushare_users',
  BOOKS: 'campushare_books',
  NOTES: 'campushare_notes',
  CHATS: 'campushare_chats',
  CURRENT_USER: 'campushare_current_user'
};

// 초기 더미 데이터 설정
const INITIAL_USERS = [
  {
    studentId: '2026131625',
    email: 'soeun@univ.ac.kr',
    password: 'password123',
    department: '언어학과',
    grade: '2학년',
    name: '박소은',
    avatar: '소은',
    rating: 4.8,
    ratingCount: 5
  },
  {
    studentId: '2025123456',
    email: 'chulsoo@univ.ac.kr',
    password: 'password123',
    department: '컴퓨터공학과',
    grade: '3학년',
    name: '김철수',
    avatar: '철수',
    rating: 4.5,
    ratingCount: 3
  },
  {
    studentId: '2024987654',
    email: 'younghee@univ.ac.kr',
    password: 'password123',
    department: '경영학과',
    grade: '4학년',
    name: '이영희',
    avatar: '영희',
    rating: 4.9,
    ratingCount: 8
  }
];

const INITIAL_BOOKS = [
  {
    id: 'b1',
    title: '현대 언어학의 이해',
    subject: '언어학 개론',
    professor: '이영희',
    department: '언어학과',
    price: 15000,
    status: '상',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=500',
    description: '지난 학기 전공 필수 과목으로 구매해서 깨끗하게 본 책입니다. 필기는 거의 안 되어 있고, 중간/기말 핵심 요약 포스트잇도 원하시면 그대로 드려요. 직거래는 학생회관 앞 선호합니다!',
    sellerId: '2026131625',
    sellerName: '박소은',
    statusLabel: 'selling', // selling, sold
    createdAt: '2026-06-10T14:30:00Z'
  },
  {
    id: 'b2',
    title: 'C언어 Express (개정 4판)',
    subject: '프로그래밍 기초',
    professor: '최민수',
    department: '컴퓨터공학과',
    price: 18000,
    status: '중',
    image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=500',
    description: '코딩 실습할 때 펼쳐두고 봐서 책 모서리에 약간의 사용감이 있습니다. 안쪽에 코드 중요 부분에 형광펜 칠이 좀 되어 있으니 참고하세요! 공부하는 데는 전혀 지장 없습니다.',
    sellerId: '2025123456',
    sellerName: '김철수',
    statusLabel: 'selling',
    createdAt: '2026-06-12T09:15:00Z'
  },
  {
    id: 'b3',
    title: '맨큐의 경제학 (제9판)',
    subject: '경제학 원론',
    professor: '김형철',
    department: '경영학과',
    price: 25000,
    status: '상',
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=500',
    description: '교양으로 들었다가 드랍하게 되어 팝니다. 완전히 새 책 상태입니다. 겉표지 래핑만 뜯은 상태에요. 싸게 가져가세요.',
    sellerId: '2024987654',
    sellerName: '이영희',
    statusLabel: 'selling',
    createdAt: '2026-06-14T18:40:00Z'
  },
  {
    id: 'b4',
    title: '언어 정보 처리 기법',
    subject: '전산 언어학',
    professor: '박지영',
    department: '언어학과',
    price: 13000,
    status: '하',
    image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=500',
    description: '책장에 오래 꽂혀 있어서 약간 바랬고, 샤프 필기 흔적이 꽤 있습니다. 감안해서 저렴하게 내놓습니다. 지우개로 지워서 쓰실 분 환영해요.',
    sellerId: '2026131625',
    sellerName: '박소은',
    statusLabel: 'sold',
    createdAt: '2026-06-08T11:00:00Z'
  }
];

const INITIAL_NOTES = [
  {
    id: 'n1',
    title: '언어학개론 중간/기말 핵심 족보 & 필기 요약본',
    subject: '언어학 개론',
    professor: '이영희',
    department: '언어학과',
    semester: '2026년도 1학기',
    description: '매 수업 PPT와 교수님 필기를 모두 합쳐 20페이지로 압축 정리한 요약본입니다. 기출 유형 분석과 오답 노트 형식의 정리표도 추가로 들어 있습니다. 에이플러스 받았던 자료입니다!',
    uploaderId: '2026131625',
    uploaderName: '박소은',
    downloads: 48,
    likes: 15,
    rating: 4.9,
    ratingCount: 10,
    createdAt: '2026-06-11T16:20:00Z'
  },
  {
    id: 'n2',
    title: 'C 프로그래밍 구조체 및 포인터 완전 정복 PDF',
    subject: '프로그래밍 기초',
    professor: '최민수',
    department: '컴퓨터공학과',
    semester: '2025년도 2학기',
    description: '가장 헷갈리는 포인터 개념과 메모리 할당 구조를 그림으로 알기 쉽게 표현한 자작 필기 자료입니다. 시험 단골 출제 코드 블럭 10가지 수록 완료.',
    uploaderId: '2025123456',
    uploaderName: '김철수',
    downloads: 132,
    likes: 42,
    rating: 4.8,
    ratingCount: 18,
    createdAt: '2026-06-05T08:30:00Z'
  },
  {
    id: 'n3',
    title: '경제학 원론 1~10장 그래프 요약 노트',
    subject: '경제학 원론',
    professor: '김형철',
    department: '경영학과',
    semester: '2026년도 1학기',
    description: '수요 공급의 법칙부터 거시 경제 기초 그래프까지 직접 패드로 그려가며 공들여 정리한 고화질 PDF 필기입니다. 그래프 해석 위주로 정리되어 시험 직전에 보기 좋습니다.',
    uploaderId: '2024987654',
    uploaderName: '이영희',
    downloads: 87,
    likes: 24,
    rating: 4.7,
    ratingCount: 12,
    createdAt: '2026-06-14T21:10:00Z'
  }
];

const INITIAL_CHATS = [
  {
    id: 'chat_b1_buyer_chulsoo',
    bookId: 'b1',
    bookTitle: '현대 언어학의 이해',
    buyerId: '2025123456', // 김철수
    buyerName: '김철수',
    sellerId: '2026131625', // 박소은
    sellerName: '박소은',
    messages: [
      {
        senderId: '2025123456',
        senderName: '김철수',
        text: '안녕하세요! 올려주신 언어학 개론 전공서적 아직 구매 가능한가요?',
        timestamp: '2026-06-14T10:00:00Z'
      },
      {
        senderId: '2026131625',
        senderName: '박소은',
        text: '안녕하세요! 네, 아직 판매 중입니다. ^^',
        timestamp: '2026-06-14T10:02:00Z'
      },
      {
        senderId: '2025123456',
        senderName: '김철수',
        text: '다행이네요! 오늘 오후에 학생회관 앞에서 직거래 가능하실까요?',
        timestamp: '2026-06-14T10:03:00Z'
      }
    ]
  }
];

// 초기화 함수
function initDatabase() {
  if (!localStorage.getItem(DB_KEYS.USERS)) {
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(INITIAL_USERS));
  }
  if (!localStorage.getItem(DB_KEYS.BOOKS)) {
    localStorage.setItem(DB_KEYS.BOOKS, JSON.stringify(INITIAL_BOOKS));
  }
  if (!localStorage.getItem(DB_KEYS.NOTES)) {
    localStorage.setItem(DB_KEYS.NOTES, JSON.stringify(INITIAL_NOTES));
  }
  if (!localStorage.getItem(DB_KEYS.CHATS)) {
    localStorage.setItem(DB_KEYS.CHATS, JSON.stringify(INITIAL_CHATS));
  }
}

// DB 초기화 즉시 실행
initDatabase();

// --- 데이터베이스 헬퍼 API ---

const db = {
  // --- 공통/인증 ---
  getCurrentUser() {
    const user = localStorage.getItem(DB_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(DB_KEYS.CURRENT_USER);
    }
  },

  // --- 사용자 ---
  getUsers() {
    return JSON.parse(localStorage.getItem(DB_KEYS.USERS)) || [];
  },

  saveUser(newUser) {
    const users = this.getUsers();
    // 학번이나 이메일 중복 체크
    const exists = users.some(u => u.studentId === newUser.studentId || u.email === newUser.email);
    if (exists) {
      return { success: false, message: '이미 가입된 학번 또는 이메일입니다.' };
    }
    
    // 기본 설정 부여
    const user = {
      ...newUser,
      name: newUser.name || `학생_${newUser.studentId.slice(-4)}`,
      avatar: newUser.name ? newUser.name.slice(-2) : newUser.studentId.slice(-2),
      rating: 5.0,
      ratingCount: 0
    };
    
    users.push(user);
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
    return { success: true, user };
  },

  updateUserRating(studentId, newScore) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.studentId === studentId);
    if (index !== -1) {
      const u = users[index];
      const totalScore = (u.rating * u.ratingCount) + newScore;
      u.ratingCount += 1;
      u.rating = parseFloat((totalScore / u.ratingCount).toFixed(1));
      users[index] = u;
      localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
      
      // 만약 현재 로그인된 사용자라면 세션도 갱신
      const curUser = this.getCurrentUser();
      if (curUser && curUser.studentId === studentId) {
        this.setCurrentUser(u);
      }
    }
  },

  // --- 전공 서적 ---
  getBooks() {
    return JSON.parse(localStorage.getItem(DB_KEYS.BOOKS)) || [];
  },

  getBookById(id) {
    return this.getBooks().find(b => b.id === id);
  },

  saveBook(bookData) {
    const books = this.getBooks();
    const newBook = {
      id: 'b_' + Date.now(),
      statusLabel: 'selling',
      createdAt: new Date().toISOString(),
      ...bookData
    };
    books.unshift(newBook); // 최신 등록 순으로 앞에 추가
    localStorage.setItem(DB_KEYS.BOOKS, JSON.stringify(books));
    return newBook;
  },

  updateBookStatus(id, newStatus) {
    const books = this.getBooks();
    const index = books.findIndex(b => b.id === id);
    if (index !== -1) {
      books[index].statusLabel = newStatus; // 'selling' 또는 'sold'
      localStorage.setItem(DB_KEYS.BOOKS, JSON.stringify(books));
      return true;
    }
    return false;
  },

  deleteBook(id) {
    let books = this.getBooks();
    books = books.filter(b => b.id !== id);
    localStorage.setItem(DB_KEYS.BOOKS, JSON.stringify(books));
    return true;
  },

  // --- 강의 노트 ---
  getNotes() {
    return JSON.parse(localStorage.getItem(DB_KEYS.NOTES)) || [];
  },

  getNoteById(id) {
    return this.getNotes().find(n => n.id === id);
  },

  saveNote(noteData) {
    const notes = this.getNotes();
    const newNote = {
      id: 'n_' + Date.now(),
      downloads: 0,
      likes: 0,
      rating: 0,
      ratingCount: 0,
      createdAt: new Date().toISOString(),
      ...noteData
    };
    notes.unshift(newNote);
    localStorage.setItem(DB_KEYS.NOTES, JSON.stringify(notes));
    return newNote;
  },

  incrementNoteDownloads(id) {
    const notes = this.getNotes();
    const index = notes.findIndex(n => n.id === id);
    if (index !== -1) {
      notes[index].downloads += 1;
      localStorage.setItem(DB_KEYS.NOTES, JSON.stringify(notes));
      return notes[index].downloads;
    }
    return 0;
  },

  likeNote(id) {
    const notes = this.getNotes();
    const index = notes.findIndex(n => n.id === id);
    if (index !== -1) {
      notes[index].likes += 1;
      localStorage.setItem(DB_KEYS.NOTES, JSON.stringify(notes));
      return notes[index].likes;
    }
    return 0;
  },

  rateNote(id, ratingScore) {
    const notes = this.getNotes();
    const index = notes.findIndex(n => n.id === id);
    if (index !== -1) {
      const n = notes[index];
      const totalScore = (n.rating * n.ratingCount) + ratingScore;
      n.ratingCount += 1;
      n.rating = parseFloat((totalScore / n.ratingCount).toFixed(1));
      notes[index] = n;
      localStorage.setItem(DB_KEYS.NOTES, JSON.stringify(notes));
      return n.rating;
    }
    return 0;
  },

  deleteNote(id) {
    let notes = this.getNotes();
    notes = notes.filter(n => n.id !== id);
    localStorage.setItem(DB_KEYS.NOTES, JSON.stringify(notes));
    return true;
  },

  // --- 채팅 ---
  getChats() {
    return JSON.parse(localStorage.getItem(DB_KEYS.CHATS)) || [];
  },

  getChatsForUser(userId) {
    return this.getChats().filter(c => c.buyerId === userId || c.sellerId === userId);
  },

  getChatRoom(bookId, buyerId) {
    const chats = this.getChats();
    return chats.find(c => c.bookId === bookId && c.buyerId === buyerId);
  },

  createChatRoom(book, buyer) {
    const chats = this.getChats();
    // 이미 동일한 도서에 대해 채팅방이 존재하는지 체크
    let room = this.getChatRoom(book.id, buyer.studentId);
    if (!room) {
      room = {
        id: `chat_${book.id}_buyer_${buyer.studentId}`,
        bookId: book.id,
        bookTitle: book.title,
        buyerId: buyer.studentId,
        buyerName: buyer.name,
        sellerId: book.sellerId,
        sellerName: book.sellerName,
        messages: []
      };
      chats.push(room);
      localStorage.setItem(DB_KEYS.CHATS, JSON.stringify(chats));
    }
    return room;
  },

  addMessageToChat(roomId, senderId, senderName, text) {
    const chats = this.getChats();
    const index = chats.findIndex(c => c.id === roomId);
    if (index !== -1) {
      const msg = {
        senderId,
        senderName,
        text,
        timestamp: new Date().toISOString()
      };
      chats[index].messages.push(msg);
      localStorage.setItem(DB_KEYS.CHATS, JSON.stringify(chats));
      return msg;
    }
    return null;
  }
};
