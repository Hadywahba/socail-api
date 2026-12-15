
import { DeleteResult, MongooseUpdateQueryOptions, UpdateQuery, UpdateWithAggregationPipeline, UpdateWriteOpResult } from "mongoose";
import { AggregateOptions } from "mongoose";
import { AnyKeys, CreateOptions, FlattenMaps, HydratedDocument, Model, PipelineStage, PopulateOptions, ProjectionType, QueryFilter, QueryOptions, Types } from "mongoose";

export abstract class DBRepository<TRawDocType> {
    constructor(protected model: Model<TRawDocType>) { }



    async create({ data }: { data: AnyKeys<TRawDocType> }): Promise<HydratedDocument<TRawDocType>>;
    async create({ data, options }: { data: AnyKeys<TRawDocType>[], options?: CreateOptions }): Promise<HydratedDocument<TRawDocType>[]>;

    async create({ data, options }: { data: AnyKeys<TRawDocType> | AnyKeys<TRawDocType>[], options?: CreateOptions }): Promise<HydratedDocument<TRawDocType> | HydratedDocument<TRawDocType>[]> {
        return await this.model.create(data as any, options)

    }

    async createOne({
        data,
        options = {}
    }: {
        data: AnyKeys<TRawDocType>;
        options?: CreateOptions;
    }): Promise<HydratedDocument<TRawDocType>> {

        const [document] = await this.create({ data: [data], options });

        return document as HydratedDocument<TRawDocType>;
    }

    // Find one
    async findOne({
        filter,
        projection,
        options
    }: {
        filter?: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null,
        options?: QueryOptions<TRawDocType> & { lean?: false } | null
    }): Promise<HydratedDocument<TRawDocType> | null | undefined>

    // Find one
    async findOne({
        filter,
        projection,
        options
    }: {
        filter?: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null,
        options?: QueryOptions<TRawDocType> & { lean: true } | null
    }): Promise<FlattenMaps<TRawDocType> | null | undefined>

