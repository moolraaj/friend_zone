import { useRef } from 'react';

export default function MediaUploadBox({
    id,
    accept = 'image/*',
    previewUrl = null,
    previewType = 'image',
    label = 'Click to upload image',
    sublabel = 'PNG, JPG, JPEG, WEBP',
    onFileSelect,
    onClear,
}) {
    const inputRef = useRef(null);

    const handleChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            onFileSelect?.(file);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file) {
            onFileSelect?.(file);
        }
    };

    const handleClear = (e) => {
        e.stopPropagation();
        if (inputRef.current) {
            inputRef.current.value = '';
        }
        onClear?.();
    };

    return (
        <div className="mt-1">
            <input
                ref={inputRef}
                id={id}
                type="file"
                accept={accept}
                onChange={handleChange}
                className="hidden"
            />

            {previewUrl ? (
                <div className="relative overflow-hidden rounded-[4px] border border-[rgb(128_128_128_/_23%)] bg-[#fff]">
                    {previewType === 'video' ? (
                        <video
                            src={previewUrl}
                            controls
                            className="h-[220px] w-full bg-black object-contain"
                        />
                    ) : (
                        <img
                            src={previewUrl}
                            alt="Upload preview"
                            className="h-[220px] w-full object-contain"
                        />
                    )}

                    <button
                        type="button"
                        onClick={handleClear}
                        title="Remove"
                        aria-label="Remove uploaded media"
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-sm font-bold text-white shadow transition hover:bg-red-600"
                    >
                        ×
                    </button>

                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="absolute bottom-2.5 right-2.5 rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white/95 px-3 py-1 text-xs font-semibold text-[#111827] shadow-sm transition hover:bg-white"
                    >
                        Change
                    </button>
                </div>
            ) : (
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            inputRef.current?.click();
                        }
                    }}
                    className="flex cursor-pointer flex-col items-center justify-center rounded-[4px] border border-dashed border-[rgb(128_128_128_/_23%)] bg-gray-50/60 px-[18px] py-6 text-center transition hover:border-[#0ea5e9] hover:bg-[#6366F1]/5"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6366F1]/25 text-[#111827]">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                            />
                        </svg>
                    </div>
                    <span className="mt-2 text-sm font-semibold text-[#111827]">
                        {label}
                    </span>
                    <span className="mt-0.5 text-xs text-gray-400">{sublabel}</span>
                </div>
            )}
        </div>
    );
}
