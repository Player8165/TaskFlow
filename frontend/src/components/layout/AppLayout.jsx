import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { logoutUser } from '../../features/auth/authSlice';
import api from '../../api/axios';
import { getCached, setCached } from '../../utils/cache';
import Avatar from '../ui/Avatar';
import ThemeSwitcher from '../ui/ThemeSwitcher';
import Logo from '../ui/Logo';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Preload core page chunks & warm SWR cache in background for instant tab switching
  useEffect(() => {
    if (!user?.id) return;
    const timer = setTimeout(() => {
      import('../../pages/DashboardPage');
      import('../../pages/ProjectPage');
      import('../../pages/MyTasksPage');
      import('../../pages/ProfilePage');
      if (user.role === 'Admin' || user.role === 'Manager') {
        import('../../pages/TeamPage');
      }

      if (!getCached('dashboard')) {
        api.get('/dashboard').then((r) => setCached('dashboard', r.data.data)).catch(() => {});
      }
      if (!getCached('projects:1::')) {
        api
          .get('/projects', { params: { page: 1, limit: 9 } })
          .then((r) => setCached('projects:1::', r.data.data))
          .catch(() => {});
      }
      if (!getCached('tasks:mine:dueDate:asc:1:::')) {
        api
          .get('/tasks', {
            params: { mine: 'true', sortBy: 'dueDate', order: 'asc', page: 1, limit: 10 },
          })
          .then((r) => setCached('tasks:mine:dueDate:asc:1:::', r.data.data))
          .catch(() => {});
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [user?.id, user?.role]);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects', label: 'Projects', icon: FolderKanban },
    { to: '/my-tasks', label: 'My Tasks', icon: CheckSquare },
    ...(user?.role === 'Admin' || user?.role === 'Manager'
      ? [{ to: '/team', label: 'Team Members', icon: Users }]
      : []),
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ];

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="taskflow-canvas flex min-h-screen w-full">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-peacock/55 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-gradient-to-b from-peacock via-peacock to-spruce text-lace shadow-xl transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-sapphire/25 px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-peacock text-white ring-1 ring-sapphire/40 shadow-sm">
              <Logo className="h-6 w-6" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-lace">TaskFlow</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="cursor-pointer rounded-lg p-1 text-arctic hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-lace to-arctic text-peacock shadow-sm'
                    : 'text-arctic/90 hover:bg-white/10 hover:text-lace'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-sapphire/25 bg-peacock/40 p-4 space-y-3">
          <ThemeSwitcher placement="up" />
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar src={user?.avatar} name={user?.name} size="sm" className="ring-sapphire/60" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-lace">{user?.name}</p>
                <p className="truncate text-xs text-arctic/80">{user?.email}</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center rounded-full bg-lace px-2.5 py-0.5 text-xs font-bold text-peacock shadow-xs">
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-sapphire/40 bg-white/10 px-3 py-2 text-sm font-semibold text-lace transition hover:bg-ballet hover:border-ballet hover:text-peacock"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-arctic bg-white/95 px-4 backdrop-blur lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="cursor-pointer rounded-lg p-1.5 text-peacock hover:bg-arctic/40"
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>
          <span className="flex items-center gap-2 text-base font-extrabold text-peacock">
            <Logo className="h-5 w-5 text-peacock" />
            TaskFlow
          </span>
          <ThemeSwitcher placement="down" compact />
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:px-6 sm:py-5 lg:px-7 lg:py-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
