/**
 * Kubernetes Integration Client
 * Provides integration with Kubernetes for event monitoring and management
 */

const k8s = require('@kubernetes/client-node');
const { v4: uuidv4 } = require('uuid');

class KubernetesClient {
  constructor() {
    this.kubeConfig = new k8s.KubeConfig();
    this.isConfigured = false;
    
    // Try to load from cluster or local config
    try {
      this.kubeConfig.loadFromDefault();
      this.isConfigured = true;
    } catch (error) {
      console.warn('⚠️  Kubernetes not configured. Set KUBERNETES config or use in-cluster config.');
    }
    
    if (this.isConfigured) {
      this.coreApi = this.kubeConfig.makeApiClient(k8s.CoreV1Api);
      this.appsApi = this.kubeConfig.makeApiClient(k8s.AppsV1Api);
      this.customApi = this.kubeConfig.makeApiClient(k8s.CustomObjectsApi);
      this.batchApi = this.kubeConfig.makeApiClient(k8s.BatchV1Api);
    }
  }

  /**
   * Check if client is available
   */
  isAvailable() {
    return this.isConfigured;
  }

  /**
   * Get cluster info
   */
  async getClusterInfo() {
    try {
      const versionApi = this.kubeConfig.makeApiClient(k8s.VersionApi);
      const version = await versionApi.getCode();
      
      return {
        version: version.gitVersion,
        platform: version.platform || 'unknown',
        gitVersion: version.gitVersion,
        buildDate: version.buildDate
      };
    } catch (error) {
      console.error('Failed to get Kubernetes cluster info:', error.message);
      throw error;
    }
  }

  /**
   * List namespaces
   */
  async listNamespaces(options = {}) {
    try {
      const { labelSelector, limit } = options;
      const response = await this.coreApi.listNamespace(
        undefined,
        undefined,
        undefined,
        labelSelector,
        limit
      );
      
      return response.body.items.map(ns => ({
        name: ns.metadata.name,
        labels: ns.metadata.labels,
        status: ns.status.phase,
        createdAt: ns.metadata.creationTimestamp
      }));
    } catch (error) {
      console.error('Failed to list Kubernetes namespaces:', error.message);
      throw error;
    }
  }

  /**
   * List pods in namespace
   */
  async listPods(namespace = 'default', options = {}) {
    try {
      const { labelSelector, fieldSelector } = options;
      const response = await this.coreApi.listNamespacedPod(
        namespace,
        undefined,
        undefined,
        fieldSelector,
        labelSelector
      );
      
      return response.body.items.map(pod => ({
        name: pod.metadata.name,
        namespace: pod.metadata.namespace,
        labels: pod.metadata.labels,
        status: pod.status.phase,
        podIP: pod.status.podIP,
        hostIP: pod.status.hostIP,
        nodeName: pod.spec.nodeName,
        containers: pod.spec.containers.map(c => ({
          name: c.name,
          image: c.image,
          ready: pod.status.containerStatuses?.find(cs => cs.name === c.name)?.ready || false,
          restartCount: pod.status.containerStatuses?.find(cs => cs.name === c.name)?.restartCount || 0
        })),
        createdAt: pod.metadata.creationTimestamp,
        startedAt: pod.status.startTime
      }));
    } catch (error) {
      console.error('Failed to list Kubernetes pods:', error.message);
      throw error;
    }
  }

  /**
   * List events in namespace
   */
  async listEvents(namespace = 'default', options = {}) {
    try {
      const { fieldSelector, labelSelector, limit } = options;
      const response = await this.coreApi.listNamespacedEvent(
        namespace,
        undefined,
        undefined,
        fieldSelector,
        labelSelector,
        undefined,
        undefined,
        limit
      );
      
      return response.body.items.map(event => ({
        name: event.metadata.name,
        namespace: event.metadata.namespace,
        type: event.type,
        reason: event.reason,
        message: event.message,
        involvedObject: {
          kind: event.involvedObject.kind,
          name: event.involvedObject.name,
          namespace: event.involvedObject.namespace
        },
        firstTimestamp: event.firstTimestamp,
        lastTimestamp: event.lastTimestamp,
        count: event.count,
        source: event.source?.component,
        nodeName: event.source?.host
      }));
    } catch (error) {
      console.error('Failed to list Kubernetes events:', error.message);
      throw error;
    }
  }

