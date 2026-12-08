import { AnyKeys, CreateOptions, HydratedDocument, Model } from "mongoose";

export abstract class DBRepository<TRowDocument> {
    constructor(protected model: Model<TRowDocument>) { }



    async create({ data }: { data: AnyKeys<TRowDocument> }): Promise<HydratedDocument<TRowDocument>>;
    async create({ data, options }: { data: AnyKeys<TRowDocument>[], options?: CreateOptions }): Promise<HydratedDocument<TRowDocument>[]>;

    async create({ data, options }: { data: AnyKeys<TRowDocument> | AnyKeys<TRowDocument>[], options?: CreateOptions }): Promise<HydratedDocument<TRowDocument> | HydratedDocument<TRowDocument>[]> {
        return await this.model.create(data as any, options)

    }

    async createOne({
        data,
        options={}
    }: {
        data: AnyKeys<TRowDocument>;
        options?: CreateOptions;
    }): Promise<HydratedDocument<TRowDocument>> {

        const [document] = await this.create({data:[data], options});

        return document as HydratedDocument<TRowDocument>;
    }
}