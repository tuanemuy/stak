import type { Result } from "neverthrow";
import type { ProjectDeployment } from "../entity";
import type { DeploymentError } from "../error";
import type { DeploymentId, ProjectId } from "../valueObject";

// =============================================================================
// Publishing Types
// =============================================================================

export interface DeploymentOptions {
  environment: "production" | "preview" | "development";
  clearCache?: boolean;
  buildCommand?: string;
  outputDirectory?: string;
  environmentVariables?: Record<string, string>;
  nodeVersion?: string;
}

export interface BuildResult {
  buildId: string;
  artifacts: string[];
  duration: number; // milliseconds
  outputSize: number; // bytes
  warnings: string[];
}

export interface DeploymentResult {
  deployment: ProjectDeployment;
  url: string;
  buildResult: BuildResult;
}

export interface DomainConfiguration {
  domain: string;
  subdomain?: string;
  sslEnabled: boolean;
  redirectWww: boolean;
  forceHttps: boolean;
}

export interface DomainVerificationResult {
  domain: string;
  verified: boolean;
  dnsRecords: Array<{
    type: "A" | "AAAA" | "CNAME" | "TXT";
    name: string;
    value: string;
    status: "pending" | "verified" | "failed";
    ttl?: number;
  }>;
  sslStatus: "pending" | "active" | "failed" | "expired";
  message?: string;
  verifiedAt?: Date;
  expiresAt?: Date;
}

export interface CacheConfiguration {
  enabled: boolean;
  ttl: number; // seconds
  rules: Array<{
    path: string;
    ttl: number;
    headers?: Record<string, string>;
  }>;
}

export interface DeploymentMetrics {
  deploymentId: DeploymentId;
  buildTime: number; // milliseconds
  deployTime: number; // milliseconds
  totalTime: number; // milliseconds
  fileCount: number;
  totalSize: number; // bytes
  cacheHitRate: number; // 0-1
  requestCount: number;
  errorRate: number; // 0-1
  averageResponseTime: number; // milliseconds
}

// =============================================================================
// Publishing Service Interface
// =============================================================================

export interface PublishingService {
  // ==========================================================================
  // Deployment Operations
  // ==========================================================================

  /**
   * Deploy a project
   */
  deploy(
    projectId: ProjectId,
    options: DeploymentOptions,
  ): Promise<Result<DeploymentResult, DeploymentError>>;

  /**
   * Cancel an ongoing deployment
   */
  cancelDeployment(
    deploymentId: DeploymentId,
  ): Promise<Result<void, DeploymentError>>;

  /**
   * Rollback to a previous deployment
   */
  rollback(
    projectId: ProjectId,
    targetDeploymentId: DeploymentId,
    environment?: "production" | "preview" | "development",
  ): Promise<Result<DeploymentResult, DeploymentError>>;

  /**
   * Delete a deployment
   */
  deleteDeployment(
    deploymentId: DeploymentId,
  ): Promise<Result<void, DeploymentError>>;

  /**
   * Get deployment status
   */
  getDeploymentStatus(deploymentId: DeploymentId): Promise<
    Result<
      {
        status:
          | "pending"
          | "building"
          | "deploying"
          | "success"
          | "failed"
          | "cancelled";
        progress: number; // 0-100
        currentStep: string;
        logs: Array<{
          timestamp: Date;
          level: "info" | "warn" | "error";
          message: string;
        }>;
      },
      DeploymentError
    >
  >;

  /**
   * Get deployment logs
   */
  getDeploymentLogs(
    deploymentId: DeploymentId,
    options?: {
      level?: "info" | "warn" | "error";
      since?: Date;
      limit?: number;
    },
  ): Promise<
    Result<
      Array<{
        timestamp: Date;
        level: "info" | "warn" | "error";
        message: string;
        source?: string;
      }>,
      DeploymentError
    >
  >;

  // ==========================================================================
  // Build Operations
  // ==========================================================================

  /**
   * Build project assets
   */
  buildProject(
    projectId: ProjectId,
    options?: {
      environment?: "production" | "preview" | "development";
      optimize?: boolean;
      sourceMap?: boolean;
      minify?: boolean;
    },
  ): Promise<Result<BuildResult, DeploymentError>>;

  /**
   * Validate project before deployment
   */
  validateProject(projectId: ProjectId): Promise<
    Result<
      {
        isValid: boolean;
        errors: string[];
        warnings: string[];
      },
      DeploymentError
    >
  >;

  // ==========================================================================
  // Domain Management
  // ==========================================================================

  /**
   * Configure custom domain
   */
  configureDomain(
    projectId: ProjectId,
    config: DomainConfiguration,
  ): Promise<Result<DomainVerificationResult, DeploymentError>>;

