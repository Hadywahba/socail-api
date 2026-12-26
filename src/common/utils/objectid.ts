import mongoose from "mongoose";

export const ConvertToObjectId = (id: string): mongoose.Types.ObjectId => {
    return new mongoose.Types.ObjectId(id);
}