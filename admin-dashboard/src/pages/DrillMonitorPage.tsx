import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useFirebase } from '../contexts/FirebaseContext';
import TrackingMap from '../components/TrackingMap';
import { Users, Radio } from 'lucide-react';

export default function DrillMonitorPage() {
  const { drillId } = useParams<{ drillId: string }>();
  const { trackingLocations, subscribeToDrill } = useFirebase();
  const [participants, setParticipants] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // 1. Subscribe to live tracking updates (RTDB)
  useEffect(() => {
    if (drillId) {
      const unsubscribe = subscribeToDrill(drillId);
      return () => unsubscribe();
    }
  }, [drillId]);

  // 2. Subscribe to drill runs (Firestore) to get active participants
  useEffect(() => {
    if (!drillId) return;

    const q = query(
      collection(db, 'drillRuns'),
      where('drillId', '==', drillId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const runs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setParticipants(runs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [drillId]);

  const locations = trackingLocations || {};

  const handleStudentClick = (studentId: string) => {
    setSelectedStudentId(studentId);
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col p-4">
      <div className="flex justify-between items-center mb-4">
        <div>
            <h1 className="text-2xl font-bold font-heading flex items-center">
                <Radio className="mr-2 text-red-600 animate-pulse" /> Live Drill Monitor
            </h1>
            <p className="text-gray-500 text-sm">Real-time tracking of student locations.</p>
        </div>
        <Link to="/drills" className="text-blue-600 hover:underline">Back to Drills</Link>
      </div>

      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Sidebar: Student List */}
        <div className="w-1/4 bg-white rounded-lg shadow-md flex flex-col overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
                <h2 className="font-semibold flex items-center">
                    <Users className="mr-2" size={18} /> Participants ({participants.length})
                </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {loading ? (
                    <p className="text-center p-4 text-gray-500">Loading...</p>
                ) : participants.length === 0 ? (
                    <p className="text-center p-4 text-gray-500">No participants yet.</p>
                ) : (
                    participants.map((run) => (
                        <div 
                            key={run.id}
                            onClick={() => handleStudentClick(run.userId)}
                            className={`p-3 rounded-md cursor-pointer transition-colors border ${
                                selectedStudentId === run.userId 
                                ? 'bg-blue-50 border-blue-300' 
                                : 'hover:bg-gray-50 border-gray-100'
                            }`}
                        >
                            <div className="font-medium text-gray-800">{run.userName || 'Student'}</div>
                            <div className="text-xs text-gray-500">{run.userEmail || ''}</div>
                            <div className="flex justify-between items-center mt-1">
                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                    run.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                                }`}>
                                    {run.status}
                                </span>
                                {locations[run.userId] && (
                                    <span className="text-xs text-red-500 flex items-center">
                                        <Radio size={10} className="mr-1" /> Live
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

        {/* Main: Map */}
        <div className="flex-1 bg-white rounded-lg shadow-md p-1 relative z-0">
            {selectedStudentId ? (
                 <TrackingMap locations={locations} selectedStudentId={selectedStudentId} />
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <Users size={48} className="mb-4 opacity-50" />
                    <p>Select a student from the list to view their live location.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}