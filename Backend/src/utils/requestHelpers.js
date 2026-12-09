import fs from "fs";

export const isNonEmptyString = (value) =>
    typeof value === "string" && value.trim().length > 0;

export const cleanupLocalFile = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch (err) {
            console.error("Failed to remove temp file:", err);
        }
    }
};

export const parsePagination = (pageQuery, limitQuery, defaultLimit = 10, maxLimit = 50) => {
    const page = Math.max(1, parseInt(pageQuery, 10) || 1);
    const limit = Math.min(Math.max(1, parseInt(limitQuery, 10) || defaultLimit), maxLimit);
    return { page, limit, skip: (page - 1) * limit };
};
