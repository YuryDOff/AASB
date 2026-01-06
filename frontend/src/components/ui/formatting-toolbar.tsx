'use client';

import { useRef, useEffect, useState } from 'react';
import { Button } from './button';
import { clsx } from 'clsx';

interface FormattingToolbarProps {
  editorRef: React.RefObject<HTMLDivElement | null>;
}

export function FormattingToolbar({ editorRef }: FormattingToolbarProps) {
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);

  useEffect(() => {
    const updateToolbar = () => {
      setIsBold(document.queryCommandState('bold'));
      setIsItalic(document.queryCommandState('italic'));
      setIsUnderline(document.queryCommandState('underline'));
    };

    const handleSelectionChange = () => updateToolbar();
    const handleKeyUp = () => updateToolbar();
    const handleMouseUp = () => updateToolbar();

    document.addEventListener('selectionchange', handleSelectionChange);
    document.addEventListener('keyup', handleKeyUp);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      document.removeEventListener('keyup', handleKeyUp);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const execCommand = (command: string, value: string | boolean = false) => {
    document.execCommand(command, false, value as string);
    if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  const formatHeading = (level: number) => {
    const tag = `h${level}`;
    if (document.queryCommandState('formatBlock') && document.queryCommandValue('formatBlock') === tag) {
      execCommand('formatBlock', false);
      execCommand('formatBlock', '<div>');
    } else {
      execCommand('formatBlock', `<${tag}>`);
    }
  };

  return (
    <div className="border-b border-gray-200 bg-gray-50 p-2 flex flex-wrap gap-1">
      {/* Text Formatting */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('bold')}
        className={clsx(isBold && 'bg-purple-100 text-purple-700')}
        title="Жирный (Ctrl+B)"
      >
        <strong>B</strong>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('italic')}
        className={clsx(isItalic && 'bg-purple-100 text-purple-700')}
        title="Курсив (Ctrl+I)"
      >
        <em>I</em>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('underline')}
        className={clsx(isUnderline && 'bg-purple-100 text-purple-700')}
        title="Подчеркнутый (Ctrl+U)"
      >
        <u>U</u>
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1" />

      {/* Headings */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => formatHeading(1)}
        className="text-sm font-semibold"
        title="Заголовок 1"
      >
        H1
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => formatHeading(2)}
        className="text-sm font-semibold"
        title="Заголовок 2"
      >
        H2
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => formatHeading(3)}
        className="text-sm font-semibold"
        title="Заголовок 3"
      >
        H3
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1" />

      {/* Lists */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('insertUnorderedList')}
        title="Маркированный список"
      >
        •
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('insertOrderedList')}
        title="Нумерованный список"
      >
        1.
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1" />

      {/* Alignment */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('justifyLeft')}
        title="Выровнять по левому краю"
      >
        ⬅
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('justifyCenter')}
        title="Выровнять по центру"
      >
        ⬌
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('justifyRight')}
        title="Выровнять по правому краю"
      >
        ➡
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1" />

      {/* Other */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => execCommand('removeFormat')}
        className="text-sm"
        title="Убрать форматирование"
      >
        Очистить
      </Button>
    </div>
  );
}
