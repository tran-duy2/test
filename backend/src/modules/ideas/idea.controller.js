export class IdeaController {
  constructor({ ideaService }) {
    this.ideaService = ideaService;
    this.submit = this.submit.bind(this);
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
      }

      return next(err);
    }
  }
}