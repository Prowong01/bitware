/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiResponse } from "../response/api-response";
import { Result } from "../response/enum";

export const handleResponse = (apiResponse: ApiResponse<any>) => {
    const response = apiResponse.build();
    const headers = new Headers();
    headers.set("Content-Type", "application/json");

    if (response.cookies && response.cookies.length > 0) {
        response.cookies.forEach(cookie => {
            headers.append("Set-Cookie", `${cookie.name}=${cookie.data}; HttpOnly=${cookie.httpOnly}; Secure=${cookie.secure}; Max-Age=${cookie.maxAge}`);
        });
    }

    if (response.error) {
        return new Response(JSON.stringify({errorMessage: response.error.message}), {
            status: response.error.statusCode,
            headers: headers
        });
    }

    return new Response(JSON.stringify(response.data), {
        status: response.result === Result.SUCCEEDED ? 200 : 500,
        headers: headers
    });
}