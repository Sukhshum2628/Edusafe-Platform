import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import StatsCard from '../components/StatsCard';
import { Trophy, Medal, Award } from 'lucide-react';

export default function LeaderboardPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'users'), 
      orderBy('points', 'desc'),
      limit(50)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const userData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(userData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <div className="p-8 text-center">Loading leaderboard...</div>;

  const topThree = users.slice(0, 3);
  const rest = users.slice(3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 font-heading">Student Leaderboard  🏆</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {topThree[1] && (
          <div className="mt-8 transform hover:-translate-y-1 transition-transform">
             <StatsCard 
               icon={<Medal className="text-gray-400" />} 
               title="2nd Place" 
               value={topThree[1].name} 
               theme="light" 
             />
             <p className="text-center mt-2 font-bold text-gray-600">{topThree[1].points || 0} pts</p>
          </div>
        )}
        {topThree[0] && (
          <div className="transform hover:-translate-y-2 transition-transform z-10">
             <StatsCard 
               icon={<Trophy className="text-yellow-500" />} 
               title="1st Place - Champion" 
               value={topThree[0].name} 
               theme="dark" 
             />
             <p className="text-center mt-2 font-bold text-blue-600 text-xl">{topThree[0].points || 0} pts</p>
          </div>
        )}
        {topThree[2] && (
          <div className="mt-8 transform hover:-translate-y-1 transition-transform">
             <StatsCard 
               icon={<Award className="text-orange-400" />} 
               title="3rd Place" 
               value={topThree[2].name} 
               theme="light" 
             />
             <p className="text-center mt-2 font-bold text-gray-600">{topThree[2].points || 0} pts</p>
          </div>
        )}
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Points</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rest.map((user, idx) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{idx + 4}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">{user.points || 0}pts</td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={4} className="text-center py-4 text-gray-500">No students found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
