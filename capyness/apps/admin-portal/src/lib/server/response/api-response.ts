import { Result } from "./enum";
import type { CustomError } from "./error";

export class ApiResponse<T> {
    private result: Result;
    private data: T | null;
    private error: CustomError | null;
    private cookies: CookieResponse[];

    constructor() {
        this.result = Result.SUCCEEDED;
        this.data = null;
        this.error = null;
        this.cookies = [];
    }

    addError(error: CustomError) {
        this.result = Result.FAILED;
        this.error = error;
    }

    addCookie(cookie: CookieResponse) {
        this.cookies.push(cookie);
    }

    setData(data: T) {
        this.data = data;
    }

    build() {
        return {
            result: this.result,
            data: this.data,
            error: this.error,
            cookies: this.cookies,
        };
    }
}

export interface CookieResponse {
    name: string;
    data: string;
    httpOnly: boolean;
    secure: boolean;
    maxAge: number;
}