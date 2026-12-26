import { SendMailOptions } from "nodemailer";

export interface ISendEmail {
    to?: string | string[];
    cc?: string | string[];
    bcc?: string | string[];
    subject: string;
    text?: string;
    html?: string;
    attachments?: SendMailOptions["attachments"];
}