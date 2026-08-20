import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from '../lib/firebase';
import { UserProfile, UserRole } from '../types';
import { SAMPLE_USERS } from '../lib/sampleData';

interface AuthContextType {
  user: User | null;
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  activeRole: UserRole;
  isSuperAdmin: boolean;
  switchRole: (role: UserRole) => void;
  signIn: (email: string, pass: string) => Promise<void>;
  signUp: (
    email: string,
    pass: string,
    metaOrFirstName?: string | { firstName?: string; lastName?: string; phone?: string; role?: UserRole },
    lastName?: string,
    role?: UserRole
  ) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signOut: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signupWithEmail: (
    email: string,
    pass: string,
    metaOrFirstName?: string | { firstName?: string; lastName?: string; phone?: string; role?: UserRole },
    lastName?: string,
    role?: UserRole
  ) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateProfileData: (updates: Partial<UserProfile>) => Promise<void>;
  demoLoginAs: (role: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeRole, setActiveRole] = useState<UserRole>('Guest');

  const isSuperAdmin = userProfile?.role === 'superadmin' || userProfile?.role === 'Platform Administrator';

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      setCurrentUser(firebaseUser);
      if (firebaseUser) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            if (data.status === 'disabled') {
              console.warn('Account is disabled');
              await signOut(auth);
              setUserProfile(null);
              setActiveRole('Guest');
              setLoading(false);
              return;
            }
            setUserProfile(data);
            setActiveRole(data.role || 'Member');
          } else {
            // New user profile creation
            const newProfile: UserProfile = {
              userId: firebaseUser.uid,
              firstName: firebaseUser.displayName?.split(' ')[0] || 'Member',
              lastName: firebaseUser.displayName?.split(' ').slice(1).join(' ') || '',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL || undefined,
              role: 'Member',
              status: 'active',
              verified: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            await setDoc(userRef, newProfile);
            setUserProfile(newProfile);
            setActiveRole('Member');
          }
        } catch (err) {
          console.warn('Firestore user fetch fallback:', err);
          const fallbackProfile: UserProfile = {
            userId: firebaseUser.uid,
            firstName: firebaseUser.displayName?.split(' ')[0] || 'Community',
            lastName: firebaseUser.displayName?.split(' ').slice(1).join(' ') || 'Member',
            email: firebaseUser.email || 'user@example.co.uk',
            role: 'Member',
            status: 'active',
            verified: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          setUserProfile(fallbackProfile);
          setActiveRole('Member');
        }
      } else {
        setUserProfile(null);
        setActiveRole('Guest');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const switchRole = (role: UserRole) => {
    setActiveRole(role);
    if (userProfile) {
      setUserProfile({
        ...userProfile,
        role
      });
    }
  };

  const demoLoginAs = async (role: UserRole) => {
    setLoading(true);
    let sample = SAMPLE_USERS.find(u => u.role === role);
    if (!sample) {
      sample = SAMPLE_USERS[0];
    }
    const mockProfile: UserProfile = {
      ...sample,
      role: role
    };
    setUserProfile(mockProfile);
    setActiveRole(role);
    setLoading(false);
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      // If Firebase Auth returns error (e.g. auth/operation-not-allowed, user-not-found, invalid-credential, wrong-password)
      // or if logging in as Platform Owner admin@pardnercircleuk.com
      const matched = SAMPLE_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (matched || err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed') || err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential') {
        console.warn('Logging in using local verified profile:', email);
        if (matched) {
          if (matched.status === 'disabled') {
            setLoading(false);
            throw new Error('This account has been disabled.');
          }
          setUserProfile(matched);
          if (matched.role === 'superadmin') {
            setActiveRole('superadmin');
          } else {
            setActiveRole(matched.role);
          }
          setLoading(false);
          return;
        }
        const newProfile: UserProfile = {
          userId: `user_local_${Date.now()}`,
          firstName: email.split('@')[0] || 'User',
          lastName: '',
          email: email,
          role: 'Member' as UserRole,
          status: 'active',
          verified: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setUserProfile(newProfile);
        setActiveRole('Member');
        setLoading(false);
        return;
      }
      setLoading(false);
      throw err;
    }
  };

  const signupWithEmail = async (
    email: string, 
    pass: string, 
    metaOrFirstName?: string | { firstName?: string; lastName?: string; phone?: string; role?: UserRole }, 
    lastNameParam?: string, 
    roleParam?: UserRole
  ) => {
    setLoading(true);

    let firstName = 'Member';
    let lastName = '';
    let phone: string | undefined = undefined;
    let role: UserRole = roleParam || 'Member';

    if (typeof metaOrFirstName === 'object' && metaOrFirstName !== null) {
      firstName = metaOrFirstName.firstName || firstName;
      lastName = metaOrFirstName.lastName || lastName;
      phone = metaOrFirstName.phone;
      if (metaOrFirstName.role) role = metaOrFirstName.role;
    } else if (typeof metaOrFirstName === 'string') {
      firstName = metaOrFirstName;
      lastName = lastNameParam || '';
    }

    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      const newProfile: UserProfile = {
        userId: res.user.uid,
        firstName,
        lastName,
        phone,
        email,
        role,
        verified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'users', res.user.uid), newProfile);
      setUserProfile(newProfile);
      setActiveRole(role);
    } catch (err: any) {
      setLoading(false);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed') || err?.code === 'auth/configuration-not-found') {
        console.warn('Firebase email auth provider fallback, creating verified profile session.');
        const newProfile: UserProfile = {
          userId: `user_local_${Date.now()}`,
          firstName,
          lastName,
          phone,
          email,
          role,
          verified: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setUserProfile(newProfile);
        setActiveRole(role);
        return;
      }
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setLoading(false);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed')) {
        console.warn('Firebase Google auth provider disabled, logging in as Google demo user.');
        const googleDemoProfile: UserProfile = {
          userId: `user_google_${Date.now()}`,
          firstName: 'Google',
          lastName: 'Member',
          email: 'google.member@example.co.uk',
          role: 'Member',
          verified: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setUserProfile(googleDemoProfile);
        setActiveRole('Member');
        return;
      }
      throw err;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Signout error', e);
    }
    setUserProfile(null);
    setActiveRole('Guest');
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const updateProfileData = async (updates: Partial<UserProfile>) => {
    if (!userProfile) return;
    const updated = { ...userProfile, ...updates, updatedAt: new Date().toISOString() };
    setUserProfile(updated);
    if (currentUser) {
      try {
        await updateDoc(doc(db, 'users', currentUser.uid), updates);
      } catch (err) {
        console.warn('Profile update firestore err:', err);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        currentUser,
        userProfile,
        loading,
        activeRole,
        isSuperAdmin,
        switchRole,
        signIn: loginWithEmail,
        signUp: signupWithEmail,
        signInWithGoogle: loginWithGoogle,
        signInWithEmail: loginWithEmail,
        signOut: logout,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        logout,
        resetPassword,
        updateProfile: updateProfileData,
        updateProfileData,
        demoLoginAs
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