  /**
   * Verify domain ownership
   */
  verifyDomain(
    projectId: ProjectId,
    domain: string,
  ): Promise<Result<DomainVerificationResult, DeploymentError>>;

  /**
   * Remove custom domain
   */
  removeDomain(
    projectId: ProjectId,
    domain: string,
  ): Promise<Result<void, DeploymentError>>;

  /**
   * Get domain status
   */
  getDomainStatus(
    projectId: ProjectId,
    domain: string,
  ): Promise<Result<DomainVerificationResult, DeploymentError>>;

  // ==========================================================================
  // SSL Certificate Management
  // ==========================================================================

  /**
   * Request SSL certificate for domain
   */
  requestSSLCertificate(domain: string): Promise<
    Result<
      {
        certificateId: string;
        status: "pending" | "active" | "failed" | "expired";
        issuedAt?: Date;
        expiresAt?: Date;
      },
      DeploymentError
    >
  >;

  /**
   * Renew SSL certificate
   */
  renewSSLCertificate(domain: string): Promise<Result<void, DeploymentError>>;

  /**
   * Get SSL certificate status
   */
  getSSLCertificateStatus(domain: string): Promise<
    Result<
      {
        status: "pending" | "active" | "failed" | "expired";
        issuedAt?: Date;
        expiresAt?: Date;
        issuer?: string;
      },
      DeploymentError
    >
  >;

  // ==========================================================================
  // Cache Management
  // ==========================================================================

  /**
   * Configure cache settings
   */
  configureCache(
    projectId: ProjectId,
    config: CacheConfiguration,
  ): Promise<Result<void, DeploymentError>>;

  /**
   * Clear cache for project
   */
  clearCache(
    projectId: ProjectId,
    paths?: string[],
  ): Promise<
    Result<
      {
        clearedPaths: string[];
        totalCleared: number;
      },
      DeploymentError
    >
  >;

  /**
   * Warm cache for specific URLs
   */
  warmCache(
    projectId: ProjectId,
    urls: string[],
  ): Promise<
    Result<
      {
        warmedUrls: string[];
        failedUrls: string[];
      },
      DeploymentError
    >
  >;

  /**
   * Get cache statistics
   */
  getCacheStats(
    projectId: ProjectId,
    period?: "hour" | "day" | "week" | "month",
  ): Promise<
    Result<
      {
        hitRate: number; // 0-1
        totalRequests: number;
        cacheHits: number;
        cacheMisses: number;
        bytesServed: number;
        topCachedPaths: Array<{
          path: string;
          hits: number;
          bytes: number;
        }>;
      },
      DeploymentError
    >
  >;

  // ==========================================================================
  // Analytics and Monitoring
  // ==========================================================================

  /**
   * Get deployment metrics
   */
  getDeploymentMetrics(
    deploymentId: DeploymentId,
  ): Promise<Result<DeploymentMetrics, DeploymentError>>;

  /**
   * Get project deployment history with metrics
   */
  getDeploymentHistory(
    projectId: ProjectId,
    options?: {
      environment?: "production" | "preview" | "development";
      limit?: number;
      includeMetrics?: boolean;
    },
  ): Promise<
    Result<
      Array<
        ProjectDeployment & {
          metrics?: DeploymentMetrics;
        }
      >,
      DeploymentError
    >
  >;

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(
    projectId: ProjectId,
    period?: "hour" | "day" | "week" | "month",
  ): Promise<
    Result<
      {
        averageLoadTime: number; // milliseconds
        averageFirstByte: number; // milliseconds
        throughput: number; // requests per second
        errorRate: number; // 0-1
        availability: number; // 0-1
        responseTimeDistribution: Record<string, number>; // percentiles
      },
      DeploymentError
    >
  >;

  // ==========================================================================
  // Environment Management
  // ==========================================================================

  /**
   * List available environments
   */
  getAvailableEnvironments(): Promise<
    Result<
      Array<{
        name: "production" | "preview" | "development";
        displayName: string;
        description: string;
        isAvailable: boolean;
        capabilities: string[];
      }>,
      DeploymentError
    >
  >;

  /**
   * Get environment configuration
   */
  getEnvironmentConfig(
    projectId: ProjectId,
    environment: "production" | "preview" | "development",
  ): Promise<
    Result<
      {
        environment: string;
        buildCommand?: string;
        outputDirectory: string;
        nodeVersion: string;
        environmentVariables: Record<string, string>;
        features: string[];
      },
      DeploymentError
    >
  >;

  /**
   * Update environment configuration
   */
  updateEnvironmentConfig(
    projectId: ProjectId,
    environment: "production" | "preview" | "development",
    config: {
      buildCommand?: string;
      outputDirectory?: string;
      nodeVersion?: string;
      environmentVariables?: Record<string, string>;
    },
  ): Promise<Result<void, DeploymentError>>;
}
