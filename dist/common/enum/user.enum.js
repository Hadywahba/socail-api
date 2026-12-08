"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleEnum = exports.ProviderEnum = exports.GenderEnum = void 0;
var GenderEnum;
(function (GenderEnum) {
    GenderEnum[GenderEnum["MALE"] = 0] = "MALE";
    GenderEnum[GenderEnum["FEMALE"] = 1] = "FEMALE";
})(GenderEnum || (exports.GenderEnum = GenderEnum = {}));
var ProviderEnum;
(function (ProviderEnum) {
    ProviderEnum[ProviderEnum["SYSTEM"] = 0] = "SYSTEM";
    ProviderEnum[ProviderEnum["GOOGLE"] = 1] = "GOOGLE";
    ProviderEnum[ProviderEnum["FACEBOOK"] = 2] = "FACEBOOK";
    ProviderEnum[ProviderEnum["GITHUB"] = 3] = "GITHUB";
})(ProviderEnum || (exports.ProviderEnum = ProviderEnum = {}));
var RoleEnum;
(function (RoleEnum) {
    RoleEnum[RoleEnum["Admin"] = 0] = "Admin";
    RoleEnum[RoleEnum["User"] = 1] = "User";
})(RoleEnum || (exports.RoleEnum = RoleEnum = {}));
