
export interface IError extends Error {
    status: number;
    errors?: string[];
}