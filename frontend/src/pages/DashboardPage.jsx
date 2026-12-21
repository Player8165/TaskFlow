import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FolderKanban, Activity, CheckCircle2, AlertTriangle, Calendar, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { getCached, setCached } from '../utils/cache';
import Badge from '../components/ui/Badge';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StateViews';

const STATUS_KEYS = ['Todo', 'In Progress', 'Review', 'Completed', 'Cancelled'];
const PRIORITY_KEYS = ['Low', 'Medium', 'High', 'Critical'];

const STATUS_BAR_COLORS = {
  Todo: 'bg-arctic',
  'In Progress': 'bg-sapphire',
  Review: 'bg-pistachio',
  Completed: 'bg-spruce',
  Cancelled: 'bg-ballet',
};

const PRIORITY_BAR_COLORS = {
  Low: 'bg-arctic',
  Medium: 'bg-sage',
  High: 'bg-bubblegum',
  Critical: 'bg-ballet',
};

export default function DashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const cachedDashboard = getCached('dashboard');
  const [data, setData] = useState(cachedDashboard || null);
  const [loading, setLoading] = useState(!cachedDashboard);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async ({ silent = Boolean(getCached('dashboard')) } = {}) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await api.get('/dashboard');
      setData(res.data.data);
      setCached('dashboard', res.data.data);
    } catch (err) {
      if (!silent) setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingState message="Loading dashboard metrics..." />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  const { cards, countsByStatus, countsByPriority, upcomingTasks, teamSummary } = data;

  const totalStatusCount = Math.max(
    1,
    STATUS_KEYS.reduce((sum, key) => sum + (countsByStatus[key] || 0), 0)
  );
  const totalPriorityCount = Math.max(
    1,
    PRIORITY_KEYS.reduce((sum, key) => sum + (countsByPriority[key] || 0), 0)
  );

  const statCards = [
    {
      label: 'Total Projects',
      value: cards.totalProjects,
      icon: FolderKanban,
      accent: 'from-sapphire to-spruce',
      iconStyle: 'bg-arctic/80 text-peacock',
      border: 'border-sapphire/40',
    },
    {
      label: 'Active Projects',
      value: cards.activeProjects,
      icon: Activity,
      accent: 'from-spruce to-peacock',
      iconStyle: 'bg-sapphire/35 text-peacock',
      border: 'border-spruce/25',
    },
    {
      label: 'My Open Tasks',
      value: cards.myOpenTasks,
      icon: CheckCircle2,
      accent: 'from-sage to-pistachio',
      iconStyle: 'bg-lace text-peacock ring-1 ring-sage/50',
      border: 'border-sage/50',
    },
    {
      label: 'Overdue Tasks',
      value: cards.overdueTasks,
      icon: AlertTriangle,
      accent: 'from-bubblegum to-ballet',
      iconStyle: 'bg-bubblegum/80 text-peacock ring-1 ring-ballet/60',
      border: 'border-ballet/60',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Vibrant Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-peacock via-spruce to-sapphire p-5 text-lace shadow-md sm:px-6 sm:py-5">
        <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-ballet/30 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-14 left-1/3 h-40 w-40 rounded-full bg-lace/25 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-lace/85">
              Workspace Overview
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white! sm:text-3xl">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-arctic">
              Here is what is happening across your workspace.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-lace px-4 py-2.5 text-sm font-bold text-peacock shadow-sm transition hover:bg-bubblegum"
          >
            Explore Projects
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, accent, iconStyle, border }) => (
          <div
            key={label}
            className={`relative overflow-hidden rounded-2xl border ${border} bg-white/95 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
          >
            <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accent}`} />
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-sm font-semibold text-spruce">{label}</span>
              <span className={`rounded-xl p-2 ${iconStyle}`}>
                <Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-peacock sm:text-3xl">{value}</p>
          </div>
        ))}
      </div>

      {/* Status & Priority Breakdowns */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-arctic bg-white/95 p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-peacock">Tasks by Status</h2>
            <span className="rounded-full bg-arctic/60 px-2.5 py-0.5 text-xs font-semibold text-spruce">
              Distribution
            </span>
          </div>
          <div className="space-y-2.5">
            {STATUS_KEYS.map((status) => {
              const count = countsByStatus[status] || 0;
              const pct = count === 0 ? 0 : Math.max(6, Math.round((count / totalStatusCount) * 100));
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <Badge label={status} />
                    <span className="font-bold text-peacock">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${STATUS_BAR_COLORS[status]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-arctic bg-white/95 p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-peacock">Tasks by Priority</h2>
            <span className="rounded-full bg-lace px-2.5 py-0.5 text-xs font-semibold text-peacock ring-1 ring-sage/50">
              Urgency
            </span>
          </div>
          <div className="space-y-2.5">
            {PRIORITY_KEYS.map((priority) => {
              const count = countsByPriority[priority] || 0;
              const pct = count === 0 ? 0 : Math.max(6, Math.round((count / totalPriorityCount) * 100));
              return (
                <div key={priority} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <Badge label={priority} />
                    <span className="font-bold text-peacock">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${PRIORITY_BAR_COLORS[priority]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Upcoming Due Tasks */}
      <div className="rounded-2xl border border-arctic bg-white/95 p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-bubblegum/70 text-peacock">
              <Calendar className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-peacock">Upcoming Due Tasks (Next 7 Days)</h2>
          </div>
          <Link
            to="/my-tasks"
            className="inline-flex items-center gap-1 rounded-lg bg-arctic/50 px-3 py-1.5 text-xs font-bold text-peacock transition hover:bg-sapphire/40"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {upcomingTasks.length === 0 ? (
          <EmptyState
            title="No upcoming deadlines"
            description="You have no open tasks due in the next 7 days."
          />
        ) : (
          <div className="divide-y divide-arctic/60">
            {upcomingTasks.map((task) => (
              <Link
                key={task._id}
                to={`/tasks/${task._id}`}
                className="flex flex-col justify-between gap-2 rounded-lg px-2 py-3 transition hover:bg-lace/45 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-peacock">{task.title}</p>
                  <p className="text-xs font-medium text-spruce">{task.projectId?.name}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge label={task.priority} />
                  <Badge label={task.status} />
                  <span className="flex items-center gap-1 rounded-full bg-lace px-2.5 py-0.5 text-xs font-medium text-peacock">
                    <Calendar className="h-3.5 w-3.5 text-pistachio" />
                    {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Team Summary (Admin / Manager only) */}
      {teamSummary && (
        <div className="rounded-2xl border border-arctic bg-white/95 p-5 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-peacock">Team Workload Summary</h2>
          {teamSummary.length === 0 ? (
            <p className="text-sm text-spruce">No assigned team tasks yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-arctic bg-arctic/35 text-xs uppercase text-spruce">
                  <tr>
                    <th className="py-3 pl-3 pr-4">Member</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4 text-right">Assigned</th>
                    <th className="py-3 px-4 text-right">Completed</th>
                    <th className="py-3 pl-4 pr-3 text-right">Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-arctic/50">
                  {teamSummary.map((row) => (
                    <tr key={row.userId} className="transition hover:bg-lace/35">
                      <td className="py-3 pl-3 pr-4">
                        <p className="font-semibold text-peacock">{row.name}</p>
                        <p className="text-xs text-spruce">{row.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge label={row.role} />
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-peacock">
                        {row.totalTasks}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-spruce">
                        {row.completedTasks}
                      </td>
                      <td className="py-3 pl-4 pr-3 text-right font-semibold text-[#b93c23]">
                        {row.overdueTasks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
