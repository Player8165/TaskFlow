import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="taskflow-auth-bg flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md rounded-3xl border border-arctic bg-white/95 p-10 shadow-xl">
        <p className="inline-flex rounded-full bg-bubblegum/80 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-peacock">
          404 Error
        </p>
        <h1 className="mt-4 text-3xl font-extrabold text-peacock">Page not found</h1>
        <p className="mt-2 text-sm text-spruce">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/dashboard" className="mt-6 inline-block">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
