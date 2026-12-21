import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-peacock/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-arctic bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-arctic/70 bg-gradient-to-r from-arctic/40 via-white to-lace/50 px-5 py-4">
          <h3 className="text-base font-bold text-peacock">{title}</h3>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-spruce transition hover:bg-bubblegum/50 hover:text-peacock"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
