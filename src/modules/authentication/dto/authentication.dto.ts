import z from "zod";
import { signUp, login } from "../authentication.validation";


export type SignUpDto = z.infer<ReturnType<typeof signUp>>
export type SignInDto = z.infer<ReturnType<typeof login>>