import { Concept, Node } from './types';

export const INITIAL_NODES: Node[] = [
  { name: 'node-worker-1', capacity: { cpu: 4, memory: '8Gi' }, status: 'Ready' },
  { name: 'node-worker-2', capacity: { cpu: 4, memory: '8Gi' }, status: 'Ready' },
  { name: 'node-worker-3', capacity: { cpu: 4, memory: '8Gi' }, status: 'Ready' },
];

const TEMPLATE_NAMESPACE = `apiVersion: v1
kind: Namespace
metadata:
  name: dev-environment
  labels:
    team: engineering`;

const TEMPLATE_NODE = `apiVersion: v1
kind: Node
metadata:
  name: node-worker-new
  labels:
    role: worker
status:
  capacity:
    cpu: "4"
    memory: "16Gi"`;

const TEMPLATE_CONTROL_PLANE = `# This represents the API Server
# usually found in /etc/kubernetes/manifests
apiVersion: v1
kind: Pod
metadata:
  name: kube-apiserver
  namespace: kube-system
  labels:
    component: kube-apiserver
    tier: control-plane
spec:
  containers:
  - name: kube-apiserver
    image: registry.k8s.io/kube-apiserver:v1.28.0
    command:
    - kube-apiserver
    - --advertise-address=192.168.1.2`;

const TEMPLATE_SCHEDULER = `# The decision maker
apiVersion: v1
kind: Pod
metadata:
  name: kube-scheduler
  namespace: kube-system
  labels:
    component: kube-scheduler
    tier: control-plane
spec:
  containers:
  - name: kube-scheduler
    image: registry.k8s.io/kube-scheduler:v1.28.0`;

const TEMPLATE_CONTROLLER_MGR = `# The reconciliation loop runner
apiVersion: v1
kind: Pod
metadata:
  name: kube-controller-manager
  namespace: kube-system
  labels:
    component: kube-controller-manager
    tier: control-plane
spec:
  containers:
  - name: kube-controller-manager
    image: registry.k8s.io/kube-controller-manager:v1.28.0`;

const TEMPLATE_ETCD = `# The cluster brain (storage)
apiVersion: v1
kind: Pod
metadata:
  name: etcd-0
  namespace: kube-system
  labels:
    component: etcd
    tier: control-plane
spec:
  containers:
  - name: etcd
    image: registry.k8s.io/etcd:3.5.9-0`;

const TEMPLATE_KUBELET = `# Kubelet runs on the node, not IN the cluster.
# However, we can visualize a Node to represent it.
apiVersion: v1
kind: Node
metadata:
  name: node-with-kubelet
  labels:
    kubernetes.io/os: linux
status:
  nodeInfo:
    kubeletVersion: v1.28.0`;

const TEMPLATE_ADDONS = `apiVersion: v1
kind: Service
metadata:
  name: kube-dns
  namespace: kube-system
  labels:
    k8s-app: kube-dns
spec:
  selector:
    k8s-app: kube-dns
  clusterIP: 10.96.0.10
  ports:
  - name: dns
    port: 53
    protocol: UDP`;

const TEMPLATE_POD = `apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  namespace: default
  labels:
    app: nginx
    tier: frontend
spec:
  containers:
  - name: nginx
    image: nginx:latest
    ports:
    - containerPort: 80`;

const TEMPLATE_DEPLOYMENT = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
  namespace: default
  labels:
    app: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - name: web-container
        image: my-web-app:1.0
        ports:
        - containerPort: 8080`;

const TEMPLATE_DAEMONSET = `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: fluentd-logging
  namespace: kube-system
  labels:
    k8s-app: fluentd-logging
spec:
  selector:
    matchLabels:
      name: fluentd
  template:
    metadata:
      labels:
        name: fluentd
    spec:
      containers:
      - name: fluentd
        image: fluentd:latest`;

const TEMPLATE_SERVICE = `apiVersion: v1
kind: Service
metadata:
  name: web-service
  namespace: default
spec:
  selector:
    app: web
  ports:
    - protocol: TCP
      port: 80
      targetPort: 8080
  type: ClusterIP`;

const TEMPLATE_CONFIGMAP = `apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: default
data:
  database_url: "postgres://db:5432/mydb"
  feature_flags: "true"`;

const TEMPLATE_GARBAGE = `# Job that cleans up after itself
apiVersion: v1
kind: Pod
metadata:
  name: finished-job-pod
  namespace: default
