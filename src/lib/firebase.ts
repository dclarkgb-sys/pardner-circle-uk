import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail 
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  addDoc, 
  orderBy, 
  onSnapshot,
  deleteDoc,
  getDocFromServer
} from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  projectId: "pardner-circle-uk-503715",
  appId: "1:963533725678:web:37b42dc8f55152c98e38ff",
  apiKey: "AIzaSyBWfAj60jCHxS4Axbml_EkYmCW4FxcRs8I",
  authDomain: "pardner-circle-uk-503715.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-pardnercircleuk-e337a029-09fd-47a6-8110-5ca6c83641d2",
  storageBucket: "pardner-circle-uk-503715.firebasestorage.app",
  messagingSenderId: "963533725678",
  measurementId: "",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(app);
export const functions = getFunctions(app);
export const googleProvider = new GoogleAuthProvider();

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

export {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  query,
  where,
  addDoc,
  orderBy,
  onSnapshot,
  deleteDoc
};

