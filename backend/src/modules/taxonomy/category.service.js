import mongoose from "mongoose";
import { categoryRepo as defaultCategoryRepo } from "./category.repo.js";
import { ideaRepo as defaultIdeaRepo } from "../ideas/idea.repo.fixed.js";
import { AppError } from "../../shared/errors/app-error.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 50;
const DESCRIPTION_MAX_LENGTH = 200;
const ALLOWED_SORT_FIELDS = new Set(["name", "createdAt", "updatedAt"]);

function normalizeName(value, { required } = {}) {
    if (value === undefined || value === null) {
        if (required) {
            throw AppError.badRequest("Truong name la bat buoc.", { field: "name" }, "VALIDATION_ERROR");
        }

        return undefined;
    }

    const normalized = String(value).replace(/\s+/g, " ").trim();

    if (!normalized) {
        throw AppError.badRequest("Truong name khong duoc de trong.", { field: "name" }, "VALIDATION_ERROR");
    }

    if (normalized.length < NAME_MIN_LENGTH || normalized.length > NAME_MAX_LENGTH) {
        throw AppError.badRequest(
            `Truong name phai co do dai tu ${NAME_MIN_LENGTH} den ${NAME_MAX_LENGTH} ky tu.`,
            { field: "name", minLength: NAME_MIN_LENGTH, maxLength: NAME_MAX_LENGTH },
            "VALIDATION_ERROR"
        );
    }

    return normalized;
}

function normalizeNameKey(value) {
    return normalizeName(value, { required: true }).toLowerCase();
}

function normalizeDescription(value) {
    if (value === undefined) {
        return null;
    }

    if (value === null) {
        return null;
    }

    const normalized = String(value).trim();

    if (!normalized) {
        return null;
    }

    if (normalized.length > DESCRIPTION_MAX_LENGTH) {
        throw AppError.badRequest(
            `Truong description khong duoc vuot qua ${DESCRIPTION_MAX_LENGTH} ky tu.`,
            { field: "description", maxLength: DESCRIPTION_MAX_LENGTH },
            "VALIDATION_ERROR"
        );
    }

    return normalized;
}

function parsePositiveInteger(value, fallback) {
    const numericValue = Number(value);

    if (!Number.isInteger(numericValue) || numericValue <= 0) {
        return fallback;
    }

    return numericValue;
}

function parseSort(sortInput) {
    if (!sortInput) {
        return { createdAt: -1 };
    }

    const sortText = String(sortInput).trim();
    const direction = sortText.startsWith("-") ? -1 : 1;
    const field = sortText.replace(/^-/, "");

    if (!ALLOWED_SORT_FIELDS.has(field)) {
        throw AppError.badRequest("Truong sort khong hop le.", { sort: sortInput }, "INVALID_SORT");
    }

    return { [field]: direction };
}

function toDuplicateNameError(name) {
    return AppError.conflict(
        "Category name da ton tai.",
        { field: "name", value: name },
        "CATEGORY_NAME_DUPLICATE"
    );
}

export class CategoryService {
    constructor({ categoryRepo = defaultCategoryRepo, ideaRepo = defaultIdeaRepo } = {}) {
        this.categoryRepo = categoryRepo;
        this.ideaRepo = ideaRepo;
    }

    async create({ name, description, createdBy }) {
        const normalizedName = normalizeName(name, { required: true });
        const nameLower = normalizeNameKey(name);
        const normalizedDescription = normalizeDescription(description);

        const existing = await this.categoryRepo.findByNormalizedName(nameLower);
        if (existing) {
            throw toDuplicateNameError(normalizedName);
        }

        const payload = {
            name: normalizedName,
            nameLower,
            description: normalizedDescription,
            createdBy: mongoose.isValidObjectId(createdBy) ? createdBy : null,
        };

        try {
            return await this.categoryRepo.create(payload);
        } catch (err) {
            if (err?.code === 11000 && err?.keyPattern?.nameLower) {
                throw toDuplicateNameError(normalizedName);
            }

            throw err;
        }
    }

    async list(query = {}) {
        const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
        const limit = Math.min(parsePositiveInteger(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
        const sort = parseSort(query.sort);

        return this.categoryRepo.findAll({ page, limit, sort });
    }

    async remove(categoryId) {
        if (!mongoose.isValidObjectId(categoryId)) {
            throw AppError.badRequest("Category id khong hop le.", { id: categoryId }, "INVALID_IDENTIFIER");
        }

        const existing = await this.categoryRepo.findById(categoryId);
        if (!existing) {
            throw AppError.notFound("Khong tim thay category.", { id: categoryId }, "CATEGORY_NOT_FOUND");
        }

        const isUsed = await this.ideaRepo.existsByCategoryId(categoryId);
        if (isUsed) {
            throw AppError.conflict(
                "Khong the xoa category da duoc su dung.",
                { id: categoryId },
                "CATEGORY_IN_USE"
            );
        }

        await this.categoryRepo.deleteById(categoryId);
    }

    async update(categoryId, { name, description }) {
        if (!mongoose.isValidObjectId(categoryId)) {
            throw AppError.badRequest("Category id khong hop le.", { id: categoryId }, "INVALID_IDENTIFIER");
        }

        const existing = await this.categoryRepo.findById(categoryId);
        if (!existing) {
            throw AppError.notFound("Khong tim thay category.", { id: categoryId }, "CATEGORY_NOT_FOUND");
        }

        const patch = {};

        if (name !== undefined) {
            const normalizedName = normalizeName(name, { required: true });
            const nameLower = normalizedName.toLowerCase();
            const duplicated = await this.categoryRepo.findByNormalizedName(nameLower);
            if (duplicated && String(duplicated.id ?? duplicated._id) !== String(categoryId)) {
                throw toDuplicateNameError(normalizedName);
            }
            patch.name = normalizedName;
            patch.nameLower = nameLower;
        }

        if (description !== undefined) {
            patch.description = normalizeDescription(description);
        }

        if (Object.keys(patch).length === 0) {
            throw AppError.badRequest("Khong co thong tin cap nhat.", null, "EMPTY_UPDATE_PAYLOAD");
        }

        try {
            return await this.categoryRepo.updateById(categoryId, patch);
        } catch (err) {
            if (err?.code === 11000 && err?.keyPattern?.nameLower) {
                throw toDuplicateNameError(String(patch.name || ""));
            }
            throw err;
        }
    }
}