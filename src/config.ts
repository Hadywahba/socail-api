import { config } from 'dotenv';
import { resolve } from 'node:path';

export const NODE_ENV = process.env.NODE_ENV ?? 'development'
config({
  path: resolve(`.env.${NODE_ENV}`)
});

// Port
export const PORT : number = parseInt(process.env.PORT ?? "9000") as number

//  DB URL
export const DB_URI :string = process.env.DB_URI as string

// Redis URI
export const REDIS_URI :string  = process.env.REDIS_URI as string

// Hash
export const SALT :number  = parseInt(process.env.SALT ?? "12")

// Encode & Decode
export const IV_LENGTH : number = parseInt(process.env.IV_LENGTH ?? "16")
export const ENCRYPTION_SECRET_KEY : string = process.env.ENCRYPTION_SECRET_KEY as string

// Access_Token Signature
export const ACCESS_USER_TOKEN_SIGNATURE :string  = process.env.ACCESS_USER_TOKEN_SIGNATURE as string
export const ACCESS_ADMIN_TOKEN_SIGNATURE :string  = process.env.ACCESS_ADMIN_TOKEN_SIGNATURE as string

// Access_Token Expires
export const ACCESS_EXPIRES_IN : number = parseInt(process.env.ACCESS_EXPIRES_IN ?? "1800")

// Refresh_Token Signature
export const REFRESH_USER_TOKEN_SIGNATURE :string = process.env.REFRESH_USER_TOKEN_SIGNATURE as string
export const REFRESH_ADMIN_TOKEN_SIGNATURE :string = process.env.REFRESH_ADMIN_TOKEN_SIGNATURE as string

// Refresh_Token Expires
export const REFRESH_EXPIRES_IN : number = parseInt(process.env.REFRESH_EXPIRES_IN ?? "31536000") as number


// WEB_CLIENT_IDS For Google
export const WEB_CLIENT_IDS :string[] = process.env.WEB_CLIENT_IDS?.split(",") || [];

// GitHub OAuth
export const GITHUB_CLIENT_IDS:string  = process.env.GITHUB_CLIENT_IDS as string;
export const GITHUB_CLIENT_SECRET:string  = process.env.GITHUB_CLIENT_SECRET as string;
export const GITHUB_CALLBACK_URL:string  = process.env.GITHUB_CALLBACK_URL as string;


// GMAIL
export const APP_PASSWORD :string  = process.env.APP_PASSWORD as string;
export const APP_EMAIL :string  = process.env.APP_EMAIL as string;
export const APP_NAME :string  = process.env.APP_NAME as string;

// Social Media
export const FACEBOOK_URL :string  = process.env.FACEBOOK_URL as string;
export const INSTAGRAM_URL :string  = process.env.INSTAGRAM_URL as string;
export const LINKEDIN_URL :string  = process.env.LINKEDIN_URL as string;
export const X_URL :string  = process.env.X_URL as string;

// Cors
export const CORS_LIST :string  = process.env.CORS_LIST as string;