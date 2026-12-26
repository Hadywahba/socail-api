import { EmailSubjectEnum } from "../enum";

export const UserEmailKey = ({
    email,
    subject,
}: {
    email: string;
    subject: EmailSubjectEnum;
}): string => {
    return `USER::${email}::${subject}::OTP`;
};

export const UserEmailTrialsKey = ({
    email,
    subject,
}: {
    email: string;
    subject: EmailSubjectEnum;
}): string => {
    return `${UserEmailKey({ email, subject })}::Trials`;
};

export const UserEmailLoginTrialsKey = ({
    email,
}: {
    email: string;
}): string => {
    return `USER::${email}::LoginTrials`;
};

export const resetPasswordKey = (resetToken: string): string => {
    return `RESET_PASSWORD::${resetToken}`;
};

import { Types } from "mongoose";

interface IUserKey {
    userId: string | Types.ObjectId;
}

interface IRevokeTokenKey extends IUserKey {
    jti: string;
}

// User Base Key
export const userBaseKey = ({ userId }: IUserKey): string => {
    return `User :: ${userId.toString()}`;
};

// Profile Cache
export const userProfileKey = ({ userId }: IUserKey): string => {
    return `${userBaseKey({ userId })} :: Profile`;
};

// Base Revoke Token Key
export const userBaseRevokeTokenKey = ({
    userId,
}: IUserKey): string => {
    return `${userBaseKey({ userId })} :: Revoke Token`;
};

// Revoke Specific Token
export const revokeTokenKey = ({
    userId,
    jti,
}: IRevokeTokenKey): string => {
    return `${userBaseRevokeTokenKey({ userId })} :: ${jti}`;
};