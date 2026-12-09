import { useEffect } from 'react';

export default function Toaster({ toasts, onDismiss }) {
    useEffect(() => {
        if (!toasts.length) return;

        const timers = toasts.map((toast) =>
            setTimeout(() => {
                onDismiss(toast.id);
            }, 3000)
        );

        return () => {
            timers.forEach((timer) => clearTimeout(timer));
        };
    }, [toasts, onDismiss]);

    if (!toasts.length) return null;

    return (
        <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2.5">
            {toasts.map((toast) => {
                const isError = toast.type === 'error';
                return (
                    <div
                        key={toast.id}
                        role="status"
                        className="pointer-events-auto flex items-start justify-between gap-3 rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white p-3.5 shadow-lg"
                    >
                        <div className="flex items-start gap-2.5">
                            <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                                    isError ? 'bg-red-600' : 'bg-[#6366F1]'
                                }`}
                            >
                                {isError ? '!' : '✓'}
                            </span>
                            <p className="text-sm font-medium text-[#111827]">
                                {toast.message}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => onDismiss(toast.id)}
                            aria-label="Close notification"
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] text-sm font-bold text-[#111827] transition hover:bg-gray-100"
                        >
                            ×
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
