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
        req.user ?? null
      );

      return res.status(201).json({
        data: idea,
      });
    } catch (err) {
      return next(err);
    }
  }
}