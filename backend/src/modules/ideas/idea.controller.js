export class IdeaController {
  constructor({ ideaService, commentService = null, voteService = null }) {
    this.ideaService = ideaService;
    this.commentService = commentService;
    this.voteService = voteService;
    this.listGlobalIdeas = this.listGlobalIdeas.bind(this);
    this.getLatestIdeas = this.getLatestIdeas.bind(this);
    this.getLatestComments = this.getLatestComments.bind(this);
    this.getMostViewed = this.getMostViewed.bind(this);
    this.getMostPopular = this.getMostPopular.bind(this);
    this.getIdeaDetail = this.getIdeaDetail.bind(this);
    this.setVote = this.setVote.bind(this);
    this.createComment = this.createComment.bind(this);
    this.listComments = this.listComments.bind(this);
    this.submit = this.submit.bind(this);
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
      const { content, isAnonymous } = req.body || {};
      const comment = await this.commentService.createComment(req.params.id, { content, isAnonymous }, req.user ?? null);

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

  async submit(req, res, next) {
    try {
      const { title, description, categoryId, isAnonymous } = req.body || {};

      const idea = await this.ideaService.createIdea(
        { title, description, categoryId, isAnonymous },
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
}