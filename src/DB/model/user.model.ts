
import mongoose, { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interfaces";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum";
import { compare, decrypt, encrypt, hash } from "../../common/security"
import { BadRequestException } from "../../common/exceptions";

const userSchema = new mongoose.Schema<IUser>({
    firstName: {
        type: String,
        required: [true, 'FirstName is required'],
        minlength: [2, 'FirstName must be at least 2 characters'],
        maxlength: [20, 'FirstName must not exceed 20 characters'],
    },
    lastName: {
        type: String,
        required: [true, 'LastName is required'],
        minlength: [2, 'LastName must be at least 2 characters'],
        maxlength: [20, 'LastName must not exceed 20 characters'],
    },

    email: {
        type: String,
        required: [true, 'email is required'],
        unique: true
    },

    password: {
        type: String,
        required: function (): boolean {
            return this.provider === ProviderEnum.SYSTEM;
        },
        select: false
    },

    phone: {
        type: String,
        unique: true
    },
    DOB: Date,
    ChangeAllCredintialTime: Date,
    image: String,
    confirmEmail: {
        type: Date,
    },
    forgotpasswordOTP: {
        type: String,
    },
    coverimage: [String],
    gender: {
        type: Number,
        enum: GenderEnum,
        default: GenderEnum.MALE
    },
    role: {
        type: Number,
        enum: RoleEnum,
        default: RoleEnum.User
    },
    provider: {
        type: Number,
        enum: ProviderEnum,
        default: ProviderEnum.SYSTEM
    },

}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    optimisticConcurrency: true,
    collection: "Users",
})

userSchema.virtual("userName").set(function (values) {
    const [firstName, lastName] = values?.split(" ") || [];
    this.set({ firstName, lastName })
}).get(function () {

    return `${this.firstName}  ${this.lastName}`
})

userSchema.virtual("age").get(function () {
    if (!this.DOB) return null;

    const today = new Date();
    const birthDate = new Date(this.DOB);

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (
        monthDifference < 0 ||
        (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
        age--;
    }

    return age;
});

// Document Middleware
userSchema.pre('validate', function () {
    if (this.provider === ProviderEnum.GOOGLE && this.password) {
        throw new BadRequestException(
            "Password is not allowed for Google accounts."
        );
    }
});


userSchema.pre('save', async function () {

    if (this.isModified("password") && this.password) {
        this.password = await hash({
            plaintext: this.password
        });
    }

    if (this.isModified("phone") && this.phone) {
        this.phone = await encrypt(this.phone);
    }

});


// Query Middleware
userSchema.post(['find', 'findOne'], async function (result) {

    if (!result) return;
    if (Array.isArray(result)) {

        await Promise.all(
            result.map(async (res) => {
                if (res.phone) {
                    res.phone = await decrypt(res.phone);
                }
            })
        );

    } else {
        if (result.phone) {
            result.phone = await decrypt(result.phone)
        }
    }
})


export const UserModel = mongoose.models.User || mongoose.model<IUser>("User", userSchema);
export type Huser = HydratedDocument<IUser>;