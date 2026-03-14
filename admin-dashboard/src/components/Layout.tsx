import { Outlet, NavLink, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { LogOut, Shield } from 'lucide-react';

const NavbarLink = ({ to, children }) => (
  <NavLink
    to={to}
    end={to === "/"} // Use 'end' only for the dashboard link
    className={({ isActive }) =>
      `relative font-heading text-gray-200 hover:text-white transition-colors
       after:absolute after:bottom-[-4px] after:left-0 after:h-[2px] after:bg-template-accent after:transition-all after:duration-300
       ${isActive ? 'after:w-full' : 'after:w-0'}`
    }
  >
    {children}
  </NavLink>
);

export default function Layout() {
  const { logout, user } = useAuth();

  return (
    <div className="bg-template-light font-sans">
      {/* Demo Mode Banner */}
      {user?.isGuest && (
        <div className="fixed top-0 left-0 right-0 z-[60] bg-blue-600 text-white text-center py-2 text-sm font-bold shadow-md animate-pulse">
           SHOWCASE MODE: This is a read-only demonstration. Changes will not be saved.
        </div>
      )}

      {/* Top Navbar */}
      <header className={`fixed ${user?.isGuest ? 'top-9' : 'top-0'} left-0 right-0 z-50 bg-template-secondary shadow-lg transition-all duration-300`}>
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand */}
            <div className="flex-shrink-0">
              <Link to="/" className="text-white text-2xl font-heading font-bold flex items-center">
                <Shield className="h-7 w-7 mr-2 text-template-accent" />
                EduSafe Admin
              </Link>
            </div>

            {/* Navigation Links */}
            <div className="hidden md:flex md:items-center md:space-x-8">
              <NavbarLink to="/">Dashboard</NavbarLink>
              <NavbarLink to="/modules">Modules</NavbarLink>
              <NavbarLink to="/quizzes">Quizzes</NavbarLink>
              <NavbarLink to="/drills">Drills</NavbarLink>
              <NavbarLink to="/users">Users</NavbarLink>
              <NavbarLink to="/leaderboard">Leaderboard</NavbarLink>
              <NavbarLink to="/broadcast">Broadcast</NavbarLink>
              <NavbarLink to="/settings">Settings</NavbarLink>
            </div>

            {/* Logout Button */}
            <div>
              <button
                onClick={logout}
                className="flex items-center text-gray-300 hover:text-white transition-colors"
              >
                <LogOut size={20} />
                <span className="ml-2 font-heading hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className={`${user?.isGuest ? 'pt-28' : 'pt-20'} min-h-screen transition-all duration-300`}>
        <Outlet />
      </main>
    </div>
  );
}
