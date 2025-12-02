import React, { useMemo } from 'react';
import { ClusterState, RuntimePod, RuntimeService, Node } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { FileJson, Cloud, LayoutGrid } from 'lucide-react';

interface VisualizerProps {
  state: ClusterState;
}

const Visualizer: React.FC<VisualizerProps> = ({ state }) => {
  const { nodes, pods, services, configMaps, namespaces } = state;

  const podsByNode = useMemo(() => {
    const map = new Map<string, RuntimePod[]>();
    nodes.forEach(n => map.set(n.name, []));
    pods.forEach(p => {
      const list = map.get(p.nodeName);
      if (list) list.push(p);
    });
    return map;
  }, [nodes, pods]);

  // Determine connections (Service -> Pods)
  const connections = useMemo(() => {
    const lines: { startX: number, startY: number, endX: number, endY: number, id: string }[] = [];
    
    services.forEach((svc, i) => {
        const matchedPods = pods.filter(p => {
            if (!svc.selector) return false;
            // Match selector AND namespace
            if (p.namespace !== svc.namespace) return false;
            return Object.entries(svc.selector).every(([k, v]) => p.labels[k] === v);
        });

        const svcX = 140 + i * 180; // Adjusted for padding inside cluster box
        const svcY = 140; // Adjusted relative to cluster box

        matchedPods.forEach((p, j) => {
            const nodeIndex = nodes.findIndex(n => n.name === p.nodeName);
            if (nodeIndex === -1) return;

            // Coordinates need to match the rendered DOM structure approximation
            const nodeX = 90 + nodeIndex * 330; 
            const nodeY = 300;
            const podRow = Math.floor(j / 3);
            const podCol = j % 3;
            const podX = nodeX + 20 + podCol * 90;
            const podY = nodeY + 50 + podRow * 90;

            lines.push({
                id: `${svc.name}-${p.id}`,
                startX: svcX + 75,
                startY: svcY + 40,
                endX: podX + 40,
                endY: podY,
            });
        });
    });
    return lines;
  }, [services, pods, nodes]);

  return (
    <div className="w-full h-full bg-slate-900 p-8 overflow-auto relative">
      <div className="absolute top-4 right-4 flex space-x-4 bg-slate-800/50 p-2 rounded-lg border border-slate-700 z-50">
        <div className="flex items-center space-x-2">
           <div className="w-2.5 h-2.5 bg-k8s-pod rounded-full"></div>
           <span className="text-[10px] uppercase font-bold text-slate-400">Pod</span>
        </div>
        <div className="flex items-center space-x-2">
           <div className="w-2.5 h-2.5 bg-k8s-service rounded-full"></div>
           <span className="text-[10px] uppercase font-bold text-slate-400">Service</span>
        </div>
        <div className="flex items-center space-x-2">
           <div className="w-2.5 h-2.5 bg-k8s-configmap rounded-full"></div>
           <span className="text-[10px] uppercase font-bold text-slate-400">ConfigMap</span>
        </div>
      </div>

      <div className="min-w-[1100px] min-h-[700px] relative pt-8">
        
        {/* Cluster Boundary */}
        <div className="border-2 border-dashed border-slate-700/60 rounded-3xl p-8 relative bg-slate-900/30">
            {/* Cluster Label */}
            <div className="absolute -top-4 left-8 bg-slate-900 px-3 py-1 text-slate-500 font-mono text-xs font-bold uppercase tracking-widest flex items-center gap-2 border border-slate-800 rounded shadow-sm">
                <Cloud size={14} className="text-blue-500" /> 
                Kubernetes Cluster
            </div>

            {/* Active Namespaces Bar */}
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-800/50">
                <div className="text-[10px] uppercase font-bold text-slate-600 flex items-center gap-2">
                    <LayoutGrid size={12} /> Active Namespaces:
                </div>
                <div className="flex gap-2">
                    {namespaces.map(ns => (
                        <motion.span 
                            key={ns}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="px-2.5 py-1 rounded-md border border-k8s-namespace/30 text-k8s-namespace text-[11px] font-mono bg-k8s-namespace/5 flex items-center shadow-sm"
                        >
                            {ns}
                        </motion.span>
                    ))}
                </div>
            </div>

            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                <AnimatePresence>
                {connections.map(conn => (
                    <motion.path
                        key={conn.id}
                        d={`M ${conn.startX} ${conn.startY} C ${conn.startX} ${conn.startY + 50}, ${conn.endX} ${conn.endY - 50}, ${conn.endX} ${conn.endY}`}
                        stroke="#22c55e"
                        strokeWidth="1.5"
                        fill="none"
                        strokeDasharray="4 4"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.4 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                    />
                ))}
                </AnimatePresence>
            </svg>

            {/* ConfigMaps Area (Floating Right inside Cluster) */}
            <div className="absolute top-24 right-10 w-48 flex flex-col gap-3 z-20">
                <AnimatePresence>
                    {configMaps.map((cm) => (
                        <motion.div
                            key={cm.name}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-slate-800/90 border border-k8s-configmap/40 rounded-lg p-3 shadow-lg backdrop-blur-sm"
                        >
                            <div className="flex items-center space-x-2 mb-2">
                                <FileJson size={14} className="text-k8s-configmap" />
                                <span className="text-xs font-bold text-slate-200">{cm.name}</span>
                            </div>
                            <div className="space-y-1">
                                {Object.keys(cm.data).map(k => (
                                    <div key={k} className="flex justify-between text-[10px]">
                                        <span className="text-slate-400 truncate w-16">{k}:</span>
                                        <span className="text-slate-300 font-mono truncate w-20 text-right">{cm.data[k]}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Services Area */}
            <div className="flex space-x-8 mb-16 pl-12 h-24 items-center">
                <AnimatePresence>
                {services.map((svc) => (
                    <motion.div
                        key={svc.name}
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="w-[160px] h-[90px] rounded-lg glass-panel border-k8s-service/50 flex flex-col items-center justify-center relative z-20 shadow-xl shadow-k8s-service/5"
                    >
                        <div className="absolute -top-3 bg-slate-900 border border-k8s-service text-k8s-service text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                            Service
                        </div>
                        <div className="font-mono text-sm font-bold text-slate-200">{svc.name}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{svc.type}</div>
                        <div className="text-[9px] text-k8s-service mt-1 font-mono">{svc.clusterIP}</div>
                        <div className="absolute bottom-1 right-2 text-[9px] text-slate-600">{svc.namespace}</div>
                    </motion.div>
                ))}
                </AnimatePresence>
            </div>

            {/* Nodes Area */}
            <div className="flex space-x-8 pl-8 flex-wrap gap-y-8">
            {nodes.map((node, i) => (
                <div key={node.name} className="w-[320px] min-h-[420px] bg-slate-800/40 border border-slate-700/80 rounded-xl p-4 relative shadow-2xl shadow-black/20">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-700/50">
                        <div className="flex items-center space-x-2">
                            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse"></div>
                            <span className="font-semibold text-slate-200 text-sm">{node.name}</span>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] text-slate-500 font-mono">cpu: {node.capacity.cpu}</span>
                            <span className="text-[10px] text-slate-500 font-mono">mem: {node.capacity.memory}</span>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3">
                        <AnimatePresence>
                        {(podsByNode.get(node.name) || []).map((pod) => (
                            <motion.div
                                layoutId={pod.id}
                                key={pod.id}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                className="w-[90px] h-[90px] bg-slate-900/80 border border-k8s-pod/40 rounded-lg flex flex-col items-center justify-between p-2 relative shadow-md group hover:border-k8s-pod transition-all hover:-translate-y-1 cursor-pointer overflow-hidden"
                            >
                                {/* Namespace Badge */}
                                {pod.namespace !== 'default' && (
                                    <div className="absolute top-0 left-0 bg-slate-800 text-[7px] px-1 text-slate-400 rounded-br border-b border-r border-slate-700/50">
                                        {pod.namespace}
                                    </div>
                                )}

                                {/* Pod Status Dot */}
                                <div className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${pod.status === 'Running' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                
                                <div className="flex-1 flex items-center justify-center pt-2">
                                    <div className="w-8 h-8 rounded bg-k8s-pod/10 flex items-center justify-center text-k8s-pod">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                                    </div>
                                </div>
                                
                                <div className="w-full text-center">
                                    <div className="text-[9px] text-slate-300 font-bold font-mono truncate w-full leading-tight mb-0.5">
                                        {pod.name}
                                    </div>
                                    <div className="text-[8px] text-slate-500 font-mono truncate w-full">
                                        {Object.keys(pod.labels)[0]}:{Object.values(pod.labels)[0]}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                        </AnimatePresence>
                    </div>
                </div>
            ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Visualizer;
