import mongoose from "mongoose";

export const ConvertToObjectId = (id:string) => {
    return new mongoose.Types.ObjectId(id);
}