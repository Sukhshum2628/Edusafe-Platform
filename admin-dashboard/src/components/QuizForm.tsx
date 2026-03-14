import { useState } from 'react';
import { Trash2 } from 'lucide-react';

export default function QuizForm({ initialData = {} as any, onSubmit, isLoading }) {
  const [title, setTitle] = useState(initialData.title || '');
  const [questions, setQuestions] = useState(initialData.questions || [{ q: '', options: ['', '', ''], correctIndex: 0 }]);

  const handleQuestionChange = (index, value) => {
    const newQuestions = [...questions];
    newQuestions[index].q = value;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = value;
    setQuestions(newQuestions);
  };

  const handleCorrectIndexChange = (qIndex, value) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].correctIndex = parseInt(value, 10);
    setQuestions(newQuestions);
  };

  const addQuestion = () => {
    setQuestions([...questions, { q: '', options: ['', '', ''], correctIndex: 0 }]);
  };

  const removeQuestion = (index) => {
    const newQuestions = questions.filter((_, i) => i !== index);
    setQuestions(newQuestions);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, questions });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Quiz Title
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-main focus:border-brand-main sm:text-sm"
        />
      </div>

      <div className="space-y-6">
        {questions.map((question, qIndex) => (
          <div key={qIndex} className="p-4 border border-gray-200 rounded-lg relative">
            <label className="block text-sm font-medium text-gray-700">
              Question {qIndex + 1}
            </label>
            <input
              type="text"
              value={question.q}
              onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-main focus:border-brand-main sm:text-sm"
            />

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {question.options.map((option, oIndex) => (
                <div key={oIndex}>
                  <label className="block text-xs font-medium text-gray-500">
                    Option {oIndex + 1}
                  </label>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-main focus:border-brand-main sm:text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700">
                Correct Answer
              </label>
              <select
                value={question.correctIndex}
                onChange={(e) => handleCorrectIndexChange(qIndex, e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-main focus:border-brand-main sm:text-sm rounded-md"
              >
                {question.options.map((_, oIndex) => (
                  <option key={oIndex} value={oIndex}>
                    Option {oIndex + 1}
                  </option>
                ))}
              </select>
            </div>
            
            <button
              type="button"
              onClick={() => removeQuestion(qIndex)}
              className="absolute top-2 right-2 text-red-500 hover:text-red-700"
            >
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center">
        <button
          type="button"
          onClick={addQuestion}
          className="bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
        >
          Add Question
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="bg-brand-main text-white py-2 px-4 rounded-md hover:bg-brand-dark transition-colors disabled:bg-gray-400"
        >
          {isLoading ? 'Saving...' : 'Save Quiz'}
        </button>
      </div>
    </form>
  );
}
