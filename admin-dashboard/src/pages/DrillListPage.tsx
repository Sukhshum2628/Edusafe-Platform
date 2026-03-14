import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useFirebase } from '../contexts/FirebaseContext';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Eye, Sparkles, X, Loader2 } from 'lucide-react';

export default function DrillListPage() {
  const { user } = useAuth();
  const { drills, deleteDrill } = useFirebase();
  const navigate = useNavigate();

  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPrompt, setAiAiPrompt] = useState('');
  const [aiHazardType, setAiHazardType] = useState('earthquake');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDelete = async (drillId, drillName) => {
    if (window.confirm(`Are you sure you want to delete the drill "${drillName}"?`)) {
      try {
        await deleteDrill(drillId);
      } catch (err) {
        alert('Failed to delete drill.');
      }
    }
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt) return alert("Please describe the scenario.");
    setIsGenerating(true);
    try {
      console.log("Simulating AI Drill Generation...");
      await new Promise(r => setTimeout(r, 2000));
      
      const mockDrill = {
        name: `AI generated: ${aiHazardType} drill`,
        hazardType: aiHazardType,
        steps: [
          { id: '1', content: { title: 'Identify Signal', text: 'Listen for the alarm.' }, verificationType: 'manual' },
          { id: '2', content: { title: 'Drop & Cover', text: 'Get under a sturdy table.' }, verificationType: 'motion' }
        ]
      };
      
      navigate('/drills/new', { state: { generatedDrill: mockDrill } });
    } catch (e) {
      alert("AI Generation failed.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold font-heading">Manage Drills</h1>
        <div className="flex gap-4">
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 px-4 rounded-md hover:from-purple-700 hover:to-blue-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <Sparkles size={18} />
            Generate with AI
          </button>
          <Link
            to="/drills/new"
            className="bg-template-primary text-white py-2 px-4 rounded-md hover:bg-blue-800 transition-colors"
          >
            Create New Drill
          </Link>
        </div>
      </div>

      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden relative border border-purple-100">
            <div className="p-6 bg-gradient-to-r from-purple-50 to-blue-50 border-b flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Sparkles className="text-purple-600" /> AI Drill Generator
                </h3>
              </div>
              <button onClick={() => setIsAiModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Hazard Type</label>
                <select 
                  value={aiHazardType}
                  onChange={(e) => setAiHazardType(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                >
                  <option value="earthquake">Earthquake</option>
                  <option value="fire">Fire</option>
                  <option value="flood">Flood</option>
                  <option value="cyclone">Cyclone</option>
                  <option value="tsunami">Tsunami</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Scenario Description</label>
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiAiPrompt(e.target.value)}
                  placeholder="e.g. A chemistry lab fire..."
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded-md outline-none text-sm"
                />
              </div>

              <button
                onClick={handleAiGenerate}
                disabled={isGenerating || !aiPrompt}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-bold shadow-lg disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                {isGenerating ? "AI is thinking..." : "Generate Scenarios"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Drill Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hazard Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="relative px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {drills.map((drill) => (
              <tr key={drill.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{drill.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{drill.hazardType}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                   <span className="px-2 inline-flex text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    Published
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                  <Link to={`/drills/${drill.id}/monitor`} className="text-green-600"><Eye size={18} /></Link>
                  <Link to={`/drills/${drill.id}/edit`} className="text-template-primary">Edit</Link>
                  <button onClick={() => handleDelete(drill.id, drill.name)} className="text-red-600"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
