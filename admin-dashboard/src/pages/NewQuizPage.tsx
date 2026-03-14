import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFirebase } from '../contexts/FirebaseContext';
import QuizForm from '../components/QuizForm';

export default function NewQuizPage() {
  const navigate = useNavigate();
  const { createQuiz } = useFirebase();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await createQuiz(formData);
      navigate('/quizzes');
    } catch (err) {
      alert('Failed to create quiz.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold font-heading mb-6">Create New Quiz</h1>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <QuizForm onSubmit={handleSubmit} isLoading={loading} />
      </div>
    </div>
  );
}
