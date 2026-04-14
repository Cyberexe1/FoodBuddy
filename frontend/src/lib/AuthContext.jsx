import { createContext, useContext, useEffect, useState } from "react"
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth"
import { auth } from "./firebase"
import { saveUserProfile } from "./storage"

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u ?? null))
    return unsub
  }, [])

  const loginEmail = (email, password) =>
    signInWithEmailAndPassword(auth, email, password)

  const signupEmail = async (email, password, name = '') => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    // Save initial profile to localStorage (not Firestore)
    saveUserProfile(cred.user.uid, {
      email,
      name,
      createdAt: new Date().toISOString(),
    })
    return cred
  }

  const logout = () => signOut(auth)

  return (
    <AuthContext.Provider value={{ user, loginEmail, signupEmail, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
