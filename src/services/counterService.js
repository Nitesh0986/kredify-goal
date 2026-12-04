import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  onSnapshot,
} from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured } from '../config/firebaseConfig';

const LOCAL_VISITS_KEY = 'gsa_certify_total_visits';
const LOCAL_CERTS_KEY = 'gsa_certify_total_generated';
const LOCAL_RECORDS_KEY = 'gsa_certify_issued_records';
const SESSION_VISIT_KEY = 'gsa_certify_session_counted';
const COUNTER_RESET_KEY = 'gsa_certify_real_counts_v2';

let db = null;
if (isFirebaseConfigured) {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch {
    db = null;
  }
}

function ensureRealZeroBaseline() {
  if (!localStorage.getItem(COUNTER_RESET_KEY)) {
    localStorage.setItem(LOCAL_VISITS_KEY, '0');
    localStorage.setItem(LOCAL_CERTS_KEY, '0');
    localStorage.setItem(COUNTER_RESET_KEY, '1');
    sessionStorage.removeItem(SESSION_VISIT_KEY);
  }
}

function getLocalCounters() {
  ensureRealZeroBaseline();
  return {
    totalVisits: Number(localStorage.getItem(LOCAL_VISITS_KEY) || 0),
    totalGenerated: Number(localStorage.getItem(LOCAL_CERTS_KEY) || 0),
  };
}

export function subscribeCounters(callback) {
  if (db) {
    const statsRef = doc(db, 'gsa_certify', 'stats');
    return onSnapshot(
      statsRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          callback({
            totalVisits: Number(d.totalVisits || 0),
            totalGenerated: Number(d.totalGenerated || 0),
            mode: 'firebase',
          });
        }
      },
      () => {
        callback({ ...getLocalCounters(), mode: 'localStorage' });
      }
    );
  }

  callback({ ...getLocalCounters(), mode: 'localStorage' });
  const onUpdate = () => callback({ ...getLocalCounters(), mode: 'localStorage' });
  window.addEventListener('storage', onUpdate);
  window.addEventListener('gsa_counter_updated', onUpdate);
  return () => {
    window.removeEventListener('storage', onUpdate);
    window.removeEventListener('gsa_counter_updated', onUpdate);
  };
}

export async function trackVisitOnce() {
  ensureRealZeroBaseline();
  if (sessionStorage.getItem(SESSION_VISIT_KEY)) {
    return getLocalCounters();
  }
  sessionStorage.setItem(SESSION_VISIT_KEY, '1');

  const local = getLocalCounters();
  const nextVisits = local.totalVisits + 1;
  localStorage.setItem(LOCAL_VISITS_KEY, String(nextVisits));
  window.dispatchEvent(new Event('gsa_counter_updated'));

  if (db) {
    try {
      const statsRef = doc(db, 'gsa_certify', 'stats');
      await setDoc(statsRef, { totalVisits: increment(1) }, { merge: true });
    } catch {
      // keep local fallback
    }
  }

  return { totalVisits: nextVisits, totalGenerated: local.totalGenerated };
}

export async function recordCertificateGeneration(record) {
  return recordBulkGenerationCount(1, record);
}

export async function recordBulkGenerationCount(count = 1, sampleRecord = null) {
  const qty = Math.max(1, Number(count) || 1);
  const local = getLocalCounters();
  const nextGen = local.totalGenerated + qty;
  localStorage.setItem(LOCAL_CERTS_KEY, String(nextGen));
  window.dispatchEvent(new Event('gsa_counter_updated'));

  if (sampleRecord && sampleRecord.credentialId) {
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_RECORDS_KEY) || '{}');
      existing[sampleRecord.credentialId] = sampleRecord;
      localStorage.setItem(LOCAL_RECORDS_KEY, JSON.stringify(existing));
    } catch {}
  }

  if (db) {
    try {
      const statsRef = doc(db, 'gsa_certify', 'stats');
      await setDoc(statsRef, { totalGenerated: increment(qty) }, { merge: true });
      if (sampleRecord && sampleRecord.credentialId) {
        const certRef = doc(db, 'gsa_certify_records', sampleRecord.credentialId);
        await setDoc(certRef, { ...sampleRecord, createdAt: new Date().toISOString() });
      }
    } catch {
      // keep local fallback
    }
  }

  return { totalVisits: local.totalVisits, totalGenerated: nextGen };
}

export async function verifyCredentialRecord(credentialId) {
  const cleanId = String(credentialId || '').trim().toUpperCase();
  if (!cleanId) return null;

  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_RECORDS_KEY) || '{}');
    if (existing[cleanId]) return existing[cleanId];
  } catch {}

  if (db) {
    try {
      const certRef = doc(db, 'gsa_certify_records', cleanId);
      const snap = await getDoc(certRef);
      if (snap.exists()) return snap.data();
    } catch {}
  }

  return null;
}
