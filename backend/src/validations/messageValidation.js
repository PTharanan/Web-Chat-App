import ApiResponse from "../utils/ApiResponse.js"

export const validateMessageText = (req, res, next) => {
    // Body Safety: Prevents crash if req.body is undefined
    const { text } = req.body || {};

    if (typeof text !== "string") {
        return res.status(400).json({
            status: "error",
            message: "Message must be a valid text",
            data: null
        });
    }

    const cleanMessageText = text.trim();

    if (!cleanMessageText) {
        return res.status(400).json({
            status: "error",
            message: "Message cannot be empty",
            data: null
        });
    }

    if (cleanMessageText.length <= 1 || cleanMessageText.length >= 2000) {
        return res.status(400).json({
            status: "error",
            message: "Message must be between 1 and 2000 characters",
            data: null
        });
    }

    // Secure Data Transfer: Pass only the sanitized username to the controller & Merge with existing validatedData
    req.validatedData = {
        ...req.validatedData,
        text: cleanMessageText
    };

    next();
};