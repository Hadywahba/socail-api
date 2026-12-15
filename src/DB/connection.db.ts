import mongoose from "mongoose";
import { DB_URI } from "../config";
import express from "express";
import { UserModel } from "./model";
import { cashService } from "../common/redis";



export const bootstrapDB = async (app:express.Application, port:number) => {
    try {

        await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 30000 });
        console.log("DB Connected Successfully");
        await cashService.connect();
        await UserModel.syncIndexes();
        app.listen(port, () => console.log(`Example app listening on port ${port}!`))

    } catch (error) {

        console.log(error)
        console.log("Fail to connect on DB")

    }
}