import z from "zod";
import { signUp } from "../authentication.validation";


export type SignUpDto = z.infer<ReturnType<typeof signUp>>