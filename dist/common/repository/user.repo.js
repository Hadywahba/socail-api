"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepo = void 0;
const base_repository_1 = require("./base.repository");
const model_1 = require("../../DB/model");
class UserRepo extends base_repository_1.DBRepository {
    constructor() {
        super(model_1.UserModel);
    }
}
exports.UserRepo = UserRepo;
