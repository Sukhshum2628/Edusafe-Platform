import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Clock, User, Shield, CheckCircle, PlayCircle, XCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const fetchDrillRunDetails = async ({ runId, token }) => {
  const { data } = await axios.get(`${API_URL}/admin/drill-runs/${runId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString();
};

const InfoCard = ({ icon, label, value }) => (
  <div className="bg-gray-50 p-4 rounded-lg flex items-start space-x-4">
    <div className="flex-shrink-0 text-template-primary">{icon}</div>
    <div>
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-lg font-semibold text-gray-800">{value}</div>
    </div>
  </div>
);

export default function DrillRunDetailPage() {
  const { runId } = useParams();
  const { token } = useAuth();

  const { data, error, isLoading } = useQuery({
    queryKey: ['drillRunDetails', runId],
    queryFn: () => fetchDrillRunDetails({ runId, token }),
    enabled: !!token && !!runId,
  });

  if (isLoading) return <div className="p-8 text-center">Loading drill run details...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Error loading details: {error.message}</div>;
  if (!data) return <div className="p-8 text-center">No data found for this drill run.</div>;

  const { run, events } = data;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold font-heading mb-2">Drill Run Details</h1>
      <Link to="/drills/history" className="text-template-primary hover:underline mb-6 block">&larr; Back to History</Link>

      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <InfoCard icon={<Shield size={24} />} label="Drill" value={run.drillId?.name || 'N/A'} />
        <InfoCard icon={<User size={24} />} label="User" value={run.userId?.name || 'N/A'} />
        <InfoCard icon={<Clock size={24} />} label="Started At" value={formatDate(run.startedAt)} />
        <InfoCard icon={<Clock size={24} />} label="Ended At" value={formatDate(run.endedAt)} />
      </div>

      {/* Events Timeline */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold font-heading mb-4">Event Timeline</h2>
        <div className="border-l-2 border-template-primary pl-6 space-y-8">
          {events.map((event, index) => (
            <div key={index} className="relative">
              <div className="absolute -left-8 top-1 h-4 w-4 rounded-full bg-template-primary"></div>
              <p className="font-semibold text-gray-800">{event.type}</p>
              <p className="text-sm text-gray-500">{formatDate(event.ts)}</p>
              {event.payload && Object.keys(event.payload).length > 0 && (
                <pre className="mt-2 text-xs bg-gray-100 p-2 rounded-md overflow-x-auto">
                  {JSON.stringify(event.payload, null, 2)}
                </pre>
              )}
            </div>
          ))}
          {events.length === 0 && <p>No events recorded for this run.</p>}
        </div>
      </div>
    </div>
  );
}
