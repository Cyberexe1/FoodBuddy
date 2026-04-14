import {
  doc, setDoc, getDoc, updateDoc,
  collection, addDoc, getDocs, deleteDoc,
  query, where, orderBy, limit,
  serverTimestamp,
} from "firebase/firestore"
import { db } from "./firebase"

// ─── Users ───────────────────────────────────────────────
export const saveUserProfile = (userId, data) =>
  setDoc(doc(db, "users", userId), { ...data, updatedAt: serverTimestamp() }, { merge: true })

export const getUserProfile = async (userId) => {
  const snap = await getDoc(doc(db, "users", userId))
  return snap.exists() ? snap.data() : null
}

// ─── Food Logs ────────────────────────────────────────────
export const addFoodLog = (userId, entry) =>
  addDoc(collection(db, "foodLogs"), {
    userId,
    ...entry,
    timestamp: serverTimestamp(),
  })

export const getTodayLogs = async (userId) => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date()
  end.setHours(23, 59, 59, 999)
  const q = query(
    collection(db, "foodLogs"),
    where("userId", "==", userId),
    orderBy("timestamp", "desc")
  )
  const snap = await getDocs(q)
  // Filter today client-side to avoid needing a composite index
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(d => {
      if (!d.timestamp) return true
      const t = d.timestamp.toDate ? d.timestamp.toDate() : new Date(d.timestamp)
      return t >= start && t <= end
    })
}

export const deleteFoodLog = (logId) =>
  deleteDoc(doc(db, "foodLogs", logId))

// ─── Recommendations ──────────────────────────────────────
export const saveRecommendation = (userId, data) =>
  setDoc(doc(db, "recommendations", userId), {
    ...data,
    generatedAt: serverTimestamp(),
  })

export const getRecommendation = async (userId) => {
  const snap = await getDoc(doc(db, "recommendations", userId))
  return snap.exists() ? snap.data() : null
}

// ─── Chat History ─────────────────────────────────────────
export const saveChatMessage = (userId, message) =>
  addDoc(collection(db, "chats", userId, "messages"), {
    ...message,
    timestamp: serverTimestamp(),
  })

export const getChatHistory = async (userId) => {
  const q = query(
    collection(db, "chats", userId, "messages"),
    orderBy("timestamp", "asc"),
    limit(50)
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}
