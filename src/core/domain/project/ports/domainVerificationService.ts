import type { Result } from "neverthrow";
import type { ExternalServiceError } from "@/core/error/adapter";
import type { DnsRecords, DomainName } from "../valueObject";

export interface DomainVerificationService {
  generateVerificationToken(): string;
  verifyDomain(
    domain: DomainName,
    token: string,
  ): Promise<Result<boolean, ExternalServiceError>>;
  checkDnsRecords(
    domain: DomainName,
  ): Promise<Result<DnsRecords[], ExternalServiceError>>;
}
