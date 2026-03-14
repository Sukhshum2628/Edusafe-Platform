import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFirebase } from '../contexts/FirebaseContext';
import ModuleForm from '../components/ModuleForm';

export default function EditModulePage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const { modules, quizzes, updateModule } = useFirebase();
  const [loading, setLoading] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);

  useEffect(() => {
    const module = modules.find(m => m.id === moduleId);
    if (module) setInitialData(module);
  }, [moduleId, modules]);

  const handleSubmit = async (formData) => {
    if (!moduleId) return;
    setLoading(true);
    try {
      await updateModule(moduleId, formData);
      navigate('/modules');
    } catch (err) {
      alert('Failed to update module.');
    } finally {
      setLoading(false);
    }
  };

  if (!initialData) return <div className="p-8 text-center">Loading module...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold font-heading mb-6">Edit Module</h1>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <ModuleForm
          onSubmit={handleSubmit}
          isLoading={loading}
          initialData={initialData}
          quizzes={quizzes}
        />
      </div>
    </div>
  );
}
