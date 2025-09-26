import type { Result } from "neverthrow";
import type { Page } from "../../page/entity";
import type { PageId } from "../../page/valueObject";
import type { DevicePreview, ShareableLink } from "../valueObject";

export interface PreviewGenerator {
  generatePreview(
    page: Page,
    device: DevicePreview,
  ): Promise<Result<string, Error>>;
  generateShareableLink(
    pageId: PageId,
    expiresIn?: number,
  ): Promise<Result<ShareableLink, Error>>;
}
