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

    if (cleanMessageText.length > 2000) {
        return res.status(400).json({
            status: "error",
            message: "Message cannot exceed 2000 characters",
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

export const validateMessageImage = (req, res, next) => {
    const { image } = req.body || {};
    if (image === undefined || image === null || image === "") {
        return next();
    }

    const maxMessageImageBytes = 15 * 1024 * 1024;
    const imageDataUrl = typeof image === "string"
        ? image.match(/^data:image\/(jpeg|png|webp);base64,/i)
        : null;

    if (!imageDataUrl) {
        return res.status(400).json(new ApiResponse(
            400,
            "Message image must be a JPEG, PNG, or WebP image data URL"
        ));
    }

    const base64Image = image.slice(imageDataUrl[0].length);
    const paddingLength = base64Image.endsWith("==") ? 2 : base64Image.endsWith("=") ? 1 : 0;
    const imageSizeBytes = Math.floor(base64Image.length * 3 / 4) - paddingLength;

    if (imageSizeBytes >= maxMessageImageBytes) {
        return res.status(400).json(new ApiResponse(400, "Message image must be smaller than 15 MB"));
    }

    req.validatedData = {
        ...req.validatedData,
        image
    };

    next();
};