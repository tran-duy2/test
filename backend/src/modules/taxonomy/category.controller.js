export class CategoryController {
    constructor({ categoryService }) {
        this.categoryService = categoryService;
        this.create = this.create.bind(this);
        this.list = this.list.bind(this);
        this.update = this.update.bind(this);
        this.remove = this.remove.bind(this);
    }

    async create(req, res, next) {
        try {
            const { name, description } = req.body || {};
            const createdBy = req.user?.id ?? req.user?.userId ?? null;

            const category = await this.categoryService.create({
                name,
                description,
                createdBy,
            });

            return res.status(201).json({
                data: category,
            });
        } catch (err) {
            return next(err);
        }
    }

    async list(req, res, next) {
        try {
            const result = await this.categoryService.list(req.query || {});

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

    async remove(req, res, next) {
        try {
            await this.categoryService.remove(req.params.id);
            return res.status(204).send();
        } catch (err) {
            return next(err);
        }
    }

    async update(req, res, next) {
        try {
            const { name, description } = req.body || {};
            const category = await this.categoryService.update(req.params.id, { name, description });
            return res.status(200).json({ data: category });
        } catch (err) {
            return next(err);
        }
    }
}