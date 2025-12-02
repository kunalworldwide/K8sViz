
export interface K8sResource {
  apiVersion: string;
  kind: string;
  metadata: {
    name: string;
    labels?: Record<string, string>;
    namespace?: string;
  };
  spec?: any;
  data?: any;
  status?: any;
}

export interface Node {
  name: string;
  capacity: { cpu: number; memory: string };
  status: 'Ready' | 'NotReady';
}

export interface RuntimePod {
  id: string;
  name: string;
  nodeName: string;
  status: 'Pending' | 'ContainerCreating' | 'Running' | 'Terminating';
  labels: Record<string, string>;
  restarts: number;
  age: number;
  owner?: string; // e.g., Deployment name
  namespace: string;
}

export interface RuntimeService {
  name: string;
  type: 'ClusterIP' | 'NodePort' | 'LoadBalancer';
  selector: Record<string, string>;
  clusterIP: string;
  ports: Array<{ port: number; targetPort: number }>;
  namespace: string;
}

export interface RuntimeConfigMap {
  name: string;
  data: Record<string, string>;
  namespace: string;
}

export interface ClusterState {
  nodes: Node[];
  pods: RuntimePod[];
  services: RuntimeService[];
  configMaps: RuntimeConfigMap[];
  namespaces: string[];
}

export type ConceptCategory = 'Cluster Architecture' | 'Workloads' | 'Networking' | 'Configuration' | 'Storage';

export interface Flashcard {
  question: string;
  answer: string;
}

export interface Concept {
  id: string;
  title: string;
  category: ConceptCategory;
  icon: string; // Icon name
  oneLiner: string;
  why: string;
  analogy: string;
  template: string; // Initial YAML template
  color: string;
  flashcards?: Flashcard[]; // New optional property
}
