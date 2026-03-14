import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { Send, Clock, AlertTriangle, MapPin, X } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';

export default function BroadcastPage() {
  const { user } = useAuth();
  const { zones } = useFirebase();
  const [formData, setFormData] = useState<{
    title: string;
    body: string;
    segment: string;
    zoneId: string;
    customCoords: { lat: number; lng: number } | null;
  }>({ title: '', body: '', segment: 'students', zoneId: 'none', customCoords: null });
  
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'broadcasts'), orderBy('sentAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!formData.title) return;
    setIsSending(true);
    
    try {
        const { customCoords, zoneId, ...rest } = formData;
        let payload: any = { 
          ...rest,
          sentAt: serverTimestamp(),
          sentBy: { id: user?.id, name: user?.name, email: user?.email },
          sentCount: 0 // In a real app, a trigger would update this
        };
        
        if (zoneId === 'custom') {
            if (!customCoords) {
                alert("Please select a location on the map.");
                setIsSending(false);
                return;
            }
            payload.geofence = {
                latitude: customCoords.lat,
                longitude: customCoords.lng,
                radius: 50
            };
        } else if (zoneId !== 'none') {
            payload.zoneId = zoneId;
        }

        await addDoc(collection(db, 'broadcasts'), payload);
        
        setMessage(`Broadcast sent successfully.`);
        setFormData({ title: '', body: '', segment: 'students', zoneId: 'none', customCoords: null });
    } catch (err) {
        setMessage('Failed to send broadcast.');
    } finally {
        setIsSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2 font-heading">
        <Send className="h-8 w-8 text-blue-600" /> Broadcast Alerts
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md h-fit">
          <h2 className="text-lg font-semibold mb-4">Send New Alert</h2>
          {message && <div className={`p-2 mb-4 text-sm rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Target Audience</label>
              <select 
                value={formData.segment}
                onChange={(e) => setFormData({...formData, segment: e.target.value})}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border outline-none"
              >
                <option value="students">All Students</option>
                <option value="all">Everyone (Staff + Students)</option>
              </select>
            </div>
            
            <div className="border-t pt-4 mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Attach Location (Geofence)</label>
              <select 
                value={formData.zoneId}
                onChange={(e) => {
                    const val = e.target.value;
                    setFormData({...formData, zoneId: val});
                    if (val === 'custom') setIsMapOpen(true);
                }}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border mb-2 outline-none"
              >
                <option value="none">No Geofence</option>
                <option value="custom">+ Set Custom Location on Map</option>
                <optgroup label="Saved Zones">
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>{z.name} ({z.type})</option>
                    ))}
                </optgroup>
              </select>
              
              {formData.zoneId === 'custom' && (
                <div className="mb-4">
                    <button 
                        type="button"
                        onClick={() => setIsMapOpen(true)}
                        className="w-full flex items-center justify-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-md border border-blue-200 hover:bg-blue-100 transition-colors"
                    >
                        <MapPin size={16} />
                        {formData.customCoords ? 'Change Pinned Location' : 'Open Map to Pin Location'}
                    </button>
                    {formData.customCoords && (
                        <p className="text-xs text-green-600 mt-1 text-center font-medium">
                            ✓ Location pinned: {formData.customCoords.lat.toFixed(4)}, {formData.customCoords.lng.toFixed(4)}
                        </p>
                    )}
                </div>
              )}
            </div>

            <div className="border-t pt-4 mt-4">
                <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g., Fire Drill in 10 mins"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border outline-none"
                />
                </div>
                <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700">Message Body</label>
                <textarea
                    rows={4}
                    value={formData.body}
                    onChange={(e) => setFormData({...formData, body: e.target.value})}
                    placeholder="Details about the alert..."
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border outline-none"
                />
                </div>
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {isSending ? 'Sending...' : 'Send Broadcast'}
            </button>
          </form>
        </div>

        {isMapOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
                <div className="bg-white w-full max-w-4xl h-[80vh] rounded-xl shadow-2xl flex flex-col relative animate-fadeIn">
                    <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-xl">
                        <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                            <MapPin className="text-blue-600" /> Pin Alert Location
                        </h3>
                        <button onClick={() => setIsMapOpen(false)} className="text-gray-500 hover:text-gray-700">
                            <X size={24} />
                        </button>
                    </div>
                    
                    <div className="flex-1 relative">
                        <LocationPicker 
                            initialPosition={formData.customCoords}
                            onLocationSelect={(coords) => setFormData(prev => ({...prev, customCoords: coords}))} 
                        />
                    </div>

                    <div className="p-4 border-t bg-gray-50 rounded-b-xl flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                            * Click on the map to place the marker.
                        </p>
                        <button 
                            onClick={() => setIsMapOpen(false)}
                            className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700"
                        >
                            Confirm Location
                        </button>
                    </div>
                </div>
            </div>
        )}

        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md overflow-hidden">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5" /> Alert History
          </h2>
          <div className="overflow-y-auto max-h-[600px]">
            <ul className="divide-y divide-gray-200">
              {loading ? (
                <li className="py-4 text-center text-gray-500">Loading history...</li>
              ) : history.length === 0 ? (
                <li className="py-4 text-center text-gray-500">No alerts sent yet.</li>
              ) : (
                history.map((log) => (
                  <li key={log.id} className="py-4 px-2 hover:bg-gray-50 transition-colors rounded-md">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-bold text-gray-900">{log.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{log.body}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                            {log.segment}
                          </span>
                          {log.geofence && (
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-600 flex items-center gap-1">
                              <MapPin size={10} /> Geofenced
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <p className="text-[11px] text-gray-400 font-medium">
                          {log.sentAt ? new Date(log.sentAt.seconds * 1000).toLocaleString() : 'Just now'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          By: <span className="font-semibold">{log.sentBy?.name || 'Admin'}</span>
                        </p>
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
