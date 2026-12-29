"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const enum_1 = require("../../common/enum");
const security_1 = require("../../common/security");
const exceptions_1 = require("../../common/exceptions");
const userSchema = new mongoose_1.default.Schema({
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
        required: function () {
            return this.provider === enum_1.ProviderEnum.SYSTEM;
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
        enum: enum_1.GenderEnum,
        default: enum_1.GenderEnum.MALE
    },
    role: {
        type: Number,
        enum: enum_1.RoleEnum,
        default: enum_1.RoleEnum.User
    },
    provider: {
        type: Number,
        enum: enum_1.ProviderEnum,
        default: enum_1.ProviderEnum.SYSTEM
    },
}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    optimisticConcurrency: true,
    collection: "Users",
});
userSchema.virtual("userName").set(function (values) {
    const [firstName, lastName] = values?.split(" ") || [];
    this.set({ firstName, lastName });
}).get(function () {
    return `${this.firstName}  ${this.lastName}`;
});
userSchema.virtual("age").get(function () {
    if (!this.DOB)
        return null;
    const today = new Date();
    const birthDate = new Date(this.DOB);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (monthDifference < 0 ||
        (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
});
userSchema.pre('validate', function () {
    if (this.provider === enum_1.ProviderEnum.GOOGLE && this.password) {
        throw new exceptions_1.BadRequestException("Password is not allowed for Google accounts.");
    }
});
userSchema.pre('save', async function () {
    if (this.isModified("password") && this.password) {
        this.password = await (0, security_1.hash)({
            plaintext: this.password
        });
    }
    if (this.isModified("phone") && this.phone) {
        this.phone = await (0, security_1.encrypt)(this.phone);
    }
});
userSchema.post(['find', 'findOne'], async function (result) {
    if (!result)
        return;
    if (Array.isArray(result)) {
        await Promise.all(result.map(async (res) => {
            if (res.phone) {
                res.phone = await (0, security_1.decrypt)(res.phone);
            }
        }));
    }
    else {
        if (result.phone) {
            result.phone = await (0, security_1.decrypt)(result.phone);
        }
    }
});
exports.UserModel = mongoose_1.default.models.User || mongoose_1.default.model("User", userSchema);
