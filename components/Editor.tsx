import React from 'react';
import { Play, Loader2 } from 'lucide-react';

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  onRun: () => void;
  isRunning?: boolean;
}

const Editor: React.FC<EditorProps> = ({ value, onChange, error, onRun, isRunning = false }) => {
  // Handle Cmd+Enter to run
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      onRun();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 font-mono text-sm relative border-r border-slate-800 group">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center space-x-2">
            <span className="text-slate-400 text-xs uppercase tracking-wider font-semibold">YAML Configuration</span>
            <span className="text-slate-600 text-xs">•</span>
            <span className="text-slate-500 text-xs">editor.yaml</span>
        </div>
        
        <button 
            onClick={onRun}
            disabled={isRunning}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-medium transition-colors shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {isRunning ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} fill="currentColor" />}
            <span>Visualize</span>
        </button>
      </div>
      
      <div className="relative flex-1 overflow-hidden">
        <textarea
          className="w-full h-full p-4 bg-transparent text-slate-100 resize-none focus:outline-none font-mono leading-relaxed z-10 relative selection:bg-blue-500/30"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
        />
      </div>

      <div className="absolute bottom-2 right-4 z-20 pointer-events-none opacity-50 text-[10px] text-slate-500 hidden group-hover:block">
        Cmd + Enter to run
      </div>

      {error && (
        <div className="absolute bottom-4 left-4 right-4 p-3 bg-red-900/90 border border-red-500 text-red-100 rounded shadow-lg backdrop-blur text-xs animate-in slide-in-from-bottom-2 z-30">
          <strong>Syntax Error:</strong> {error}
        </div>
      )}
    </div>
  );
};

export default Editor;
