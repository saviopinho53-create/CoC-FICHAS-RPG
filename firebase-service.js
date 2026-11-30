/* ==========================================================================
   SERVIÇO FIREBASE (AUTHENTICATION + FIRESTORE) — DOSSIÊ ARCANO CoC 7e
   Cole abaixo o objeto firebaseConfig gerado no console do seu projeto Firebase.
   ========================================================================== */
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDaQMUHIdLe8ObR6kWGD4PF6GLrMDQopSo",
  authDomain: "coc7e-fichas-rpg.firebaseapp.com",
  projectId: "coc7e-fichas-rpg",
  storageBucket: "coc7e-fichas-rpg.firebasestorage.app",
  messagingSenderId: "613972243492",
  appId: "1:613972243492:web:6e8ac74349fb7fa87894b1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// SUBSTITUA PELAS CHAVES DO SEU PROJETO FIREBASE:
const firebaseConfig = {
  apiKey: "COLE_SUA_API_KEY_AQUI",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_PROJETO.firebasestorage.app",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
};

let app = null;
let auth = null;
let db = null;
let unsubscribeCampaigns = null;

if (firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("COLE_")) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  onAuthStateChanged(auth, (user) => {
    if (user) {
      App.onAuthChanged({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || ""
      });
    } else {
      if (unsubscribeCampaigns) unsubscribeCampaigns();
      App.onAuthChanged(null);
    }
  });
} else {
  console.warn("FirebaseService: Preencha o firebaseConfig em firebase-service.js para ativar login e sincronização.");
}

window.FirebaseService = {
  async loginGoogle() {
    if (!auth) throw new Error("Firebase não configurado.");
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  },

  async loginEmail(email, password) {
    if (!auth) throw new Error("Firebase não configurado.");
    await signInWithEmailAndPassword(auth, email, password);
  },

  async registerEmail(email, password) {
    if (!auth) throw new Error("Firebase não configurado.");
    await createUserWithEmailAndPassword(auth, email, password);
  },

  async logout() {
    if (!auth) return;
    await signOut(auth);
    App.closeModal();
  },

  async loadUserData(uid) {
    if (!db) return;
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      App.state.investigators = data.investigators || [];
      App.state.customMonsters = data.customMonsters || [];
      App.saveState(true); // atualiza cache local sem reenviar ao Firestore
      App.renderInvestigatorList();
      App.renderBestiary();
    } else if (App.state.investigators.length > 0) {
      // Se havia fichas criadas offline antes do login, sobe para a conta agora
      await this.saveUserData(uid, {
        investigators: App.state.investigators,
        customMonsters: App.state.customMonsters
      });
    }
  },

  async saveUserData(uid, payload) {
    if (!db) return;
    const ref = doc(db, "users", uid);
    await setDoc(ref, {
      ...payload,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  },

  subscribeUserCampaigns(uid) {
    if (!db) return;
    if (unsubscribeCampaigns) unsubscribeCampaigns();
    const q = query(collection(db, "campaigns"), where("memberUids", "array-contains", uid));
    unsubscribeCampaigns = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => list.push(docSnap.data()));
      App.state.campaigns = list;
      App.saveState(true);
      App.renderCampaignList();
    });
  },

  async saveCampaign(campaign) {
    if (!db) return;
    await setDoc(doc(db, "campaigns", campaign.id), campaign, { merge: true });
  },

  async deleteCampaign(campaignId) {
    if (!db) return;
    await deleteDoc(doc(db, "campaigns", campaignId));
  },

  async getCampaignById(campaignId) {
    if (!db) return null;
    const snap = await getDoc(doc(db, "campaigns", campaignId));
    return snap.exists() ? snap.data() : null;
  },

  async joinCampaignWithInvestigator(campaignId, user, investigator) {
    if (!db) return;
    const ref = doc(db, "campaigns", campaignId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;

    const camp = snap.data();
    const memberUids = Array.from(new Set([...(camp.memberUids || []), user.uid]));
    const roster = (camp.roster || []).filter(r => r.ownerUid !== user.uid);
    roster.push({
      investigatorId: investigator.id,
      ownerUid: user.uid,
      ownerEmail: user.email,
      snapshot: investigator
    });

    await setDoc(ref, { memberUids, roster }, { merge: true });
  },

  async updateRosterSnapshot(campaignId, ownerUid, investigator) {
    if (!db) return;
    const ref = doc(db, "campaigns", campaignId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;

    const camp = snap.data();
    const roster = (camp.roster || []).map(r => {
      if (r.ownerUid === ownerUid && r.investigatorId === investigator.id) {
        return { ...r, snapshot: investigator };
      }
      return r;
    });

    await setDoc(ref, { roster }, { merge: true });
  }
};
