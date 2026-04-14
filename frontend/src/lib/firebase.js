import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getAnalytics, isSupported } from "firebase/analytics"

const firebaseConfig = {
  apiKey: "AIzaSyCL91NEi1up3V9j1yLH518mD8tUGb1f-xI",
  authDomain: "foodbuddy-e3a77.firebaseapp.com",
  projectId: "foodbuddy-e3a77",
  storageBucket: "foodbuddy-e3a77.firebasestorage.app",
  messagingSenderId: "890202948516",
  appId: "1:890202948516:web:b7505e41cfaff5ee2cb731",
  measurementId: "G-1S9VJ1D7T3",
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const analytics = isSupported().then(yes => yes ? getAnalytics(app) : null)
