import { Model } from "mongoose"
import { SignUpDto } from "./dto/authentication.dto"
import { UserRepo } from "../../common/repository"
import { IUser } from "../../common/interfaces"
import { Huser } from "../../DB/model"




export class AuthenticationService {
  private userRep: UserRepo
  constructor() {
    this.userRep = new UserRepo()
  }

  signUp = async ({ userName, email, role, phone, password, gender, confirmPassword, DOB }: SignUpDto['body']):Promise<IUser> => {
    console.log(userName)
    const account:Huser = await this.userRep.createOne({
      data:{userName, email, role, phone, password, gender, DOB , confirmPassword}
    })
    return account.toObject() as IUser
  }
}


export default new AuthenticationService()