  /**
   * Get events for specific resource
   */
  async getResourceEvents(kind, name, namespace = 'default') {
    try {
      const fieldSelector = `involvedObject.kind=${kind},involvedObject.name=${name}`;
      return await this.listEvents(namespace, { fieldSelector });
    } catch (error) {
      console.error('Failed to get resource events:', error.message);
      throw error;
    }
  }

  /**
   * Watch events (returns event emitter)
   */
  watchEvents(namespace = 'default', callback) {
    const k8sApi = this.kubeConfig.makeApiClient(k8s.CoreV1Api);
    const watch = new k8s.Watch(this.k8sConfig);
    
    try {
      const req = watch.watch(
        `/api/v1/namespaces/${namespace}/events`,
        {},
        (phase, obj) => {
          callback({
            type: phase,
            event: {
              name: obj.metadata.name,
              namespace: obj.metadata.namespace,
              type: obj.type,
              reason: obj.reason,
              message: obj.message,
              involvedObject: obj.involvedObject,
              timestamp: obj.lastTimestamp || new Date().toISOString()
            }
          });
        },
        (err) => {
          console.error('Watch error:', err);
        }
      );
      
      return {
        stop: () => req.abort()
      };
    } catch (error) {
      console.error('Failed to watch events:', error.message);
      throw error;
    }
  }

  /**
   * List deployments
   */
  async listDeployments(namespace = 'default', options = {}) {
    try {
      const { labelSelector } = options;
      const response = await this.appsApi.listNamespacedDeployment(
        namespace,
        undefined,
        undefined,
        undefined,
        labelSelector
      );
      
      return response.body.items.map(dep => ({
        name: dep.metadata.name,
        namespace: dep.metadata.namespace,
        labels: dep.metadata.labels,
        replicas: dep.spec.replicas,
        availableReplicas: dep.status.availableReplicas,
        readyReplicas: dep.status.readyReplicas,
        updatedReplicas: dep.status.updatedReplicas,
        createdAt: dep.metadata.creationTimestamp
      }));
    } catch (error) {
      console.error('Failed to list Kubernetes deployments:', error.message);
      throw error;
    }
  }

  /**
   * List services
   */
  async listServices(namespace = 'default', options = {}) {
    try {
      const { labelSelector } = options;
      const response = await this.coreApi.listNamespacedService(
        namespace,
        undefined,
        undefined,
        undefined,
        labelSelector
      );
      
      return response.body.items.map(svc => ({
        name: svc.metadata.name,
        namespace: svc.metadata.namespace,
        labels: svc.metadata.labels,
        type: svc.spec.type,
        clusterIP: svc.spec.clusterIP,
        externalIPs: svc.spec.externalIPs,
        ports: svc.spec.ports?.map(p => ({
          port: p.port,
          targetPort: p.targetPort,
          protocol: p.protocol,
          name: p.name
        })),
        selector: svc.spec.selector,
        createdAt: svc.metadata.creationTimestamp
      }));
    } catch (error) {
      console.error('Failed to list Kubernetes services:', error.message);
      throw error;
    }
  }

  /**
   * List jobs
   */
  async listJobs(namespace = 'default', options = {}) {
    try {
      const { labelSelector } = options;
      const response = await this.batchApi.listNamespacedJob(
        namespace,
        undefined,
        undefined,
        undefined,
        labelSelector
      );
      
      return response.body.items.map(job => ({
        name: job.metadata.name,
        namespace: job.metadata.namespace,
        labels: job.metadata.labels,
        status: job.status.active > 0 ? 'Running' : job.status.succeeded > 0 ? 'Succeeded' : 'Failed',
        active: job.status.active,
        succeeded: job.status.succeeded,
        failed: job.status.failed,
        completions: job.spec.completions,
        parallelism: job.spec.parallelism,
        createdAt: job.metadata.creationTimestamp,
        startTime: job.status.startTime,
        completionTime: job.status.completionTime
      }));
    } catch (error) {
      console.error('Failed to list Kubernetes jobs:', error.message);
      throw error;
    }
  }

