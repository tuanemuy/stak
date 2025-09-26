import type { Result } from "neverthrow";
import type { ProjectId } from "../../project/valueObject";
import type { Template } from "../entity";
import type { TemplateId, ValidationResult } from "../valueObject";

export interface TemplateGenerator {
  generateFromProject(projectId: ProjectId): Promise<Result<Template, Error>>;
  applyTemplate(
    templateId: TemplateId,
    projectId: ProjectId,
  ): Promise<Result<void, Error>>;
  validateTemplate(
    template: Template,
  ): Promise<Result<ValidationResult, Error>>;
}
