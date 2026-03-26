import { AppError } from "../../shared/errors/app-error.js";
import { viewRepo as defaultViewRepo } from "./view.repo.js";
import { ideaRepo as defaultIdeaRepo } from "./idea.repo.fixed.js";

const VIEW_DEDUP_WINDOW_MS = 30 * 60 * 1000;

export class ViewService {
  constructor({ viewRepo = defaultViewRepo, ideaRepo = defaultIdeaRepo } = {}) {
    this.viewRepo = viewRepo;
    this.ideaRepo = ideaRepo;
  }

  async recordView({ ideaId, viewerId, now = new Date() }) {
    const cutoff = new Date(now.getTime() - VIEW_DEDUP_WINDOW_MS);
    const shouldCount = await this.viewRepo.markViewedIfEligible({
      ideaId,
      viewerId,
      now,
      cutoff,
    });

    if (!shouldCount) {
      return { counted: false };
    }

    const updateResult = await this.ideaRepo.incrementViewCount(ideaId);

    if (!updateResult?.matchedCount) {
      throw AppError.notFound("Khong tim thay idea.", { id: ideaId }, "IDEA_NOT_FOUND");
    }

    return { counted: true };
  }
}