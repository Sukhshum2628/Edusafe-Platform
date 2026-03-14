import React, { createContext, useContext, useEffect, useState } from 'react';
import { ref, onValue, off, set } from 'firebase/database';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { rtdb, db } from '../firebaseConfig';
import { useAuth } from './AuthContext';

interface FirebaseContextType {
  emergencyAlert: any | null;
  trackingLocations: Record<string, any>;
  isRTDBConnected: boolean;
  drills: any[];
  modules: any[];
  quizzes: any[];
  zones: any[];
  subscribeToDrill: (drillId: string) => () => void;
  triggerEmergency: (payload: any) => Promise<void>;
  createDrill: (drill: any) => Promise<string>;
  updateDrill: (id: string, drill: any) => Promise<void>;
  deleteDrill: (id: string) => Promise<void>;
  createModule: (module: any) => Promise<string>;
  updateModule: (id: string, module: any) => Promise<void>;
  deleteModule: (id: string) => Promise<void>;
  createQuiz: (quiz: any) => Promise<string>;
  updateQuiz: (id: string, quiz: any) => Promise<void>;
  deleteQuiz: (id: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | null>(null);

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) throw new Error('useFirebase must be used within FirebaseProvider');
  return context;
};

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [emergencyAlert, setEmergencyAlert] = useState<any>(null);
  const [trackingLocations, setTrackingLocations] = useState<Record<string, any>>({});
  const [isRTDBConnected, setIsRTDBConnected] = useState(false);
  const { user } = useAuth();

  const checkGuest = () => {
    if (user?.isGuest) {
      alert('🔒 DEMO MODE: You are in read-only mode for this demonstration. Changes cannot be saved.');
      return true;
    }
    return false;
  };
  
  const [drills, setDrills] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);

  useEffect(() => {
    // 1. RTDB: Emergency Alerts
    const emergencyRef = ref(rtdb, 'emergency/active');
    const connectedRef = ref(rtdb, '.info/connected');
    
    onValue(connectedRef, (snap) => setIsRTDBConnected(snap.val() === true));
    onValue(emergencyRef, (snapshot) => setEmergencyAlert(snapshot.val()));

    // 2. Firestore: Real-time listeners
    const unsubDrills = onSnapshot(collection(db, 'drills'), (snapshot) => {
      setDrills(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubModules = onSnapshot(collection(db, 'modules'), (snapshot) => {
      setModules(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubQuizzes = onSnapshot(collection(db, 'quizzes'), (snapshot) => {
      setQuizzes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubZones = onSnapshot(collection(db, 'zones'), (snapshot) => {
      setZones(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      off(emergencyRef);
      off(connectedRef);
      unsubDrills();
      unsubModules();
      unsubQuizzes();
      unsubZones();
    };
  }, []);

  const subscribeToDrill = (drillId: string) => {
    const trackingRef = ref(rtdb, `tracking/${drillId}`);
    onValue(trackingRef, (snapshot) => {
      setTrackingLocations(snapshot.val() || {});
    });
    return () => off(trackingRef);
  };

  const triggerEmergency = async (payload: any) => {
    if (checkGuest()) return;
    await set(ref(rtdb, 'emergency/active'), {
      ...payload,
      triggeredAt: new Date().toISOString()
    });
  };

  const createDrill = async (drill: any) => {
    if (checkGuest()) return 'demo-id';
    const docRef = await addDoc(collection(db, 'drills'), {
      ...drill,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  };

  const updateDrill = async (id: string, drill: any) => {
    if (checkGuest()) return;
    await updateDoc(doc(db, 'drills', id), drill);
  };

  const deleteDrill = async (id: string) => {
    if (checkGuest()) return;
    await deleteDoc(doc(db, 'drills', id));
  };

  const createModule = async (module: any) => {
    if (checkGuest()) return 'demo-id';
    const docRef = await addDoc(collection(db, 'modules'), {
      ...module,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  };

  const updateModule = async (id: string, module: any) => {
    if (checkGuest()) return;
    await updateDoc(doc(db, 'modules', id), module);
  };

  const deleteModule = async (id: string) => {
    if (checkGuest()) return;
    await deleteDoc(doc(db, 'modules', id));
  };

  const createQuiz = async (quiz: any) => {
    if (checkGuest()) return 'demo-id';
    const docRef = await addDoc(collection(db, 'quizzes'), {
      ...quiz,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  };

  const updateQuiz = async (id: string, quiz: any) => {
    if (checkGuest()) return;
    await updateDoc(doc(db, 'quizzes', id), quiz);
  };

  const deleteQuiz = async (id: string) => {
    if (checkGuest()) return;
    await deleteDoc(doc(db, 'quizzes', id));
  };

  return (
    <FirebaseContext.Provider value={{ 
        emergencyAlert, 
        trackingLocations, 
        isRTDBConnected,
        drills,
        modules,
        quizzes,
        zones,
        subscribeToDrill,
        triggerEmergency,
        createDrill,
        updateDrill,
        deleteDrill,
        createModule,
        updateModule,
        deleteModule,
        createQuiz,
        updateQuiz,
        deleteQuiz
    }}>
      {children}
    </FirebaseContext.Provider>
  );
};
