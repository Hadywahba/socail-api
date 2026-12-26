import { GenderEnum, ProviderEnum, RoleEnum } from "../enum";

export interface IUser {
    firstName: string;
    lastName: string;
    userName?: string;
    email: string;
    password: string;
    phone?: string;
    DOB?: string;
    age?: string;
    ChangeAllCredintialTime?: Date,
    image?: String,
    confirmEmail?: Date;
    confirmPassword?:string;
    forgotpasswordOTP?: string;
    coverimage?: string[];
    gender: GenderEnum
    role: RoleEnum;
    provider: ProviderEnum;
    createdAt?: string;
    updatedAt?: string;



}