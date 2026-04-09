export class IdeaController {
  constructor({ ideaService, commentService = null, voteService = null }) {
    this.ideaService = ideaService;
    this.commentService = commentService;
    this.voteService = voteService;
    this.listGlobalIdeas = this.listGlobalIdeas.bind(this);
    this.listMyIdeas = this.listMyIdeas.bind(this);
    this.getLatestIdeas = this.getLatestIdeas.bind(this);
    this.getLatestComments = this.getLatestComments.bind(this);
    this.getMostViewed = this.getMostViewed.bind(this);
    this.getMostPopular = this.getMostPopular.bind(this);
    this.getFeedFilters = this.getFeedFilters.bind(this);
    this.getIdeaDetail = this.getIdeaDetail.bind(this);
    this.setVote = this.setVote.bind(this);
    this.createComment = this.createComment.bind(this);
    this.updateComment = this.updateComment.bind(this);
    this.removeComment = this.removeComment.bind(this);
    this.listComments = this.listComments.bind(this);
    this.submit = this.submit.bind(this);
    this.update = this.update.bind(this);
    this.remove = this.remove.bind(this);
    this.downloadAttachment = this.downloadAttachment.bind(this);
  }

  async listGlobalIdeas(req, res, next) {
    try {
      const result = await this.ideaService.listGlobalIdeas(req.query || {}, req.user ?? null);

      return res.status(200).json({
        data: result.items,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async listMyIdeas(req, res, next) {
    try {
      const result = await this.ideaService.listMyIdeas(req.query || {}, req.user ?? null);

      return res.status(200).json({
        data: result.items,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async getLatestIdeas(req, res, next) {
    try {
      const result = await this.ideaService.listGlobalIdeas(req.query || {}, req.user ?? null);

      return res.status(200).json({
        data: result.items,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async getLatestComments(req, res, next) {
    try {
      const result = await this.commentService.getLatestComments(req.query || {}, req.user ?? null);

      return res.status(200).json({
        data: result.items,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async getMostPopular(req, res, next) {
    try {
      const result = await this.ideaService.getMostPopular(req.query || {}, req.user ?? null);

      return res.status(200).json({
        data: result.items,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async getMostViewed(req, res, next) {
    try {
      const result = await this.ideaService.getMostViewed(req.query || {}, req.user ?? null);

      return res.status(200).json({
        data: result.items,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async getFeedFilters(_req, res, next) {
    try {
      const data = await this.ideaService.getFeedFilters();
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  }

  async getIdeaDetail(req, res, next) {
    try {
      const idea = await this.ideaService.getIdeaDetail(req.params.id, req.user ?? null);

      return res.status(200).json({
        data: idea,
      });
    } catch (err) {
      return next(err);
    }
  }

  async setVote(req, res, next) {
    try {
      const { type } = req.body || {};
      const result = await this.voteService.setVote(req.params.id, req.user ?? null, type);

      return res.status(200).json({
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  async createComment(req, res, next) {
    try {
      const { content, isAnonymous, parentCommentId } = req.body || {};
      const comment = await this.commentService.createComment(
        req.params.id,
        { content, isAnonymous, parentCommentId },
        req.user ?? null
      );

      return res.status(201).json({
        data: comment,
      });
    } catch (err) {
      return next(err);
    }
  }

  async listComments(req, res, next) {
    try {
      const result = await this.commentService.listComments(req.params.id, req.query || {}, req.user ?? null);

      return res.status(200).json({
        data: result.items,
        meta: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async updateComment(req, res, next) {
    try {
      const { content } = req.body || {};
      const comment = await this.commentService.updateComment(
        req.params.id,
        req.params.commentId,
        { content },
        req.user ?? null
      );
      return res.status(200).json({ data: comment });
    } catch (err) {
      return next(err);
    }
  }

  async removeComment(req, res, next) {
    try {
      await this.commentService.deleteComment(req.params.id, req.params.commentId, req.user ?? null);
      return res.status(200).json({ data: { deleted: true } });
    } catch (err) {
      return next(err);
    }
  }

  async submit(req, res, next) {
    try {
      const { title, description, categoryId, categoryIds, isAnonymous } = req.body || {};

      const idea = await this.ideaService.createIdea(
        { title, description, categoryId, categoryIds, isAnonymous },
        req.user ?? null,
        req.files ?? []
      );

      return res.status(201).json({
        data: idea,
      });
    } catch (err) {
      try {
        await this.ideaService.cleanupTemporaryFiles(req.files ?? []);
      } catch {
        // Ignore cleanup errors so the original failure reaches the error middleware.
      }

      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const { title, description, categoryId, categoryIds, isAnonymous } = req.body || {};
      const idea = await this.ideaService.updateIdea(
        req.params.id,
        { title, description, categoryId, categoryIds, isAnonymous },
        req.user ?? null
      );

      return res.status(200).json({ data: idea });
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await this.ideaService.deleteIdea(req.params.id, req.user ?? null);
      return res.status(200).json({ data: { deleted: true } });
    } catch (err) {
      return next(err);
    }
  }

  async downloadAttachment(req, res, next) {
    try {
      const payload = await this.ideaService.getAttachmentDownloadPayload(
        req.params.id,
        req.params.attachmentId,
        req.user ?? null
      );

      if (payload.mimeType) {
        res.setHeader("Content-Type", payload.mimeType);
      }
      const encodedFilename = encodeURIComponent(payload.originalName || "attachment");
      res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodedFilename}`);
      if (payload.source?.contentLength > 0) {
        res.setHeader("Content-Length", String(payload.source.contentLength));
      }

      if (payload.source?.stream) {
        payload.source.stream.on("error", (streamError) => next(streamError));
        payload.source.stream.pipe(res);
        return;
      }

      if (payload.source?.driver === "local" && payload.source.filePath) {
        return res.sendFile(payload.source.filePath, (sendFileError) => {
          if (sendFileError) {
            next(sendFileError);
          }
        });
      }

      return next(new Error("Attachment source is unavailable."));
    } catch (err) {
      return next(err);
    }
  }
}
