import z from "zod";
import { signUp, login, logout } from "../authentication.validation";


export type SignUpDto = z.infer<ReturnType<typeof signUp>>
export type SignInDto = z.infer<ReturnType<typeof login>>
export type LogoutDto = z.infer<ReturnType<typeof logout>>;