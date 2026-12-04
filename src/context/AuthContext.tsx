import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import { UserPrivateInfo, UserPublicProfile } from '../types/pawpal';
import { clampString, getEntityMaxLength } from '../utils/validation';

interface AuthContextValue {
  user: User | null;
  profile: UserPublicProfile | null;
  privateInfo: UserPrivateInfo | null;
  isAdmin: boolean;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  updatePrivateInfo: (data: {
    displayName?: string;
    phone: string;
    address: string;
    occupation: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserPublicProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setPrivateInfo(null);
        setIsAdminDoc(false);
        setAuthReady(true);
        return;
      }

      const isBootstrapAdmin =
        firebaseUser.email === ADMIN_BOOTSTRAP_EMAIL && firebaseUser.emailVerified;

      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          const displayName = clampString(
            firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Pengguna PAWPAL',
            getEntityMaxLength('UserPublicProfile', 'displayName', 100),
          );
          const photoUrl = clampString(
            firebaseUser.photoURL || '',
            getEntityMaxLength('UserPublicProfile', 'photoUrl', 500),
          );
          const payload: Record<string, unknown> = {
            uid: firebaseUser.uid,
            displayName,
            role: isBootstrapAdmin ? 'admin' : 'user',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (photoUrl) {
            payload.photoUrl = photoUrl;
          }
          await setDoc(userRef, payload);
        }

        const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');
        const privateSnap = await getDoc(privateRef);
        if (!privateSnap.exists() && firebaseUser.email) {
          await setDoc(privateRef, {
            uid: firebaseUser.uid,
            email: clampString(
              firebaseUser.email,
              getEntityMaxLength('UserPrivateInfo', 'email', 150),
            ),
            updatedAt: serverTimestamp(),
          });
        }

        if (isBootstrapAdmin) {
          const adminRef = doc(db, 'admins', firebaseUser.uid);
          const adminSnap = await getDoc(adminRef);
          if (!adminSnap.exists()) {
            await setDoc(adminRef, {
              uid: firebaseUser.uid,
              email: clampString(
                firebaseUser.email || ADMIN_BOOTSTRAP_EMAIL,
                getEntityMaxLength('AdminRecord', 'email', 150),
              ),
              grantedAt: serverTimestamp(),
            });
          }
        }
      } catch (err) {
        console.error('Auth profile sync error:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;

    const userPath = `users/${user.uid}`;
    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserPublicProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, userPath),
    );

    const privatePath = `users/${user.uid}/private/info`;
    const unsubPrivate = onSnapshot(
      doc(db, 'users', user.uid, 'private', 'info'),
      (snap) => {
        if (snap.exists()) {
          setPrivateInfo(snap.data() as UserPrivateInfo);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, privatePath),
    );

    const adminPath = `admins/${user.uid}`;
    const unsubAdmin = onSnapshot(
      doc(db, 'admins', user.uid),
      (snap) => {
        setIsAdminDoc(snap.exists());
      },
      (err) => handleFirestoreError(err, OperationType.GET, adminPath),
    );

    return () => {
      unsubProfile();
      unsubPrivate();
      unsubAdmin();
    };
  }, [authReady, user]);

  const loginWithGoogle = useCallback(async (): Promise<boolean> => {
    const popupPromise = signInWithPopup(auth, googleProvider);
    setAuthError(null);
    setAuthLoading(true);
    try {
      await popupPromise;
      return true;
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const rawMsg = err instanceof Error ? err.message : '';

      let message = 'Gagal masuk dengan Google. Pastikan pop-up diizinkan di browser Anda.';
      if (code === 'auth/popup-blocked' || rawMsg.includes('popup-blocked')) {
        message =
          'Pop-up login diblokir oleh browser atau pratinjau. Izinkan pop-up untuk situs ini di pengaturan browser Anda, lalu coba klik masuk lagi.';
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        rawMsg.includes('popup-closed-by-user')
      ) {
        message = 'Jendela login ditutup sebelum selesai. Silakan coba lagi.';
      }
      setAuthError(message);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const updatePrivateInfo = useCallback(
    async (data: {
      displayName?: string;
      phone: string;
      address: string;
      occupation: string;
    }) => {
      if (!user) throw new Error('Anda harus masuk terlebih dahulu.');

      if (data.displayName && data.displayName.trim()) {
        const userPath = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: clampString(
              data.displayName,
              getEntityMaxLength('UserPublicProfile', 'displayName', 100),
            ),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, userPath);
        }
      }

      const privatePath = `users/${user.uid}/private/info`;
      try {
        await setDoc(
          doc(db, 'users', user.uid, 'private', 'info'),
          {
            uid: user.uid,
            email: clampString(
              user.email || '',
              getEntityMaxLength('UserPrivateInfo', 'email', 150),
            ),
            phone: clampString(data.phone, getEntityMaxLength('UserPrivateInfo', 'phone', 30)),
            address: clampString(
              data.address,
              getEntityMaxLength('UserPrivateInfo', 'address', 300),
            ),
            occupation: clampString(
              data.occupation,
              getEntityMaxLength('UserPrivateInfo', 'occupation', 100),
            ),
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, privatePath);
      }
    },
    [user],
  );

  const isAdmin = Boolean(
    user &&
      ((user.email === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified) ||
        isAdminDoc ||
        profile?.role === 'admin'),
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        privateInfo,
        isAdmin,
        authReady,
        authLoading,
        authError,
        loginWithGoogle,
        logout,
        updatePrivateInfo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
