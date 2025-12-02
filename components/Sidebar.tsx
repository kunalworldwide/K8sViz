import React, { useMemo } from 'react';
import { Concept, ConceptCategory } from '../types';
import { Box, Layers, Network, CheckCircle2, Server, LayoutGrid, Ghost, FileJson, ChevronDown } from 'lucide-react';

interface SidebarProps {
  concepts: Concept[];
  activeId: string;
  onSelect: (id: string) => void;
  completedIds: string[];
}

const CategoryIcon = ({ icon, className }: { icon: string, className?: string }) => {
    switch(icon) {
        case 'Box': return <Box size={16} className={className} />;
        case 'Layers': return <Layers size={16} className={className} />;
        case 'Network': return <Network size={16} className={className} />;
        case 'Server': return <Server size={16} className={className} />;
        case 'LayoutGrid': return <LayoutGrid size={16} className={className} />;
        case 'Ghost': return <Ghost size={16} className={className} />;
        case 'FileJson': return <FileJson size={16} className={className} />;
        default: return <Box size={16} className={className} />;
    }
};

const Sidebar: React.FC<SidebarProps> = ({ concepts, activeId, onSelect, completedIds }) => {
  
  const groupedConcepts = useMemo(() => {
    const groups: Record<string, Concept[]> = {};
    const order: ConceptCategory[] = ['Cluster Architecture', 'Workloads', 'Networking', 'Configuration', 'Storage'];
    
    // Initialize groups in order
    order.forEach(cat => groups[cat] = []);
    
    concepts.forEach(c => {
        if (!groups[c.category]) groups[c.category] = [];
        groups[c.category].push(c);
    });
    
    return groups;
  }, [concepts]);

  return (
    <div className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-full flex-shrink-0">
      <div className="p-5 border-b border-slate-800 bg-slate-900/50">
        <div className="flex items-center space-x-2">
           <div className="bg-gradient-to-tr from-blue-600 to-cyan-500 p-1.5 rounded-lg shadow-lg shadow-blue-500/20">
             <Network className="text-white" size={20} />
           </div>
           <div>
               <span className="font-bold text-lg tracking-tight text-white block leading-none">K8s<span className="text-blue-400">Viz</span></span>
               <span className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">Interactive Docs</span>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-6">
        {Object.entries(groupedConcepts).map(([category, items]) => {
            if (items.length === 0) return null;
            
            return (
                <div key={category} className="space-y-1">
                    <div className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center justify-between">
                        {category}
                    </div>
                    {items.map(c => {
                        const isActive = activeId === c.id;
                        const isCompleted = completedIds.includes(c.id);
                        
                        return (
                            <button
                                key={c.id}
                                onClick={() => onSelect(c.id)}
                                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all group relative overflow-hidden ${
                                    isActive 
                                    ? 'bg-blue-600/10 text-blue-100 border border-blue-500/20' 
                                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
                                }`}
                            >
                                <div className="flex items-center space-x-3 z-10">
                                    <span className={`p-1.5 rounded-md transition-colors ${isActive ? 'bg-blue-500 text-white shadow-sm' : 'bg-slate-800 text-slate-500 group-hover:text-slate-300'}`}>
                                        <CategoryIcon icon={c.icon} />
                                    </span>
                                    <span className={`font-medium ${isActive ? 'text-white' : ''}`}>{c.title}</span>
                                </div>
                                
                                {isCompleted && !isActive && (
                                    <CheckCircle2 size={14} className="text-emerald-500 z-10" />
                                )}
                            </button>
                        );
                    })}
                </div>
            );
        })}
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-900/30 backdrop-blur-sm">
        <div className="flex justify-between items-end mb-2">
            <div className="text-xs font-semibold text-slate-400">Progress</div>
            <div className="text-xs font-mono text-emerald-400">{Math.round((completedIds.length / concepts.length) * 100)}%</div>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
                className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full transition-all duration-700 ease-out" 
                style={{ width: `${(completedIds.length / Math.max(concepts.length, 1)) * 100}%` }}
            ></div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
