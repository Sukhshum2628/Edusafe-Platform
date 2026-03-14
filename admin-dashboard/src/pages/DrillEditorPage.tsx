import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import StepEditor from '../components/StepEditor';
import { MapPin, X } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import { 
  collection, 
  addDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useFirebase } from '../contexts/FirebaseContext';

export default function DrillEditorPage() {
  const { drillId } = useParams();
  const isEditMode = Boolean(drillId);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { drills, zones, createDrill, updateDrill } = useFirebase();

  // === State Management ===
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [hazardType, setHazardType] = useState('earthquake');
  const [steps, setSteps] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Geofencing State
  const [musterPointZoneId, setMusterPointZoneId] = useState('none'); 
  const [newZoneCoords, setNewZoneCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isMapOpen, setIsMapOpen] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const drill = drills.find(d => d.id === drillId);
      if (drill) {
        setName(drill.name || '');
        setDescription(drill.description || '');
        setHazardType(drill.hazardType || 'earthquake');
        setSteps(drill.steps || []);
        setMusterPointZoneId(drill.musterPointZoneId || 'none');
      }
    } else if (location.state?.generatedDrill) {
      const { generatedDrill } = location.state;
      setName(generatedDrill.name || '');
      setDescription(generatedDrill.description || '');
      setHazardType(generatedDrill.hazardType || 'earthquake');
      setSteps(generatedDrill.steps || []);
    }
  }, [isEditMode, drillId, drills, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        let finalZoneId = musterPointZoneId;

        if (musterPointZoneId === 'new' && newZoneCoords) {
            const zoneRef = await addDoc(collection(db, 'zones'), {
                name: `${name} Muster Point`,
                type: 'muster_point',
                center: { lat: newZoneCoords.lat, lng: newZoneCoords.lng },
                radiusMeters: 50,
                createdAt: serverTimestamp()
            });
            finalZoneId = zoneRef.id;
        }

        const drillData = { 
            name, 
            description, 
            hazardType, 
            steps, 
            musterPointZoneId: finalZoneId === 'none' ? null : finalZoneId,
            status: 'published'
        };

        if (isEditMode) {
            await updateDrill(drillId as string, drillData);
        } else {
            await createDrill(drillData);
        }
        
        navigate('/drills');
    } catch (err) {
        console.error('Failed to save drill:', err);
        alert('Failed to save drill.');
    } finally {
        setLoading(false);
    }
  };

  if (isEditMode && drills.length === 0) {
    return <div className="p-8 text-center">Loading drill data...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold font-heading mb-6">
        {isEditMode ? 'Edit Drill' : 'Create New Drill'}
      </h1>
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Drill Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Hazard Type</label>
              <select value={hazardType} onChange={(e) => setHazardType(e.target.value)} required className="mt-1 block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md outline-none">
                <option value="earthquake">Earthquake</option>
                <option value="fire">Fire</option>
              </select>
            </div>
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md outline-none" />
          </div>

          <div className="mt-6 border-t pt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Muster Point (Geofence)</label>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <select 
                    value={musterPointZoneId}
                    onChange={(e) => {
                        setMusterPointZoneId(e.target.value);
                        if (e.target.value === 'new') setIsMapOpen(true);
                    }}
                    className="mt-1 block w-full sm:w-1/2 pl-3 pr-10 py-2 border border-gray-300 rounded-md outline-none"
                >
                    <option value="none">No Muster Point</option>
                    <option value="new">+ Create New Muster Point on Map</option>
                    <optgroup label="Saved Zones">
                        {zones.map((z) => (
                            <option key={z.id} value={z.id}>{z.name}</option>
                        ))}
                    </optgroup>
                </select>

                {musterPointZoneId === 'new' && (
                    <button 
                        type="button"
                        onClick={() => setIsMapOpen(true)}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                        <MapPin className="mr-2 h-4 w-4" />
                        {newZoneCoords ? 'Change Location' : 'Open Map'}
                    </button>
                )}
            </div>
          </div>
        </div>

        <StepEditor steps={steps} setSteps={setSteps} />

        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-template-primary hover:bg-blue-800 disabled:bg-gray-400">
            {loading ? 'Saving...' : 'Save Drill'}
          </button>
        </div>
      </form>

      {isMapOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
            <div className="bg-white w-full max-w-4xl h-[80vh] rounded-xl shadow-2xl flex flex-col relative">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-xl">
                    <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                        <MapPin /> Pin Muster Point
                    </h3>
                    <button onClick={() => setIsMapOpen(false)} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="flex-1 relative">
                    <LocationPicker 
                        initialPosition={newZoneCoords}
                        onLocationSelect={(coords) => setNewZoneCoords(coords)} 
                    />
                </div>

                <div className="p-4 border-t bg-gray-50 rounded-b-xl flex justify-end">
                    <button 
                        onClick={() => setIsMapOpen(false)}
                        className="bg-template-primary text-white px-6 py-2 rounded-md font-medium"
                    >
                        Confirm Location
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
