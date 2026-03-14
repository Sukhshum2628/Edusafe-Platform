import { useFirebase } from '../contexts/FirebaseContext';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';

export default function QuizPage() {
  const { quizzes, deleteQuiz } = useFirebase();

  const handleDelete = async (quizId, quizTitle) => {
    if (window.confirm(`Are you sure you want to delete the quiz "${quizTitle}"?`)) {
      try {
        await deleteQuiz(quizId);
      } catch (err) {
        alert('Failed to delete quiz.');
      }
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold font-heading">Manage Quizzes</h1>
        <Link
          to="/quizzes/new"
          className="bg-template-primary text-white py-2 px-4 rounded-md hover:bg-blue-800 transition-colors"
        >
          Create New Quiz
        </Link>
      </div>
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"># of Questions</th>
              <th className="relative px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {quizzes.map((quiz) => (
              <tr key={quiz.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{quiz.title}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{quiz.questions?.length || 0}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                  <Link to={`/quizzes/${quiz.id}/edit`} className="text-template-primary hover:text-blue-800">
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(quiz.id, quiz.title)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
