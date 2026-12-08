import { useEffect, useRef } from 'react';

export default function RichTextEditor({ value = '', onChange, placeholder = 'Write your paragraph or caption...' }) {
    const editorRef = useRef(null);

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || '';
        }
    }, [value]);

    const exec = (command, arg = null) => {
        editorRef.current?.focus();
        document.execCommand(command, false, arg);
        onChange(editorRef.current?.innerHTML || '');
    };

    return (
        <div className="mt-1 overflow-hidden rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 border-b border-[rgb(128_128_128_/_23%)] bg-gray-50 px-2.5 py-1.5">
                <button
                    type="button"
                    onClick={() => exec('bold')}
                    className="rounded-[3px] px-2.5 py-1 text-xs font-bold text-[#222222] hover:bg-gray-200"
                    title="Bold"
                >
                    B
                </button>
                <button
                    type="button"
                    onClick={() => exec('italic')}
                    className="rounded-[3px] px-2.5 py-1 text-xs italic text-[#222222] hover:bg-gray-200"
                    title="Italic"
                >
                    I
                </button>
                <button
                    type="button"
                    onClick={() => exec('underline')}
                    className="rounded-[3px] px-2.5 py-1 text-xs underline text-[#222222] hover:bg-gray-200"
                    title="Underline"
                >
                    U
                </button>
                <button
                    type="button"
                    onClick={() => exec('insertUnorderedList')}
                    className="rounded-[3px] px-2.5 py-1 text-xs font-medium text-[#222222] hover:bg-gray-200"
                    title="Bullet List"
                >
                    • List
                </button>
                <button
                    type="button"
                    onClick={() => exec('removeFormat')}
                    className="rounded-[3px] px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-200"
                    title="Clear Formatting"
                >
                    Clear
                </button>
            </div>

            {/* Editable Area */}
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={(e) => onChange(e.currentTarget.innerHTML)}
                data-placeholder={placeholder}
                className="min-h-[120px] px-[18px] py-2.5 text-base text-[#222222] focus:outline-none [&:empty:before]:text-gray-400 [&:empty:before]:content-[attr(data-placeholder)]"
            />
        </div>
    );
}
