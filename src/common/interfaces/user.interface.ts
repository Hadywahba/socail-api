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
    ChangeAllCredintialTime?: string,
    image?: String,
    confirmEmail?: string;
    confirmPassword?:string;
    forgotpasswordOTP?: string;
    coverimage?: string[];
    gender: GenderEnum.MALE
    role: RoleEnum.User;
    provider: ProviderEnum.SYSTEM;
    createdAt?: string;
    updatedAt?: string;



}