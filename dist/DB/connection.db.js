"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrapDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = require("../config");
const model_1 = require("./model");
const redis_1 = require("../common/redis");
const bootstrapDB = async (app, port) => {
    try {
        await mongoose_1.default.connect(config_1.DB_URI, { serverSelectionTimeoutMS: 30000 });
        console.log("DB Connected Successfully");
        await redis_1.cashService.connect();
        await model_1.UserModel.syncIndexes();
        app.listen(port, () => console.log(`Example app listening on port ${port}!`));
    }
    catch (error) {
        console.log(error);
        console.log("Fail to connect on DB");
    }
};
exports.bootstrapDB = bootstrapDB;
