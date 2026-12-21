import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FolderKanban, Activity, CheckCircle2, AlertTriangle, Calendar } from 'lucide-react';
import api from '../api/axios';
import Badge from '../components/ui/Badge';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StateViews';

const STATUS_KEYS = ['Todo', 'In Progress', 'Review', 'Completed', 'Cancelled'];
const PRIORITY_KEYS = ['Low', 'Medium', 'High', 'Critical'];

export default function DashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/dashboard');
      setData(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingState message="Loading dashboard metrics..." />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  const { cards, countsByStatus, countsByPriority, upcomingTasks, teamSummary } = data;

  const statCards = [
    { label: 'Total Projects', value: cards.totalProjects, icon: FolderKanban, tone: 'text-indigo-600 bg-indigo-50' },
    { label: 'Active Projects', value: cards.activeProjects, icon: Activity, tone: 'text-emerald-600 bg-emerald-50' },
    { label: 'My Open Tasks', value: cards.myOpenTasks, icon: CheckCircle2, tone: 'text-blue-600 bg-blue-50' },
    { label: 'Overdue Tasks', value: cards.overdueTasks, icon: AlertTriangle, tone: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name}</h1>
        <p className="text-sm text-slate-500">Here is what is happening across your workspace.</p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{label}</span>
              <span className={`rounded-lg p-2 ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Status & Priority Breakdowns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Tasks by Status</h2>
          <div className="space-y-3">
            {STATUS_KEYS.map((status) => (
              <div key={status} className="flex items-center justify-between text-sm">
                <Badge label={status} />
                <span className="font-semibold text-slate-800">{countsByStatus[status] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Tasks by Priority</h2>
          <div className="space-y-3">
            {PRIORITY_KEYS.map((priority) => (
              <div key={priority} className="flex items-center justify-between text-sm">
                <Badge label={priority} />
                <span className="font-semibold text-slate-800">
                  {countsByPriority[priority] || 0}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Due Tasks */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Upcoming Due Tasks (Next 7 Days)</h2>
          <Link to="/my-tasks" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            View all
          </Link>
        </div>

        {upcomingTasks.length === 0 ? (
          <EmptyState
            title="No upcoming deadlines"
            description="You have no open tasks due in the next 7 days."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {upcomingTasks.map((task) => (
              <Link
                key={task._id}
                to={`/tasks/${task._id}`}
                className="flex flex-col justify-between gap-2 py-3 transition hover:bg-slate-50 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{task.title}</p>
                  <p className="text-xs text-slate-500">{task.projectId?.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge label={task.priority} />
                  <Badge label={task.status} />
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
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
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Team Workload Summary</h2>
          {teamSummary.length === 0 ? (
            <p className="text-sm text-slate-500">No assigned team tasks yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Member</th>
                    <th className="py-2.5 px-4">Role</th>
                    <th className="py-2.5 px-4 text-right">Assigned</th>
                    <th className="py-2.5 px-4 text-right">Completed</th>
                    <th className="py-2.5 pl-4 text-right">Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teamSummary.map((row) => (
                    <tr key={row.userId}>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">{row.name}</p>
                        <p className="text-xs text-slate-500">{row.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge label={row.role} />
                      </td>
                      <td className="py-3 px-4 text-right font-medium">{row.totalTasks}</td>
                      <td className="py-3 px-4 text-right text-emerald-700">{row.completedTasks}</td>
                      <td className="py-3 pl-4 text-right text-red-600">{row.overdueTasks}</td>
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