import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bold, Italic, Link, List, ListOrdered } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const saveSelection = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) {
      selectionRef.current = range.cloneRange();
    }
  };

  const updateActiveFormats = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || !editor.contains(selection.anchorNode)) return;
    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      insertUnorderedList: document.queryCommandState('insertUnorderedList'),
      insertOrderedList: document.queryCommandState('insertOrderedList'),
    });
  };

  const restoreSelection = () => {
    const editor = editorRef.current;
    const savedRange = selectionRef.current;
    if (!editor) return;
    editor.focus();
    if (!savedRange || !editor.contains(savedRange.commonAncestorContainer)) return;
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(savedRange);
  };

  const command = (name: string, commandValue?: string) => {
    restoreSelection();
    if (!document.execCommand(name, false, commandValue)) return;
    saveSelection();
    updateActiveFormats();
    onChange(editorRef.current?.innerHTML || '');
  };

  const addLink = () => {
    restoreSelection();
    const url = window.prompt('Masukkan URL (https://...)');
    if (url && /^https?:\/\//i.test(url)) command('createLink', url);
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-300">Isi berita</label>
      <div className="overflow-hidden rounded-xl border border-amber-400/15 bg-white/[0.04] focus-within:border-amber-400/50">
        <div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b border-white/10 bg-[#0d1017] p-2">
          <ToolbarButton label="Tebal" active={activeFormats.bold} onClick={() => command('bold')}>
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton label="Miring" active={activeFormats.italic} onClick={() => command('italic')}>
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Garis bawah"
            active={activeFormats.underline}
            onClick={() => command('underline')}
          >
            <span className="text-sm font-bold underline">U</span>
          </ToolbarButton>
          <ToolbarButton
            label="Poin / bullet"
            active={activeFormats.insertUnorderedList}
            onClick={() => command('insertUnorderedList')}
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Angka / numbering"
            active={activeFormats.insertOrderedList}
            onClick={() => command('insertOrderedList')}
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton label="Tautan" onClick={addLink}>
            <Link className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div
          ref={editorRef}
          contentEditable
          onInput={() => {
            saveSelection();
            updateActiveFormats();
            onChange(editorRef.current?.innerHTML || '');
          }}
          onMouseUp={() => {
            saveSelection();
            updateActiveFormats();
          }}
          onKeyUp={() => {
            saveSelection();
            updateActiveFormats();
          }}
          onBlur={() => {
            saveSelection();
            updateActiveFormats();
            onChange(editorRef.current?.innerHTML || '');
          }}
          data-placeholder="Tulis isi artikel..."
          className="rich-editor min-h-64 max-h-[55vh] overflow-y-auto p-3.5 text-sm leading-7 text-white outline-none sm:min-h-80"
          role="textbox"
          aria-multiline="true"
        />
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500">
        Format hasil copy dari Word/Google Docs tetap dipertahankan.
      </p>
    </div>
  );
}

function ToolbarButton({
  label,
  active = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`rounded-lg p-2 transition-colors ${
        active
          ? 'bg-amber-400 text-slate-950'
          : 'text-slate-300 hover:bg-amber-400/15 hover:text-amber-300'
      }`}
    >
      {children}
    </button>
  );
}
