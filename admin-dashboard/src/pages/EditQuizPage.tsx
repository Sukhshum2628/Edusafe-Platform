import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFirebase } from '../contexts/FirebaseContext';
import QuizForm from '../components/QuizForm';

export default function EditQuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { quizzes, updateQuiz } = useFirebase();
  const [loading, setLoading] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);

  useEffect(() => {
    const quiz = quizzes.find(q => q.id === quizId);
    if (quiz) setInitialData(quiz);
  }, [quizId, quizzes]);

  const handleSubmit = async (formData) => {
    if (!quizId) return;
    setLoading(true);
    try {
      await updateQuiz(quizId, formData);
      navigate('/quizzes');
    } catch (err) {
      alert('Failed to update quiz.');
    } finally {
      setLoading(false);
    }
  };

  if (!initialData) return <div className="p-8 text-center">Loading quiz...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold font-heading mb-6">Edit Quiz</h1>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <QuizForm
          onSubmit={handleSubmit}
          isLoading={loading}
          initialData={initialData}
        />
      </div>
    </div>
  );
}
