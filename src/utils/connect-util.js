import {createRequest, sendResponse} from "@mjackson/node-fetch-server";

export function connectRequestMiddleware(fetcher) {
    return async (req, res, next) => {
        try {
            const request = createRequest(req, res);
            const response = await fetcher(request);

            if (response === undefined) {
                next();
                return;
            }

            await sendResponse(res, response);
        }
        catch (error) {
            next(error);
        }
    };
}