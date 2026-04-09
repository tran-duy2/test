import { AppError } from "../../shared/errors/app-error.js";
import { viewRepo as defaultViewRepo } from "./view.repo.js";
import { ideaRepo as defaultIdeaRepo } from "./idea.repo.fixed.js";

export class ViewService {
  constructor({ viewRepo = defaultViewRepo, ideaRepo = defaultIdeaRepo } = {}) {
    this.viewRepo = viewRepo;
    this.ideaRepo = ideaRepo;
  }

  async recordView({ ideaId, viewerId, now = new Date() }) {
    const updateResult = await this.ideaRepo.incrementViewCount(ideaId);

    if (!updateResult?.matchedCount) {
      throw AppError.notFound("Khong tim thay idea.", { id: ideaId }, "IDEA_NOT_FOUND");
    }

    const isUnique = await this.viewRepo.markViewed({ ideaId, viewerId, now });
    if (isUnique) {
      await this.ideaRepo.incrementUniqueViewCount(ideaId);
    }

    return { counted: true, uniqueCounted: isUnique };
  }
}