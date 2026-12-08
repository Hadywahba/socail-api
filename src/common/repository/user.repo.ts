import { IUser } from "../interfaces/user.interface";
import { DBRepository } from "./base.repository";
import { UserModel } from "../../DB/model";

export class UserRepo extends DBRepository<IUser> {

    constructor() {
        super(UserModel);
    }
}