spec:
  restartPolicy: OnFailure
  containers:
  - name: task
    image: busybox
    command: ["bin/sh", "-c", "echo 'Done'"]`;

export const CONCEPTS: Concept[] = [
  // --- CLUSTER ARCHITECTURE ---
  {
    id: 'node',
    title: 'Nodes',
    category: 'Cluster Architecture',
    icon: 'Server',
    oneLiner: 'A worker machine in Kubernetes.',
    why: 'Nodes provide the runtime environment for containers. They have the CPU and RAM where your applications actually run.',
    analogy: 'If Pods are "guests", Nodes are the "hotel rooms" they stay in.',
    template: TEMPLATE_NODE,
    color: 'text-slate-400',
    flashcards: [
        { question: "What runs on every Node?", answer: "The Kubelet, Kube-proxy, and a Container Runtime." },
        { question: "Can a Node be a virtual machine?", answer: "Yes, Nodes can be physical or virtual machines." }
    ]
  },
  {
    id: 'control-plane-apiserver',
    title: 'kube-apiserver',
    category: 'Cluster Architecture',
    icon: 'LayoutGrid',
    oneLiner: 'The "front end" of the Kubernetes control plane.',
    why: 'It exposes the Kubernetes API. All tools (kubectl), users, and other components talk to the API Server, never directly to each other.',
    analogy: 'The "Receptionist" or "Switchboard" of the company. All requests go through here first.',
    template: TEMPLATE_CONTROL_PLANE,
    color: 'text-blue-400',
    flashcards: [
        { question: "How does it scale?", answer: "It scales horizontally. You can run multiple instances and balance traffic." },
        { question: "What is its main job?", answer: "Validating and configuring data for the API objects (Pods, Services, etc.)." }
    ]
  },
  {
    id: 'control-plane-etcd',
    title: 'etcd',
    category: 'Cluster Architecture',
    icon: 'LayoutGrid',
    oneLiner: 'Consistent and highly-available key value store.',
    why: 'Kubernetes needs a place to store all cluster data (what pods exist, their state, secrets). etcd is that database.',
    analogy: 'The "Brain" or "Hard Drive" of the cluster. If you lose this, you lose the cluster.',
    template: TEMPLATE_ETCD,
    color: 'text-blue-400',
    flashcards: [
        { question: "What happens if etcd is lost?", answer: "You lose all cluster data. Backups are critical." },
        { question: "Is etcd SQL or NoSQL?", answer: "It is a key-value store, distinct from traditional SQL databases." }
    ]
  },
  {
    id: 'control-plane-scheduler',
    title: 'kube-scheduler',
    category: 'Cluster Architecture',
    icon: 'LayoutGrid',
    oneLiner: 'Decides which Node a new Pod should run on.',
    why: 'Pods need to be placed on nodes that have enough CPU/RAM and meet policy constraints. The scheduler figures out the best fit.',
    analogy: 'The "Booking Agent" who looks at available hotel rooms and assigns a guest to a specific room.',
    template: TEMPLATE_SCHEDULER,
    color: 'text-blue-400',
    flashcards: [
        { question: "What does it watch for?", answer: "Newly created Pods with no assigned Node." },
        { question: "What factors does it use?", answer: "Resource requirements, affinity/anti-affinity, taints/tolerations, and data locality." }
    ]
  },
  {
    id: 'control-plane-cm',
    title: 'kube-controller-manager',
    category: 'Cluster Architecture',
    icon: 'LayoutGrid',
    oneLiner: 'Runs controller processes to maintain cluster state.',
    why: 'It ensures the "current state" matches the "desired state". If a Node goes down, the Node Controller notices and acts.',
    analogy: 'The "Operations Manager" ensuring the factory floor is running exactly as the plan dictates.',
    template: TEMPLATE_CONTROLLER_MGR,
    color: 'text-blue-400',
    flashcards: [
        { question: "Name two types of controllers.", answer: "Node Controller, Job Controller, EndpointSlice Controller, ServiceAccount Controller." },
        { question: "Are they separate processes?", answer: "Logically yes, but compiled into a single binary for simplicity." }
    ]
  },
  {
    id: 'cloud-controller-manager',
    title: 'Cloud Controller Manager',
    category: 'Cluster Architecture',
    icon: 'Cloud',
    oneLiner: 'Embeds cloud-specific control logic.',
    why: 'It separates Kubernetes components from the underlying cloud provider (AWS, GCP, Azure) logic.',
    analogy: 'The "Translator" between generic Kubernetes commands and specific Cloud API calls (like creating an AWS Load Balancer).',
    template: TEMPLATE_CONTROLLER_MGR, // Reusing pod template
    color: 'text-blue-300',
    flashcards: [
        { question: "When is this component used?", answer: "Only when running K8s in a cloud provider environment." },
        { question: "What does the Route Controller do?", answer: "Sets up routes in the underlying cloud infrastructure." }
    ]
  },
  {
    id: 'node-kubelet',
    title: 'kubelet',
    category: 'Cluster Architecture',
    icon: 'Server',
    oneLiner: 'An agent that runs on each node in the cluster.',
    why: 'It ensures that containers are running in a Pod. It talks to the API server and manages the container runtime.',
    analogy: 'The "Room Service" or "Concierge" for a specific hotel floor (Node).',
    template: TEMPLATE_KUBELET,
    color: 'text-slate-400',
    flashcards: [
        { question: "Does kubelet manage non-K8s containers?", answer: "No, only containers described in PodSpecs provided to it." },
        { question: "Where does it run?", answer: "On every single worker node." }
    ]
  },
  {
    id: 'node-proxy',
    title: 'kube-proxy',
    category: 'Cluster Architecture',
    icon: 'Network',
    oneLiner: 'Network proxy running on each node.',
    why: 'It maintains network rules allowing communication to your Pods from inside or outside the cluster.',
    analogy: 'The "Traffic Cop" or "Switchboard Operator" on each node directing packets to the right container.',
    template: TEMPLATE_KUBELET,
    color: 'text-slate-400',
    flashcards: [
        { question: "What does it implement?", answer: "Part of the Kubernetes Service concept." },
        { question: "Is it always required?", answer: "No, some network plugins (CNI) replace its functionality." }
    ]
  },
  {
    id: 'addons',
    title: 'Addons (DNS & UI)',
    category: 'Cluster Architecture',
    icon: 'Box',
    oneLiner: 'Features extending K8s functionality (DNS, Dashboard, Logging).',
    why: 'DNS is critical for Service discovery. Dashboards provide visibility. These typically run as Pods in kube-system.',
    analogy: 'The "Utilities" (Water, Electricity, Internet) added to the bare building.',
    template: TEMPLATE_ADDONS,
    color: 'text-purple-400',
    flashcards: [
        { question: "What namespace do addons usually live in?", answer: "kube-system" },
        { question: "Why is Cluster DNS important?", answer: "Many K8s examples and Service discovery mechanisms rely on it." }
    ]
  },
  {
    id: 'garbage-collection',
    title: 'Garbage Collection',
    category: 'Cluster Architecture',
    icon: 'Ghost',
    oneLiner: 'Mechanisms to clean up unused resources.',
    why: 'Prevents the cluster from filling up with terminated Pods, unused Images, or orphaned resources.',
    analogy: 'The "Janitorial Staff" cleaning up rooms after guests leave.',
    template: TEMPLATE_GARBAGE,
    color: 'text-slate-500',
    flashcards: [
        { question: "What are owners and dependents?", answer: "Some resources (Dependents) belong to others (Owners). Deleting the owner deletes the dependents." },
        { question: "What cleans up finished Jobs?", answer: " The TTL-after-finished controller." }
    ]
  },
  {
    id: 'controllers',
    title: 'Controllers',
    category: 'Cluster Architecture',
    icon: 'Layers',
    oneLiner: 'Control loops that watch the state of your cluster.',
    why: 'They drive the cluster towards the desired state specified in your resources.',
    analogy: 'A "Thermostat". You set the temp (desired), and it turns heat on/off (action) to match it.',
    template: TEMPLATE_DEPLOYMENT,
    color: 'text-indigo-400',
    flashcards: [
        { question: "What is the Control Loop pattern?", answer: "Observe -> Diff -> Act." },
        { question: "Give an example of a controller.", answer: "The Deployment controller managing ReplicaSets." }
    ]
  },

  // --- EXISTING WORKLOADS & OTHERS ---
  {
    id: 'namespace',
    title: 'Namespace',
    category: 'Cluster Architecture', // Moved to Arch as per request, but fits organizing too
    icon: 'LayoutGrid',
    oneLiner: 'Virtual clusters backed by the same physical cluster.',
    why: 'Namespaces provide a scope for names. They help divide cluster resources between multiple users or teams.',
    analogy: 'Think of Namespaces like "folders" in a file system.',
    template: TEMPLATE_NAMESPACE,
    color: 'text-k8s-namespace',
    flashcards: [
        { question: "What is the default namespace?", answer: "'default'" },
        { question: "Are resources like Nodes namespaced?", answer: "No, Nodes and PersistentVolumes are cluster-wide." }
    ]
  },
  {
    id: 'pod',
    title: 'Pod',
    category: 'Workloads',
    icon: 'Box',
    oneLiner: 'The smallest deployable unit in Kubernetes.',
    why: 'Containers need to share resources (network, storage) and lifecycle. A Pod wraps one or more containers to manage them together.',
    analogy: 'Think of a Pod as a "peas in a pod". The peas are containers, and they live together.',
    template: TEMPLATE_POD,
    color: 'text-k8s-pod',
    flashcards: [
        { question: "Can a Pod span multiple Nodes?", answer: "No. A Pod runs on a single Node." },
        { question: "What is a Sidecar container?", answer: "A helper container running alongside the main application container in the same Pod." }
    ]
  },
  {
    id: 'deployment',
    title: 'Deployment',
    category: 'Workloads',
    icon: 'Layers',
    oneLiner: 'Manages a set of identical Pods for scaling and updates.',
    why: 'Managing individual Pods is hard. Deployments ensure the right number of Pods are running and handle rolling updates gracefully.',
    analogy: 'A Deployment is like a "Manager" in a factory who ensures 5 workers (Pods) are always on the assembly line.',
    template: TEMPLATE_DEPLOYMENT,
    color: 'text-k8s-deployment',
    flashcards: [
        { question: "How does a Deployment update Pods?", answer: "It creates a new ReplicaSet and scales it up while scaling down the old one (Rolling Update)." },
        { question: "What handles the actual Pod creation?", answer: "ReplicaSets (managed by the Deployment)." }
    ]
  },
  {
    id: 'daemonset',
    title: 'DaemonSet',
    category: 'Workloads',
    icon: 'Ghost',
    oneLiner: 'Ensures that all (or some) Nodes run a copy of a Pod.',
    why: 'Useful for cluster-wide background tasks like log collection or monitoring agents that need to run on every machine.',
    analogy: 'Like a "sprinkler system" in a building - every room (Node) has one sprinkler head (Pod) installed automatically.',
    template: TEMPLATE_DAEMONSET,
    color: 'text-purple-400',
    flashcards: [
        { question: "What happens when a new Node is added?", answer: "The DaemonSet automatically adds a Pod to it." },
        { question: "Give a common use case.", answer: "Log collectors (Fluentd) or monitoring agents (Node Exporter)." }
    ]
  },

  // Networking
  {
    id: 'service',
    title: 'Service',
    category: 'Networking',
    icon: 'Network',
    oneLiner: 'An abstract way to expose an application running on a set of Pods.',
    why: 'Pods are ephemeral (they die and change IPs). Services provide a stable IP address and load balancing to access a group of Pods.',
    analogy: 'A Service is like a "Receptionist" routing calls to available employees (Pods).',
    template: TEMPLATE_SERVICE,
    color: 'text-k8s-service',
    flashcards: [
        { question: "What connects a Service to a Pod?", answer: "Labels and Selectors." },
        { question: "What is ClusterIP?", answer: "The default Service type. Exposes the Service on an internal IP." }
    ]
  },

  // Configuration
  {
    id: 'configmap',
    title: 'ConfigMap',
    category: 'Configuration',
    icon: 'FileJson',
    oneLiner: 'Stores non-confidential data in key-value pairs.',
    why: 'Allows you to decouple environment-specific configuration from your container images, making your applications portable.',
    analogy: 'Like a "settings file" or "environment variables" injected at startup.',
    template: TEMPLATE_CONFIGMAP,
    color: 'text-k8s-configmap',
    flashcards: [
        { question: "How can ConfigMap data be used?", answer: "As environment variables, command-line arguments, or config files in a Volume." },
        { question: "Is ConfigMap data encrypted?", answer: "No. Use Secrets for sensitive data." }
    ]
  }
];
