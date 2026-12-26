import { EventEmitter } from "node:events";
import { confirmEmailTemplate } from "../templates";
import { sendEmail } from "../email";
import { EmailSubjectEnum } from "../enum";
import { ISendEmail } from "../interfaces";

interface IEmailEventPayload {
    recipient: Pick<ISendEmail, "to" | "cc" | "bcc">;
    subject: EmailSubjectEnum;
    data: {
        userName: string;
        code: string;
    };
}

export const emailEvent = new EventEmitter();

// Confirm Email
emailEvent.on(
    "confirmEmail",
    async ({ recipient, subject, data }: IEmailEventPayload) => {
        try {
            await sendEmail({
                ...recipient,
                subject,
                html: confirmEmailTemplate({
                    userName: data.userName,
                    code: data.code,
                    subject,
                }),
            });
        } catch (error) {
            console.error(error);
        }
    }
);

// Forgot Password
emailEvent.on(
    "forgotPassword",
    async ({ recipient, subject, data }: IEmailEventPayload) => {
        try {
            await sendEmail({
                ...recipient,
                subject,
                html: confirmEmailTemplate({
                    userName: data.userName,
                    code: data.code,
                    subject,
                }),
            });
        } catch (error) {
            console.error(error);
        }
    }
);