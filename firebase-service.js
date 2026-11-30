/* ==========================================================================
   SERVIÇO FIREBASE (AUTHENTICATION + FIRESTORE) — DOSSIÊ ARCANO CoC 7e
   ========================================================================== */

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

const firebaseConfig = {
  apiKey: "AIzaSyDaQMUHIdLe8ObR6kWGD4PF6GLrMDQopSo",
  authDomain: "coc7e-fichas-rpg.firebaseapp.com",
  projectId: "coc7e-fichas-rpg",
  storageBucket: "coc7e-fichas-rpg.firebasestorage.app",
  messagingSenderId: "613972243492",
  appId: "1:613972243492:web:6e8ac74349fb7fa87894b1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
let unsubscribeCampaigns = null;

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

window.FirebaseService = {
  async loginGoogle() {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  },

  async loginEmail(email, password) {
    await signInWithEmailAndPassword(auth, email, password);
  },

  async registerEmail(email, password) {
    await createUserWithEmailAndPassword(auth, email, password);
  },

  async logout() {
    await signOut(auth);
    App.closeModal();
  },

  async loadUserData(uid) {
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
    const ref = doc(db, "users", uid);
    await setDoc(ref, {
      ...payload,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  },

  subscribeUserCampaigns(uid) {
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
    await setDoc(doc(db, "campaigns", campaign.id), campaign, { merge: true });
  },

  async deleteCampaign(campaignId) {
    await deleteDoc(doc(db, "campaigns", campaignId));
  },

  async getCampaignById(campaignId) {
    const snap = await getDoc(doc(db, "campaigns", campaignId));
    return snap.exists() ? snap.data() : null;
  },

  async joinCampaignWithInvestigator(campaignId, user, investigator) {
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
