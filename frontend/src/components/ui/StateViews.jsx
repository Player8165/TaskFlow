import { AlertCircle, Inbox } from 'lucide-react';
import Button from './Button';

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-spruce">
      <div className="mb-3 h-9 w-9 animate-spin rounded-full border-3 border-sapphire border-t-peacock" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-sage/80 bg-lace/35 px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-bubblegum/60 text-peacock shadow-xs">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-bold text-peacock">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-spruce">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Failed to load data.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-ballet bg-bubblegum/45 px-6 py-10 text-center">
      <AlertCircle className="mb-2 h-8 w-8 text-[#b93c23]" />
      <p className="text-sm font-semibold text-peacock">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-3">
          Try Again
        </Button>
      )}
    </div>
  );
}
