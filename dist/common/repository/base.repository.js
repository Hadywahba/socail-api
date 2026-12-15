"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DBRepository = void 0;
class DBRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create({ data, options }) {
        return await this.model.create(data, options);
    }
    async createOne({ data, options = {} }) {
        const [document] = await this.create({ data: [data], options });
        return document;
    }
    async findOne({ filter = {}, projection, options }) {
        const query = this.model.findOne(filter, projection);
        if (options?.populate) {
            query.populate(options.populate);
        }
        if (options?.lean) {
            query.lean();
        }
        if (options?.sort) {
            query.sort(options.sort);
        }
        if (options?.skip !== undefined) {
            query.skip(options.skip);
        }
        return await query.exec();
    }
    async findById({ id, projection, options }) {
        const query = this.model.findById(id, projection);
        if (options?.populate) {
            query.populate(options.populate);
        }
        if (options?.lean) {
            query.lean();
        }
        return await query.exec();
    }
    async find({ filter = {}, projection, options }) {
        const query = this.model.find(filter, projection);
        if (options?.populate) {
            query.populate(options.populate);
        }
        if (options?.lean) {
            query.lean();
        }
        if (options?.sort) {
            query.sort(options.sort);
        }
        if (options?.select) {
            query.sort(options.select);
        }
        if (options?.skip !== undefined) {
            query.skip(options.skip);
        }
        if (options?.limit !== undefined) {
            query.limit(options.limit);
        }
        return await query.exec();
    }
    async countDocuments({ filter = {} } = {}) {
        return await this.model.countDocuments(filter).exec();
    }
    async paginate({ filter = {}, projection, options = {}, page = 1, limit = 5 } = {}) {
        const skip = (page - 1) * limit;
        const findOptions = {
            ...options,
            limit,
            skip,
            lean: true
        };
        const [count, docs] = await Promise.all([
            this.countDocuments({
                filter
            }),
            this.find({
                filter,
                ...(projection !== undefined && { projection }),
                options: findOptions
            })
        ]);
        const pages = Math.ceil(count / limit);
        return {
            metaData: {
                totalPages: pages,
                limit,
                count,
                page
            },
            docs
        };
    }
    async exists({ filter = {} } = {}) {
        return await this.model.exists(filter).exec();
    }
    async aggregate({ pipeline = [], options = {} } = {}) {
        return await this.model.aggregate(pipeline, options).exec();
    }
    async updateOne({ filter, update, options }) {
        return await this.model.updateOne(filter, update, {
            runValidators: true,
            ...options
        }).exec();
    }
    async updateMany({ filter, update, options }) {
        return await this.model.updateMany(filter, update, {
            runValidators: true,
            ...options
        }).exec();
    }
    async findOneAndUpdate({ filter, update, options }) {
        return await this.model.findOneAndUpdate(filter, update, {
            returnDocument: "after",
            runValidators: true,
            ...options
        }).exec();
    }
    async findByIdAndUpdate({ id, update, options }) {
        return await this.model.findByIdAndUpdate(id, update, {
            returnDocument: "after",
            runValidators: true,
            ...options
        }).exec();
    }
    async deleteOne({ filter, }) {
        return await this.model.deleteOne(filter).exec();
    }
    async deleteMany({ filter, }) {
        return await this.model.deleteMany(filter).exec();
    }
    async findOneAndDelete({ filter, }) {
        return await this.model.findOneAndDelete(filter).exec();
    }
    async findByIdAndDelete({ id, }) {
        return await this.model.findByIdAndDelete(id).exec();
    }
}
exports.DBRepository = DBRepository;
