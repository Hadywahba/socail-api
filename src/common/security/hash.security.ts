import { SALT } from "../../config.js";
import bcrypt from 'bcrypt'
import { SecuirtyHashEnum } from "../enum/index.js";
import argon2 from "argon2";



export const hash = async ({
    plaintext,
    salt_round = SALT,
    minor = "b",
    approach = SecuirtyHashEnum.BYCRYPT
}: {
    plaintext: string;
    salt_round?: number;
    minor?: "a" | "b";
    approach?: SecuirtyHashEnum;
}): Promise<string> => {
    let cipherText = undefined;
    switch (approach) {
        case SecuirtyHashEnum.BYCRYPT:
            const saltSignature = await bcrypt.genSalt(salt_round, minor);
            return await bcrypt.hash(plaintext, saltSignature);


        case SecuirtyHashEnum.ARGON2:
            return await argon2.hash(plaintext);


        default:
            throw new Error("Unsupported hashing approach");
    }




}


export const compare = async ({
    plaintext,
    cipherText,
    approach = SecuirtyHashEnum.BYCRYPT
}: {
    plaintext: string;
    cipherText: string;
    approach?: SecuirtyHashEnum;
}): Promise<boolean> => {
    let match = false;
    switch (approach) {
        case SecuirtyHashEnum.BYCRYPT:
            match = await bcrypt.compare(plaintext, cipherText);
            break;

        case SecuirtyHashEnum.ARGON2:
            match = await argon2.verify(cipherText, plaintext);
            break;

        default:
            break;
    }


    return match
}