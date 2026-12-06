export interface ErrorDetail {
    field: string;
    message: string;
}

export class AppError extends Error {
    constructor(
        public statusCode: number,
        message: string,
        public errors: ErrorDetail[] = []
    ) {
        super(message);

        this.name = "AppError";
    }
}