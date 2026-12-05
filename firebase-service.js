/* ==========================================================================
   SERVIÇO FIREBASE (AUTHENTICATION + FIRESTORE) — DOSSIÊ ARCANO CoC 7e
   Configurado para o projeto: coc7e-fichas-rpg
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
  getDocs,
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
    const metaRef = doc(db, "users", uid);
    const invColRef = collection(db, "users", uid, "investigators");

    const [metaSnap, invSnap] = await Promise.all([getDoc(metaRef), getDocs(invColRef)]);
    const metaData = metaSnap.exists() ? metaSnap.data() : {};

    let cloudInvestigators = [];
    invSnap.forEach((d) => cloudInvestigators.push(d.data()));

    // Migração automática transparente do formato legado (array único em users/{uid})
    if (cloudInvestigators.length === 0 && Array.isArray(metaData.investigators) && metaData.investigators.length > 0) {
      cloudInvestigators = metaData.investigators;
      await Promise.all(
        cloudInvestigators.map((inv) =>
          setDoc(doc(db, "users", uid, "investigators", inv.id), inv, { merge: true })
        )
      );
    }

    if (cloudInvestigators.length > 0 || metaSnap.exists()) {
      // Mescla com fichas locais criadas offline que ainda não estão na nuvem
      const localOnly = (App.state.investigators || []).filter(
        (loc) => !cloudInvestigators.some((c) => c.id === loc.id)
      );
      if (localOnly.length > 0) {
        await Promise.all(
          localOnly.map((inv) =>
            setDoc(doc(db, "users", uid, "investigators", inv.id), inv, { merge: true })
          )
        );
      }

      App.state.investigators = [...localOnly, ...cloudInvestigators];
      App.state.customMonsters = metaData.customMonsters || App.state.customMonsters || [];
      App.saveState(true);
      App.renderInvestigatorList();
      App.renderBestiary();
    } else if (App.state.investigators.length > 0 || App.state.customMonsters.length > 0) {
      await Promise.all([
        ...App.state.investigators.map((inv) => this.saveInvestigator(uid, inv)),
        this.saveUserMeta(uid, { customMonsters: App.state.customMonsters })
      ]);
    }
  },

  async saveInvestigator(uid, investigator) {
    if (!uid || !investigator?.id) return;
    const ref = doc(db, "users", uid, "investigators", investigator.id);
    await setDoc(ref, {
      ...investigator,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  },

  async deleteInvestigator(uid, investigatorId) {
    if (!uid || !investigatorId) return;
    await deleteDoc(doc(db, "users", uid, "investigators", investigatorId));
  },

  async saveUserMeta(uid, payload) {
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
      App.onCampaignsSnapshot(list);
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
    // Permite múltiplos investigadores por jogador; atualiza apenas se o mesmo investigadorId já estiver na mesa
    const roster = (camp.roster || []).filter((r) => r.investigatorId !== investigator.id);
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
    const roster = (camp.roster || []).map((r) => {
      if (r.ownerUid === ownerUid && r.investigatorId === investigator.id) {
        return { ...r, snapshot: investigator };
      }
      return r;
    });

    await setDoc(ref, { roster }, { merge: true });
  }
};
