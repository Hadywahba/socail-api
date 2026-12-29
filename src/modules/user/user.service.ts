import { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interfaces";
import { UserRepo } from "../../common/repository";
import { UnauthorizedException } from "../../common/exceptions";


export class Userservice {
    private userRep: UserRepo;

    constructor() {
        this.userRep = new UserRepo()
    }


    async profile({
        user
    }: {
        user: HydratedDocument<IUser> | undefined;
    }): Promise<HydratedDocument<IUser>> {

        if (!user) {
            throw new UnauthorizedException(
                "You are not authenticated"
            );
        }

        return user;
    }

    async allUsers() {
        return this.userRep.find({
            // projection: {
            //     firstName: 1,
            //     lastName: 1,
            //     DOB: 1,
            //     phone: 1
            // }
        })

    }
}

export default new Userservice();