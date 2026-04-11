import { NavLink, useNavigate } from 'react-router-dom';
import useUserStore from '../../store/userStore';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/planner', label: 'Planner' },
  { to: '/recipes', label: 'Recipes' },
];

export default function Navbar() {
  const { user, logout } = useUserStore();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="bg-white border-b border-stone-200 px-6 py-3 flex items-center justify-between">
      <span className="text-lg font-semibold text-stone-800">Meal Planner</span>
      <div className="flex items-center gap-6">
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `text-sm font-medium transition-colors ${
                isActive ? 'text-green-700' : 'text-stone-500 hover:text-stone-800'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
      <div className="flex items-center gap-3">
        {user && (
          <>
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-green-700' : 'text-stone-500 hover:text-stone-800'
                }`
              }
            >
              {user.name}
            </NavLink>
            <button
              onClick={handleLogout}
              className="text-sm text-stone-400 hover:text-red-500 transition-colors"
            >
              Log out
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
