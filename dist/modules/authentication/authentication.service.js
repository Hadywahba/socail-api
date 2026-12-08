"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticationService = void 0;
const repository_1 = require("../../common/repository");
class AuthenticationService {
    userRep;
    constructor() {
        this.userRep = new repository_1.UserRepo();
    }
    signUp = async ({ userName, email, role, phone, password, gender, confirmPassword, DOB }) => {
        console.log(userName);
        const account = await this.userRep.createOne({
            data: { userName, email, role, phone, password, gender, DOB, confirmPassword }
        });
        return account.toObject();
    };
}
exports.AuthenticationService = AuthenticationService;
exports.default = new AuthenticationService();
