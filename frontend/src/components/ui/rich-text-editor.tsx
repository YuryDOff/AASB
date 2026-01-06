'use client';

import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';

export interface RichTextEditorRef {
  focus: () => void;
  getEditor: () => HTMLDivElement | null;
}

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const RichTextEditor = forwardRef<RichTextEditorRef, RichTextEditorProps>(
  ({ value, onChange, placeholder = 'Начните вводить текст...', className = '' }, ref) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const [isFocused, setIsFocused] = useState(false);

    useImperativeHandle(ref, () => ({
      focus: () => editorRef.current?.focus(),
      getEditor: () => editorRef.current,
    }));

    useEffect(() => {
      if (editorRef.current) {
        const currentHtml = editorRef.current.innerHTML || '';
        if (currentHtml !== value) {
          editorRef.current.innerHTML = value || '';
        }
      }
    }, [value]);

    const handleInput = () => {
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML || '');
      }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const text = e.clipboardData.getData('text/plain');
      document.execCommand('insertText', false, text);
    };

    return (
      <div className={`relative ${className}`}>
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          onPaste={handlePaste}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`
            min-h-[500px] w-full p-4 border rounded-lg
            focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500
            ${isFocused ? 'bg-white' : 'bg-gray-50'}
          `}
          style={{
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
          }}
          data-placeholder={placeholder}
        />
        <style jsx>{`
          [contenteditable][data-placeholder]:empty:before {
            content: attr(data-placeholder);
            color: #9ca3af;
            pointer-events: none;
          }
          [contenteditable] h1 {
            font-size: 2em;
            font-weight: bold;
            margin: 0.67em 0;
          }
          [contenteditable] h2 {
            font-size: 1.5em;
            font-weight: bold;
            margin: 0.75em 0;
          }
          [contenteditable] h3 {
            font-size: 1.17em;
            font-weight: bold;
            margin: 0.83em 0;
          }
          [contenteditable] ul, [contenteditable] ol {
            margin: 1em 0;
            padding-left: 2em;
          }
        `}</style>
      </div>
    );
  }
);

RichTextEditor.displayName = 'RichTextEditor';