  /**
   * List configmaps
   */
  async listConfigMaps(namespace = 'default', options = {}) {
    try {
      const { labelSelector } = options;
      const response = await this.coreApi.listNamespacedConfigMap(
        namespace,
        undefined,
        undefined,
        undefined,
        labelSelector
      );
      
      return response.body.items.map(cm => ({
        name: cm.metadata.name,
        namespace: cm.metadata.namespace,
        labels: cm.metadata.labels,
        data: cm.data,
        createdAt: cm.metadata.creationTimestamp
      }));
    } catch (error) {
      console.error('Failed to list Kubernetes configmaps:', error.message);
      throw error;
    }
  }

  /**
   * List secrets
   */
  async listSecrets(namespace = 'default', options = {}) {
    try {
      const { labelSelector } = options;
      const response = await this.coreApi.listNamespacedSecret(
        namespace,
        undefined,
        undefined,
        undefined,
        labelSelector
      );
      
      return response.body.items.map(secret => ({
        name: secret.metadata.name,
        namespace: secret.metadata.namespace,
        labels: secret.metadata.labels,
        type: secret.type,
        createdAt: secret.metadata.creationTimestamp
      }));
    } catch (error) {
      console.error('Failed to list Kubernetes secrets:', error.message);
      throw error;
    }
  }

  /**
   * Get node metrics
   */
  async getNodeMetrics() {
    try {
      const metricsApi = this.kubeConfig.makeApiClient(k8s.MetricsApi);
      const nodes = await metricsApi.getNodeMetrics();
      
      return nodes.body.items.map(node => ({
        name: node.metadata.name,
        timestamp: node.timestamp,
        usage: {
          cpu: node.usage.cpu,
          memory: node.usage.memory
        }
      }));
    } catch (error) {
      console.error('Failed to get node metrics:', error.message);
      throw error;
    }
  }

  /**
   * Get pod metrics
   */
  async getPodMetrics(namespace = 'default') {
    try {
      const metricsApi = this.kubeConfig.makeApiClient(k8s.MetricsApi);
      const pods = await metricsApi.getNamespacedPodMetrics(namespace);
      
      return pods.body.items.map(pod => ({
        name: pod.metadata.name,
        namespace: pod.metadata.namespace,
        timestamp: pod.timestamp,
        containers: pod.containers.map(c => ({
          name: c.name,
          usage: {
            cpu: c.usage.cpu,
            memory: c.usage.memory
          }
        }))
      }));
    } catch (error) {
      console.error('Failed to get pod metrics:', error.message);
      throw error;
    }
  }

  /**
   * Get resource usage summary
   */
  async getResourceUsage(namespace = 'default') {
    try {
      const [pods, nodes] = await Promise.all([
        this.listPods(namespace),
        this.coreApi.listNode()
      ]);
      
      const podMetrics = await this.getPodMetrics(namespace).catch(() => []);
      
      return {
        namespace,
        pods: {
          total: pods.length,
          running: pods.filter(p => p.status === 'Running').length,
          pending: pods.filter(p => p.status === 'Pending').length,
          failed: pods.filter(p => p.status === 'Failed').length
        },
        nodes: {
          total: nodes.body.items.length,
          ready: nodes.body.items.filter(n => n.status.conditions?.find(c => c.type === 'Ready')?.status === 'True').length
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to get resource usage:', error.message);
      throw error;
    }
  }

  /**
   * Get cluster health
   */
  async getClusterHealth() {
    try {
      const nodes = await this.coreApi.listNode();
      const nodeList = nodes.body.items;
      
      const conditions = nodeList.flatMap(n => 
        (n.status.conditions || []).map(c => ({
          node: n.metadata.name,
          type: c.type,
          status: c.status,
          reason: c.reason
        }))
      );
      
      return {
        nodes: {
          total: nodeList.length,
          ready: nodeList.filter(n => 
            n.status.conditions?.find(c => c.type === 'Ready')?.status === 'True'
          ).length,
          notReady: nodeList.filter(n => 
            n.status.conditions?.find(c => c.type === 'Ready')?.status !== 'True'
          ).length
        },
        conditions,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to get cluster health:', error.message);
      throw error;
    }
  }
}

// Export singleton
module.exports = new KubernetesClient();
