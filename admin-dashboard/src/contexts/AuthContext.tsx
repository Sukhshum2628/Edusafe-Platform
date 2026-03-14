import { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  type User
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch additional user info from Firestore (role, etc.)
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            if (userData?.role !== 'admin') {
              console.warn('[Auth] Non-admin user detected during session restore:', userData?.role);
              await signOut(auth);
              setUser(null);
            } else {
              setUser({ ...firebaseUser, ...userData });
            }
          } else {
            // No profile found, force logout as a safety measure for admin dashboard
            console.error('[Auth] Admin profile missing for user:', firebaseUser.uid);
            await signOut(auth);
            setUser(null);
          }
        } catch (err) {
          console.error('[Auth] Profile fetch failed during session restore:', err);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    try {
      console.log('[Auth] Attempting login for:', email);
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log('[Auth] Firebase Auth success, fetching user doc:', result.user.uid);
      
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      if (!userDoc.exists()) {
        console.error('[Auth] User document not found in Firestore for UID:', result.user.uid);
        await signOut(auth);
        throw new Error('User profile not found in system. Please contact support.');
      }
      
      const userData = userDoc.data();
      console.log('[Auth] User metadata retrieved:', userData);

      if (userData?.role !== 'admin') {
        console.warn('[Auth] Non-admin access attempt:', userData?.role);
        await signOut(auth);
        throw new Error(`Access Denied: You are registered as a ${userData?.role}, not an Admin.`);
      }
      
      const sessionUser = { ...result.user, ...userData, isGuest: false };
      setUser(sessionUser);
      console.log('[Auth] Admin session established successfully');
      return sessionUser;
    } catch (err: any) {
      console.error('[Auth] Login sequence failed:', err);
      throw err;
    }
  };

  const loginAsGuest = () => {
    console.log('[Auth] Establishing Guest Demo session...');
    const guestUser = {
      uid: 'guest-' + Math.random().toString(36).substr(2, 9),
      email: 'guest@edusafe-demo.com',
      displayName: 'Guest Recruiter',
      role: 'admin',
      isGuest: true,
      lastLogin: new Date().toISOString()
    };
    setUser(guestUser);
    return guestUser;
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const value = {
    user,
    login,
    loginAsGuest,
    logout,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
