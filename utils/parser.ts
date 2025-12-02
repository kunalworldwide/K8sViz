import jsYaml from 'js-yaml';
import { K8sResource } from '../types';

export const parseYaml = (yamlString: string): K8sResource[] => {
  try {
    const documents: any[] = [];
    jsYaml.loadAll(yamlString, (doc) => {
      if (doc) documents.push(doc);
    });
    
    // Validate basic K8s structure
    return documents.map(doc => {
      if (!doc.apiVersion || !doc.kind || !doc.metadata) {
        throw new Error('Invalid Kubernetes Resource: Missing apiVersion, kind, or metadata');
      }
      return doc as K8sResource;
    });
  } catch (e: any) {
    console.error("YAML Parse Error", e);
    throw new Error(e.message || 'Invalid YAML format');
  }
};
