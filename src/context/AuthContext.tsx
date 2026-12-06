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
  sendEmailVerification,
  reload,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  activeRole: UserRole;
  isSuperAdmin: boolean;
  emailVerified: boolean;
  switchRole: (role: UserRole) => void;
  login: (email: string, pass: string) => Promise<void>;
  signup: (
    email: string,
    pass: string,
    metaOrFirstName?: string | { firstName?: string; lastName?: string; phone?: string; role?: UserRole },
    lastName?: string,
    role?: UserRole
  ) => Promise<void>;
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
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateProfileData: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeRole, setActiveRole] = useState<UserRole>('Guest');
  const [emailVerified, setEmailVerified] = useState<boolean>(false);

  const isSuperAdmin = userProfile?.role === 'superadmin' || userProfile?.role === 'Platform Administrator';

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      setCurrentUser(firebaseUser);
      setEmailVerified(Boolean(firebaseUser?.emailVerified));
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
              setEmailVerified(false);
              setLoading(false);
              return;
            }
            if (firebaseUser.emailVerified && !data.verified) {
              try {
                await updateDoc(userRef, {
                  verified: true,
                  updatedAt: new Date().toISOString()
                });
                data.verified = true;
              } catch (syncErr) {
                console.warn('Could not sync emailVerified flag to profile:', syncErr);
              }
            }
            setUserProfile(data);
            setActiveRole(data.role || 'Member');
          } else {
            // New user profile creation from verified auth credentials
            const newProfile: UserProfile = {
              userId: firebaseUser.uid,
              firstName: firebaseUser.displayName?.split(' ')[0] || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Member'),
              lastName: firebaseUser.displayName?.split(' ').slice(1).join(' ') || '',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL || undefined,
              role: 'Member',
              status: 'active',
              verified: Boolean(firebaseUser.emailVerified),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            try {
              await setDoc(userRef, newProfile);
            } catch (err) {
              console.warn('Firestore user profile write error:', err);
            }
            setUserProfile(newProfile);
            setActiveRole('Member');
          }
        } catch (err) {
          console.warn('Firestore user fetch error:', err);
          const basicProfile: UserProfile = {
            userId: firebaseUser.uid,
            firstName: firebaseUser.displayName?.split(' ')[0] || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Member'),
            lastName: firebaseUser.displayName?.split(' ').slice(1).join(' ') || '',
            email: firebaseUser.email || '',
            role: 'Member',
            status: 'active',
            verified: Boolean(firebaseUser.emailVerified),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          setUserProfile(basicProfile);
          setActiveRole('Member');
        }
      } else {
        setUserProfile(null);
        setActiveRole('Guest');
        setEmailVerified(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const switchRole = (role: UserRole) => {
    // Only allow switching to roles the user actually has
    if (userProfile && (userProfile.role === role || isSuperAdmin)) {
      setActiveRole(role);
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), pass);
    } catch (err: any) {
      setLoading(false);
      throw err;
    }
  };

  const signupWithEmail = async (
    email: string, 
    pass: string, 
    metaOrFirstName?: string | { firstName?: string; lastName?: string; phone?: string; role?: UserRole }, 
    lastNameParam?: string, 
    _roleParam?: UserRole
  ) => {
    setLoading(true);

    let firstName = 'Member';
    let lastName = '';
    let phone: string | undefined = undefined;
    // Public registration always provisions standard Member role (enforced by Firestore rules)
    const role: UserRole = 'Member';

    if (typeof metaOrFirstName === 'object' && metaOrFirstName !== null) {
      firstName = metaOrFirstName.firstName || firstName;
      lastName = metaOrFirstName.lastName || lastName;
      phone = metaOrFirstName.phone;
    } else if (typeof metaOrFirstName === 'string') {
      firstName = metaOrFirstName;
      lastName = lastNameParam || '';
    }

    try {
      const res = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      try {
        await sendEmailVerification(res.user);
      } catch (verifyErr) {
        console.warn('Could not send initial verification email:', verifyErr);
      }

      const newProfile: UserProfile = {
        userId: res.user.uid,
        firstName,
        lastName,
        ...(phone ? { phone } : {}),
        email: email.trim(),
        role,
        status: 'active',
        verified: Boolean(res.user.emailVerified),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      try {
        await setDoc(doc(db, 'users', res.user.uid), newProfile);
      } catch (e) {
        console.warn('Failed to save profile to Firestore:', e);
      }
      setUserProfile(newProfile);
      setActiveRole(role);
      setEmailVerified(Boolean(res.user.emailVerified));
    } catch (err: any) {
      setLoading(false);
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setLoading(false);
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
    setEmailVerified(false);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) {
      throw new Error('You must be signed in to request a verification email.');
    }
    await sendEmailVerification(auth.currentUser);
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    const verifiedNow = Boolean(auth.currentUser.emailVerified);
    setEmailVerified(verifiedNow);
    if (verifiedNow && userProfile && !userProfile.verified) {
      await updateProfileData({ verified: true });
    }
    return verifiedNow;
  };

  const updateProfileData = async (updates: Partial<UserProfile>) => {
    if (!userProfile) return;
    const updated = { ...userProfile, ...updates, updatedAt: new Date().toISOString() };
    setUserProfile(updated);
    if (currentUser) {
      try {
        await updateDoc(doc(db, 'users', currentUser.uid), updates);
      } catch (err) {
        console.warn('Profile update Firestore error:', err);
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
        emailVerified,
        switchRole,
        login: loginWithEmail,
        signup: signupWithEmail,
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
        resendVerificationEmail,
        refreshVerificationStatus,
        updateProfile: updateProfileData,
        updateProfileData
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
