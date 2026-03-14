import { useState } from 'react';

export default function ModuleForm({ initialData = {} as any, onSubmit, isLoading, quizzes = [] as any[] }) {
  const [title, setTitle] = useState(initialData.title || '');
  const [hazardType, setHazardType] = useState(initialData.hazardType || 'earthquake');
  const [content, setContent] = useState(initialData.content || '');
  const [quizId, setQuizId] = useState(initialData.quizId || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, hazardType, content, quizId: quizId || null });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Module Title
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="hazardType" className="block text-sm font-medium text-gray-700">
            Hazard Type
          </label>
          <select
            id="hazardType"
            value={hazardType}
            onChange={(e) => setHazardType(e.target.value)}
            required
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-main focus:border-brand-main sm:text-sm rounded-md"
          >
            <option value="earthquake">Earthquake</option>
            <option value="fire">Fire</option>
            {/* Add other hazard types as needed */}
          </select>
        </div>
        <div>
          <label htmlFor="quizId" className="block text-sm font-medium text-gray-700">
            Associated Quiz
          </label>
          <select
            id="quizId"
            value={quizId}
            onChange={(e) => setQuizId(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-main focus:border-brand-main sm:text-sm rounded-md"
          >
            <option value="">None</option>
            {quizzes.map((quiz) => (
              <option key={quiz._id} value={quiz._id}>
                {quiz.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-medium text-gray-700">
          Content (Markdown supported)
        </label>
        <textarea
          id="content"
          rows={10}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-main focus:border-brand-main sm:text-sm"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="bg-brand-main text-white py-2 px-4 rounded-md hover:bg-brand-dark transition-colors disabled:bg-gray-400"
        >
          {isLoading ? 'Saving...' : 'Save Module'}
        </button>
      </div>
    </form>
  );
}
