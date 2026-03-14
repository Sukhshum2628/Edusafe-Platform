import { BookOpen, Shield, BarChart2, Bell, Edit, ClipboardList, Users, AlertOctagon, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { query, collection, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import StatsCard from '../components/StatsCard';
import { useAuth } from '../contexts/AuthContext';
import { useFirebase } from '../contexts/FirebaseContext';
import DashboardMap from '../components/DashboardMap';

// New ActionCard style based on the template's .service-card
const ActionCard = ({ to, icon, title, description, delay = 0, bgColor = "bg-white" }) => {
  return (
    <div data-aos="fade-up" data-aos-delay={delay} className="w-full sm:w-96 h-96">
      <Link
        to={to}
        className={`group ${bgColor} rounded-xl overflow-hidden shadow-md hover:shadow-xl transform hover:-translate-y-2 transition-all duration-300 block w-full h-full flex flex-col`}
      >
        <div className="h-40 bg-opacity-50 flex items-center justify-center overflow-hidden shrink-0">
          <div className="transform transition-transform duration-500 group-hover:scale-110">
            {icon}
          </div>
        </div>
        <div className="p-6 text-center flex-grow flex flex-col justify-center">
          <h3 className="text-xl font-heading font-bold text-gray-800">{title}</h3>
          <p className="mt-2 text-gray-600 font-sans text-sm">{description}</p>
        </div>
      </Link>
    </div>
  );
};

// Section Title component matching the template's style
const SectionTitle = ({ subtitle, title }) => (
  <div className="text-center mb-12" data-aos="fade-up">
    <p className="font-semibold text-template-primary tracking-wider uppercase">{subtitle}</p>
    <h2 className="text-4xl font-heading font-bold text-template-secondary mt-2 relative inline-block">
      {title}
      <span className="absolute left-1/2 bottom-[-10px] transform -translate-x-1/2 h-1 w-24 bg-gradient-to-r from-template-primary to-template-accent rounded-full"></span>
    </h2>
  </div>
);



export default function DashboardPage() {
  const { user } = useAuth();
  const { isRTDBConnected, drills, modules, quizzes, triggerEmergency } = useFirebase();
  const [emergencyTriggered, setEmergencyTriggered] = useState(false);
  const [studentCount, setStudentCount] = useState(0);

  // Fetch student count separately since it's filtered
  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'student'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStudentCount(snapshot.size);
    });
    return () => unsubscribe();
  }, []);

  // We'll use the drills from context instead of useQuery
  const loadingDrills = drills.length === 0;

  const handleEmergency = async () => {
    if (confirm("Are you sure you want to trigger EMERGENCY MODE? This will lock all student screens.")) {
      try {
        await triggerEmergency({
          hazardType: "earthquake",
          instructions: "DROP, COVER, HOLD ON immediately!",
          triggeredBy: user?.email || 'admin'
        });
        
        setEmergencyTriggered(true);
        setTimeout(() => setEmergencyTriggered(false), 5000);
      } catch (err) {
        console.error("Failed to trigger emergency:", err);
        alert("Failed to trigger emergency. Check console.");
      }
    }
  };

  return (
    <div className="bg-template-light">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-template-primary to-template-secondary text-white text-center py-20 px-4">
        <div data-aos="fade-up">
          <h1 className="text-5xl font-heading font-bold">Welcome to EduSafe</h1>
          <p className="mt-3 text-lg text-gray-300 font-sans max-w-2xl mx-auto">
            Your central hub for managing disaster preparedness.
          </p>
        </div>
        {/* Stats Bar */}
        <div className="mt-10" data-aos="fade-up" data-aos-delay="100">
          <div className="flex flex-wrap justify-center gap-6">
            <StatsCard icon={<BookOpen />} title="Drills" value={drills.length} theme="dark" />
            <StatsCard icon={<ClipboardList />} title="Modules" value={modules.length} theme="dark" />
            <StatsCard icon={<Edit />} title="Quizzes" value={quizzes.length} theme="dark" />
            <StatsCard icon={<GraduationCap />} title="Students" value={studentCount} theme="dark" />
            <StatsCard icon={<Shield />} title="Safety Net" value={isRTDBConnected ? "LIVE" : "OFFLINE"} theme="dark" />
          </div>
        </div>
      </section>

      {/* Emergency Override Section */}
      <div className="max-w-6xl mx-auto px-4 -mt-8 relative z-10" data-aos="zoom-in">
        <div className="bg-red-600 rounded-xl shadow-2xl p-6 flex flex-col md:flex-row items-center justify-between text-white">
          <div className="flex items-center mb-4 md:mb-0">
            <div className="bg-white p-3 rounded-full mr-4">
              <AlertOctagon className="h-8 w-8 text-red-600 animate-pulse" />
            </div>
            <div>
              <h2 className="text-2xl font-bold uppercase tracking-widest">Emergency Override</h2>
              <p className="text-red-100">Instantly trigger evacuation drills on all connected devices.</p>
            </div>
          </div>
          <button 
            onClick={handleEmergency}
            disabled={!isRTDBConnected}
            className={`px-8 py-4 rounded-lg font-bold text-lg uppercase tracking-wider transition-all transform hover:scale-105 shadow-lg border-2 border-white ${
              emergencyTriggered 
                ? 'bg-white text-red-600' 
                : 'bg-red-700 hover:bg-red-800 text-white disabled:bg-gray-400'
            }`}
          >
            {emergencyTriggered ? 'BROADCAST SENT!' : isRTDBConnected ? 'TRIGGER EMERGENCY' : 'OFFLINE'}
          </button>
        </div>
      </div>

      {/* Content Sections */}
      <div className="py-20 px-4 space-y-20">
        <section>
          <SectionTitle subtitle="Manage" title="Content Management" />
          <div className="flex flex-wrap justify-center gap-8">
            <ActionCard 
              to="/modules"
              icon={<ClipboardList className="h-16 w-16 text-blue-600" />}
              title="Manage Modules"
              description="Create, edit, and publish learning modules."
              bgColor="bg-blue-50"
            />
            <ActionCard 
              to="/quizzes"
              icon={<Edit className="h-16 w-16 text-purple-600" />}
              title="Manage Quizzes"
              description="Create and edit quizzes to test knowledge."
              delay={100}
              bgColor="bg-purple-50"
            />
          </div>
        </section>

        <section>
          <SectionTitle subtitle="Simulate" title="Drill Simulations" />
          <div className="flex flex-wrap justify-center gap-8">
            <ActionCard 
              to="/drills"
              icon={<Shield className="h-16 w-16 text-red-600" />}
              title="Manage Drills"
              description="Configure and schedule new disaster drills."
              bgColor="bg-red-50"
            />
            <ActionCard 
              to="/drills/history"
              icon={<BookOpen className="h-16 w-16 text-orange-600" />}
              title="View Drill History"
              description="Review participation and outcomes of past drills."
              delay={100}
              bgColor="bg-orange-50"
            />
          </div>
        </section>

        <section>
          <SectionTitle subtitle="Analyze" title="Analytics & Reports" />
          <div className="flex flex-wrap justify-center gap-8">
            <ActionCard 
              to="/users"
              icon={<BarChart2 className="h-16 w-16 text-emerald-600" />}
              title="Student Progress"
              description="Track learning and quiz performance."
              bgColor="bg-emerald-50"
            />
            <ActionCard 
              to="/leaderboard"
              icon={<BarChart2 className="h-16 w-16 text-amber-600" />}
              title="View Leaderboards"
              description="See top-performing students and classes."
              delay={100}
              bgColor="bg-amber-50"
            />
          </div>
        </section>

        <section>
          <SectionTitle subtitle="Communicate" title="Alerts & Communication" />
          <div className="flex flex-wrap justify-center gap-8">
            <ActionCard 
              to="/broadcast"
              icon={<Bell className="h-16 w-16 text-cyan-600" />}
              title="Send a Broadcast"
              description="Send announcements or alerts to users."
              bgColor="bg-cyan-50"
            />
            <ActionCard 
              to="/broadcast"
              icon={<Bell className="h-16 w-16 text-indigo-600" />}
              title="Alert History"
              description="Review past alerts and acknowledgements."
              delay={100}
              bgColor="bg-indigo-50"
            />
          </div>
        </section>

        <section>
          <SectionTitle subtitle="Live View" title="Disaster & Zone Map" />
          <div className="flex justify-center" data-aos="fade-up">
            <div className="w-full max-w-6xl">
              <DashboardMap />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}