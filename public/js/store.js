// Veri katmanı: Firebase (gerçek) veya localStorage (demo).
// Her kullanıcının verisi users/{uid}/... altında durur; güvenlik kuralları
// (firestore.rules) başka birinin bu verilere erişmesini engeller.
import { firebaseConfig } from './firebase-config.js';

export const DEMO = !firebaseConfig.apiKey || firebaseConfig.apiKey === 'BURAYA';
const COLS = ['lists', 'tasks', 'rules', 'journal'];
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

export async function initStore() {
  return DEMO ? createLocal() : createFirebase();
}

/* ---------- DEMO: tarayıcıda localStorage ---------- */
function createLocal() {
  const KEY = 'bestie-demo';
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
  if (!db) db = { user: null, data: { lists: {}, tasks: {}, rules: {}, journal: {} } };
  let authCb = null, dataCb = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
  const snapshot = () => Object.fromEntries(COLS.map(c => [c, Object.entries(db.data[c]).map(([id, v]) => ({ id, ...v }))]));
  const emit = () => dataCb && dataCb(snapshot());
  const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const fakeAuth = async (email, pw) => {
    if (!email || !pw) throw { code: 'auth/missing' };
    db.user = { uid: 'demo', email }; save(); authCb && authCb(db.user);
  };
  return {
    demo: true,
    onAuth(cb) { authCb = cb; cb(db.user); },
    login: fakeAuth,
    register: fakeAuth,
    async resetPassword() {},
    async logout() { db.user = null; save(); authCb && authCb(null); },
    subscribe(_uid, cb) { dataCb = cb; emit(); return () => { dataCb = null; }; },
    add(col, data) { const id = newId(); db.data[col][id] = data; save(); emit(); return id; },
    set(col, id, data) { db.data[col][id] = data; save(); emit(); },
    update(col, id, patch) { if (!db.data[col][id]) return; db.data[col][id] = { ...db.data[col][id], ...patch }; save(); emit(); },
    remove(col, id) { delete db.data[col][id]; save(); emit(); },
  };
}

/* ---------- GERÇEK: Firebase Auth + Firestore ---------- */
async function createFirebase() {
  const [appMod, authMod, fs] = await Promise.all([
    import(FB + 'firebase-app.js'),
    import(FB + 'firebase-auth.js'),
    import(FB + 'firebase-firestore.js'),
  ]);
  const app = appMod.initializeApp(firebaseConfig);
  const auth = authMod.getAuth(app);
  let db;
  try {
    // Çevrimdışı çalışma: veriler cihazda da önbelleğe alınır, bağlantı gelince eşitlenir.
    db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
  } catch {
    db = fs.getFirestore(app);
  }
  let uid = null;
  const col = c => fs.collection(db, 'users', uid, c);
  const ref = (c, id) => fs.doc(db, 'users', uid, c, id);
  const fail = e => console.error('[Bestie]', e);

  return {
    demo: false,
    onAuth(cb) {
      authMod.onAuthStateChanged(auth, u => { uid = u ? u.uid : null; cb(u ? { uid: u.uid, email: u.email } : null); });
    },
    async login(e, p) { const c = await authMod.signInWithEmailAndPassword(auth, e, p); uid = c.user.uid; },
    async register(e, p) { const c = await authMod.createUserWithEmailAndPassword(auth, e, p); uid = c.user.uid; },
    resetPassword: e => authMod.sendPasswordResetEmail(auth, e),
    logout: () => authMod.signOut(auth),
    subscribe(userId, cb) {
      uid = userId;
      const state = { lists: [], tasks: [], rules: [], journal: [] };
      const ready = new Set();
      const unsubs = COLS.map(c => fs.onSnapshot(col(c), snap => {
        state[c] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        ready.add(c);
        if (ready.size === COLS.length) cb({ ...state });
      }, fail));
      return () => unsubs.forEach(u => u());
    },
    // Yazma işlemleri beklenmez: ekran anında güncellenir, sunucuya arkada gider.
    add(c, data) { const r = fs.doc(col(c)); fs.setDoc(r, data).catch(fail); return r.id; },
    set(c, id, data) { fs.setDoc(ref(c, id), data).catch(fail); },
    update(c, id, patch) { fs.updateDoc(ref(c, id), patch).catch(fail); },
    remove(c, id) { fs.deleteDoc(ref(c, id)).catch(fail); },
  };
}
