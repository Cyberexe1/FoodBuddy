const k = (uid, name) => `nutriai_${uid}_${name}`

export function saveUserProfile(userId, data) {
  const existing = getUserProfile(userId) || {}
  localStorage.setItem(k(userId, "profile"), JSON.stringify({ ...existing, ...data }))
}

export function getUserProfile(userId) {
  const raw = localStorage.getItem(k(userId, "profile"))
  return raw ? JSON.parse(raw) : null
}

export function addFoodLog(userId, entry) {
  const logs = _getAllLogs(userId)
  const newLog = { id: Date.now().toString(), ...entry, timestamp: new Date().toISOString() }
  localStorage.setItem(k(userId, "foodLogs"), JSON.stringify([newLog, ...logs]))
  return newLog
}

function _getAllLogs(userId) {
  const raw = localStorage.getItem(k(userId, "foodLogs"))
  return raw ? JSON.parse(raw) : []
}

export function getTodayLogs(userId) {
  const start = new Date(); start.setHours(0, 0, 0, 0)
  const end = new Date(); end.setHours(23, 59, 59, 999)
  return _getAllLogs(userId).filter(l => {
    const t = new Date(l.timestamp)
    return t >= start && t <= end
  })
}

export function deleteFoodLog(userId, logId) {
  const logs = _getAllLogs(userId).filter(l => l.id !== logId)
  localStorage.setItem(k(userId, "foodLogs"), JSON.stringify(logs))
}

export function saveRecommendation(userId, data) {
  localStorage.setItem(k(userId, "recommendations"), JSON.stringify({ ...data, generatedAt: new Date().toISOString() }))
}

export function getRecommendation(userId) {
  const raw = localStorage.getItem(k(userId, "recommendations"))
  return raw ? JSON.parse(raw) : null
}

export function saveChatMessage(userId, message) {
  const history = getChatHistory(userId)
  history.push({ ...message, timestamp: new Date().toISOString() })
  localStorage.setItem(k(userId, "chats"), JSON.stringify(history.slice(-100)))
}

export function getChatHistory(userId) {
  const raw = localStorage.getItem(k(userId, "chats"))
  return raw ? JSON.parse(raw) : []
}
