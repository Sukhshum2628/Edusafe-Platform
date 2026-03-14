import { Link, useLocation, useRouteError } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function NotFoundPage() {
  const location = useLocation();
  const error: any = useRouteError();
  const { isAuthenticated, user } = useAuth();

  console.error('[Routing Error]', error);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
      <h1 className="text-4xl font-bold text-red-600">
        {error ? 'Application Error' : '404 - Not Found'}
      </h1>
      <p className="mt-4 text-lg">
        {error ? 'Something went wrong while rendering this page.' : 'The page you are looking for does not exist.'}
      </p>
      
      <div className="mt-8 p-4 bg-gray-100 rounded-lg text-left font-mono text-sm max-w-4xl overflow-auto">
        <p><strong>Diagnostic Information:</strong></p>
        <p>Path: {location.pathname}</p>
        <p>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</p>
        {isAuthenticated && <p>User: {user?.email}</p>}
        
        {error && (
          <div className="mt-4 p-2 bg-red-50 border border-red-200 rounded">
            <p className="font-bold text-red-700">Error: {error.message || error.statusText || 'Unknown Error'}</p>
            {error.stack && (
              <pre className="mt-2 text-[10px] text-gray-500 overflow-x-auto whitespace-pre-wrap">
                {error.stack}
              </pre>
            )}
          </div>
        )}
      </div>

      <Link to="/" className="mt-6 px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700">
        Try Returning to Dashboard
      </Link>
    </div>
  );
}
