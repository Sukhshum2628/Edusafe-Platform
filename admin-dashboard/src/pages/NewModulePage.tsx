import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFirebase } from '../contexts/FirebaseContext';
import ModuleForm from '../components/ModuleForm';

export default function NewModulePage() {
  const navigate = useNavigate();
  const { quizzes, createModule } = useFirebase();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await createModule(formData);
      navigate('/modules');
    } catch (err) {
      alert('Failed to create module.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold font-heading mb-6">Create New Module</h1>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <ModuleForm
          onSubmit={handleSubmit}
          isLoading={loading}
          quizzes={quizzes}
        />
      </div>
    </div>
  );
}
