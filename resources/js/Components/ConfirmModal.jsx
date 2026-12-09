export default function ConfirmModal({
    open,
    title = 'Confirm Action',
    message = 'Are you sure you want to continue?',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    danger = true,
    processing = false,
    onConfirm,
    onCancel,
}) {
    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-[18px] backdrop-blur-[1px]"
            role="dialog"
            aria-modal="true"
        >
            <div className="w-full max-w-md rounded-[6px] border border-[rgb(128_128_128_/_23%)] bg-white p-6 shadow-xl">
                <h3
                    className={`font-heading text-lg font-bold uppercase ${
                        danger ? 'text-red-600' : 'text-[#6366F1]'
                    }`}
                >
                    {title}
                </h3>
                <p className="mt-2 text-[#111827]">{message}</p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={processing}
                        className="rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-white px-5 py-2 font-semibold text-[#111827] transition hover:bg-[#fff] disabled:opacity-50"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className={`rounded-[4px] px-5 py-2 font-semibold text-[#fff] transition disabled:opacity-50 ${
                            danger
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-[#6366F1] hover:bg-[#4F46E5]'
                        }`}
                    >
                        {processing ? 'Please wait...' : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
