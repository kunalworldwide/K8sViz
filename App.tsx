import React, { useState, useEffect, useCallback } from 'react';
import Editor from './components/Editor';
import Visualizer from './components/Visualizer';
import ConceptCard from './components/ConceptCard';
import Sidebar from './components/Sidebar';
import { CONCEPTS, INITIAL_NODES } from './constants';
import { parseYaml } from './utils/parser';
import { ClusterState, RuntimePod, RuntimeService, RuntimeConfigMap, Node } from './types';

function App() {
  // State
  const [activeConceptId, setActiveConceptId] = useState('pod');
  const [yamlContent, setYamlContent] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [isApplying, setIsApplying] = useState(false);
  
  // Mock Cluster State
  const [clusterState, setClusterState] = useState<ClusterState>({
    nodes: INITIAL_NODES,
    pods: [],
    services: [],
    configMaps: [],
    namespaces: ['default', 'kube-system']
  });

  const activeConcept = CONCEPTS.find(c => c.id === activeConceptId) || CONCEPTS[0];

  // Load template when concept changes
  useEffect(() => {
    setYamlContent(activeConcept.template);
    // Optional: clear state on concept switch to isolate learning environments
    setClusterState(prev => ({ 
        ...prev, 
        pods: [], 
        services: [], 
        configMaps: [] 
    }));
    setParseError(null);
  }, [activeConcept]);

  const handleConceptSelect = (id: string) => {
    setActiveConceptId(id);
  };

  // The Engine: Process YAML and update state
  const handleVisualize = useCallback(() => {
    setIsApplying(true);
    setParseError(null);

    // Simulate network delay for realism
    setTimeout(() => {
        try {
            if (!yamlContent.trim()) {
                setIsApplying(false);
                return;
            }

            const resources = parseYaml(yamlContent);
            
            // Simulating a "reconciliation loop"
            // Start with base nodes, but allow modification
            const newNodes: Node[] = [...INITIAL_NODES];
            
            const newPods: RuntimePod[] = [...clusterState.pods];
            const newServices: RuntimeService[] = [...clusterState.services];
            const newConfigMaps: RuntimeConfigMap[] = [...clusterState.configMaps];
            const newNamespaces = new Set(clusterState.namespaces);
            
            // Simple replace logic for demo purposes (clear previous of same type if we want to be strict, but append is fine for now)
            // Actually, let's clear to keep the "Playground" feel clean per run
            newPods.length = 0;
            newServices.length = 0;
            newConfigMaps.length = 0;

            let podCounter = 0;

            resources.forEach(res => {
                const ns = res.metadata.namespace || 'default';
                newNamespaces.add(ns);

                if (res.kind === 'Namespace') {
                    newNamespaces.add(res.metadata.name);
                } else if (res.kind === 'Node') {
                    const existingIndex = newNodes.findIndex(n => n.name === res.metadata.name);
                    const nodeData: Node = {
                        name: res.metadata.name,
                        capacity: res.status?.capacity || { cpu: 4, memory: '8Gi' },
                        status: 'Ready'
                    };
                    if (existingIndex >= 0) {
                        newNodes[existingIndex] = nodeData;
                    } else {
                        newNodes.push(nodeData);
                    }
                } else if (res.kind === 'Pod') {
                    newPods.push({
                        id: `pod-${podCounter++}`,
                        name: res.metadata.name,
                        nodeName: newNodes[podCounter % newNodes.length].name, 
                        status: 'Running',
                        labels: res.metadata.labels || {},
                        restarts: 0,
                        age: 0,
                        namespace: ns
                    });
                } else if (res.kind === 'Deployment' || res.kind === 'ReplicaSet') {
                    const replicas = res.spec?.replicas || 1;
                    const template = res.spec?.template;
                    const labels = template?.metadata?.labels || res.metadata.labels || {};
                    const deployName = res.metadata.name;
                    
                    for(let i=0; i<replicas; i++) {
                        newPods.push({
                            id: `deploy-${deployName}-${i}`,
                            name: `${deployName}-${Math.random().toString(36).substring(7)}`,
                            nodeName: newNodes[(podCounter + i) % newNodes.length].name,
                            status: 'Running',
                            labels: labels,
                            restarts: 0,
                            age: 0,
                            owner: deployName,
                            namespace: ns
                        });
                    }
                    podCounter += replicas;
                } else if (res.kind === 'DaemonSet') {
                    // One pod per node
                    const template = res.spec?.template;
                    const labels = template?.metadata?.labels || res.metadata.labels || {};
                    const dsName = res.metadata.name;

                    newNodes.forEach((node) => {
                         newPods.push({
                            id: `ds-${dsName}-${node.name}`,
                            name: `${dsName}-${node.name.replace('node-', '')}`,
                            nodeName: node.name,
                            status: 'Running',
                            labels: labels,
                            restarts: 0,
                            age: 0,
                            owner: dsName,
                            namespace: ns
                        });
                    });
                } else if (res.kind === 'Service') {
                    newServices.push({
                        name: res.metadata.name,
                        type: res.spec?.type || 'ClusterIP',
                        selector: res.spec?.selector || {},
                        clusterIP: '10.96.0.' + Math.floor(Math.random() * 255),
                        ports: res.spec?.ports || [],
                        namespace: ns
                    });
                } else if (res.kind === 'ConfigMap') {
                    newConfigMaps.push({
                        name: res.metadata.name,
                        data: res.data || {},
                        namespace: ns
                    });
                }
            });

            setClusterState(prev => ({
                ...prev,
                nodes: newNodes,
                pods: newPods,
                services: newServices,
                configMaps: newConfigMaps,
                namespaces: Array.from(newNamespaces)
            }));

            // Mark as completed if successful
            if (!completedIds.includes(activeConceptId)) {
                setCompletedIds(prev => [...prev, activeConceptId]);
            }

        } catch (err: any) {
            setParseError(err.message);
        } finally {
            setIsApplying(false);
        }
    }, 400); 
  }, [yamlContent, activeConceptId, completedIds, clusterState]);


  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 flex overflow-hidden font-sans selection:bg-cyan-500/30">
      
      {/* Left Sidebar */}
      <Sidebar 
        concepts={CONCEPTS} 
        activeId={activeConceptId} 
        onSelect={handleConceptSelect}
        completedIds={completedIds}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top: Editor & Visualizer */}
        <div className="flex-1 flex overflow-hidden">
            {/* Middle: Editor */}
            <div className="w-1/3 min-w-[450px] h-full flex flex-col z-10 shadow-xl border-r border-slate-800">
                <Editor 
                    value={yamlContent} 
                    onChange={setYamlContent} 
                    error={parseError}
                    onRun={handleVisualize}
                    isRunning={isApplying}
                />
            </div>

            {/* Right: Visualizer */}
            <div className="flex-1 h-full bg-slate-900 relative">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-20"></div>
                <Visualizer state={clusterState} />
            </div>
        </div>

        {/* Bottom: Concept Card/Instructions */}
        <div className="h-[300px] border-t border-slate-800 z-40 bg-slate-900 shadow-[0_-4px_20px_rgba(0,0,0,0.2)]">
            <ConceptCard concept={activeConcept} />
        </div>
      </div>

    </div>
  );
}

export default App;