    // Find one
    async findOne({
        filter = {},
        projection,
        options
    }: {
        filter?: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null,
        options?: QueryOptions<TRawDocType> & { lean?: boolean } | null
    }): Promise<HydratedDocument<TRawDocType> | FlattenMaps<TRawDocType> | null | undefined> {
        const query = this.model.findOne(filter, projection);

        if (options?.populate) {
            query.populate(options.populate as PopulateOptions[]);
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

    // Find by ID - Hydrated Document
    async findById({
        id,
        projection,
        options
    }: {
        id: Types.ObjectId | string,
        projection?: ProjectionType<TRawDocType> | null,
        options?: QueryOptions<TRawDocType> & { lean?: false } | null
    }): Promise<HydratedDocument<TRawDocType> | null | undefined>;

    // Find by ID - Lean Document
    async findById({
        id,
        projection,
        options
    }: {
        id: Types.ObjectId | string,
        projection?: ProjectionType<TRawDocType> | null,
        options: QueryOptions<TRawDocType> & { lean: true }
    }): Promise<FlattenMaps<TRawDocType> | null | undefined>;

    // Find by ID - Implementation
    async findById({
        id,
        projection,
        options
    }: {
        id: Types.ObjectId | string,
        projection?: ProjectionType<TRawDocType> | null,
        options?: QueryOptions<TRawDocType> & { lean?: boolean } | null
    }): Promise<
        HydratedDocument<TRawDocType> |
        FlattenMaps<TRawDocType> |
        null |
        undefined
    > {
        const query = this.model.findById(id, projection);

        if (options?.populate) {
            query.populate(options.populate as PopulateOptions[]);
        }

        if (options?.lean) {
            query.lean();
        }

        return await query.exec();
    }

    // Find - Hydrated Documents
    async find({
        filter,
        projection,
        options
    }: {
        filter?: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null,
        options?: QueryOptions<TRawDocType> & { lean?: false } | null
    }): Promise<HydratedDocument<TRawDocType>[]>;

    // Find - Lean Documents
    async find({
        filter,
        projection,
        options
    }: {
        filter?: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null,
        options: QueryOptions<TRawDocType> & { lean: true }
    }): Promise<FlattenMaps<TRawDocType>[]>;

    // Find - Implementation
    async find({
        filter = {},
        projection,
        options
    }: {
        filter?: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null,
        options?: QueryOptions<TRawDocType> & { lean?: boolean } | null
    }): Promise<
        HydratedDocument<TRawDocType>[] |
        FlattenMaps<TRawDocType>[]
    > {
        const query = this.model.find(filter, projection);

        if (options?.populate) {
            query.populate(options.populate as PopulateOptions[]);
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

    // Count documents
    async countDocuments({
        filter = {}
    }: {
        filter?: QueryFilter<TRawDocType>
    } = {}): Promise<number> {
        return await this.model.countDocuments(filter).exec();
    }

    // Paginate
    async paginate({
        filter = {},
        projection,
        options = {},
        page = 1,
        limit = 5
    }: {
        filter?: QueryFilter<TRawDocType>,
        projection?: ProjectionType<TRawDocType> | null,
        options?: QueryOptions<TRawDocType>,
        page?: number,
        limit?: number
    } = {}) {

        // Skip
        const skip = (page - 1) * limit;

        // Find options
        const findOptions: QueryOptions<TRawDocType> & {
            lean: true
        } = {
            ...options,
            limit,
            skip,
            lean: true
        };

        // Count documents & Find documents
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

        // Total pages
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

    // Exists
    async exists({
        filter = {}
    }: {
        filter?: QueryFilter<TRawDocType>
    } = {}) {
        return await this.model.exists(filter).exec();
    }

    // Aggregate
    async aggregate<TResult = TRawDocType>({
        pipeline = [],
        options = {}
    }: {
        pipeline?: PipelineStage[],
        options?: AggregateOptions
    } = {}): Promise<TResult[]> {
        return await this.model.aggregate<TResult>(
            pipeline,
            options
        ).exec();
    }

    // Update one
    async updateOne({
        filter,
        update,
        options
    }: {
        filter: QueryFilter<TRawDocType>,
        update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline,
        options?: MongooseUpdateQueryOptions<TRawDocType> | null
    }): Promise<UpdateWriteOpResult> {
        return await this.model.updateOne(filter, update, {
            runValidators: true,
            ...options
        }).exec();
    }

    // Update many
    async updateMany({
        filter,
        update,
        options
    }: {
        filter: QueryFilter<TRawDocType>,
        update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline,
        options?: MongooseUpdateQueryOptions<TRawDocType> | null
    }): Promise<UpdateWriteOpResult> {
        return await this.model.updateMany(filter, update, {
            runValidators: true,
            ...options
        }).exec();
    }

    // Find one and update
    async findOneAndUpdate({
        filter,
        update,
        options
    }: {
        filter: QueryFilter<TRawDocType>,
        update: UpdateQuery<TRawDocType>,
        options?: QueryOptions<TRawDocType> & {
            lean?: false,
            includeResultMetadata?: false
        } | null
    }): Promise<HydratedDocument<TRawDocType> | null> {
        return await this.model.findOneAndUpdate(filter, update, {
            returnDocument: "after",
            runValidators: true,
            ...options
        }).exec();
    }

    // Find by ID and update
    async findByIdAndUpdate({
        id,
        update,
        options
    }: {
        id: Types.ObjectId | string,
        update: UpdateQuery<TRawDocType>,
        options?: QueryOptions<TRawDocType> & {
            lean?: false,
            includeResultMetadata?: false
        } | null
    }): Promise<HydratedDocument<TRawDocType> | null> {
        return await this.model.findByIdAndUpdate(id, update, {
            returnDocument: "after",
            runValidators: true,
            ...options
        }).exec();
    }

    // Delete one
    async deleteOne({
        filter,
    }: {
        filter: QueryFilter<TRawDocType>,

    }): Promise<DeleteResult> {
        return await this.model.deleteOne(filter).exec();
    }

    // Delete many
    async deleteMany({
        filter,

    }: {
        filter: QueryFilter<TRawDocType>,
    }): Promise<DeleteResult> {
        return await this.model.deleteMany(filter).exec();
    }

    // Find one and update
    async findOneAndDelete({
        filter,
    }: {
        filter: QueryFilter<TRawDocType>,
    }): Promise<HydratedDocument<TRawDocType> | null> {
        return await this.model.findOneAndDelete(filter).exec();
    }

    // Find by ID and update
    async findByIdAndDelete({
        id,
    }: {
        id: Types.ObjectId | string,
    }): Promise<HydratedDocument<TRawDocType> | null> {
        return await this.model.findByIdAndDelete(id).exec();
    }
}


