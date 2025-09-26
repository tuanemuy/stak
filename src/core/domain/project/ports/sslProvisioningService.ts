import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type { DomainName, SslCertificate, SslStatus } from "../valueObject";

export interface SslProvisioningService {
  provisionCertificate(
    domain: DomainName,
  ): Promise<Result<SslCertificate, ExternalServiceError>>;
  renewCertificate(
    domain: DomainName,
  ): Promise<Result<SslCertificate, ExternalServiceError>>;
  getCertificateStatus(
    domain: DomainName,
  ): Promise<Result<SslStatus, ExternalServiceError>>;
  revokeCertificate(
    domain: DomainName,
  ): Promise<Result<void, ExternalServiceError>>;
}
