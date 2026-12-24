import api from "./axios";

export const getAllDocuments = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
            ([, value]) => value !== "" && value !== undefined && value !== null
        )
    );
    return await api.get("/documents", { params: cleanParams });
};

export const uploadDocument = async (formData, onUploadProgress) => {
    return await api.post("/documents/upload", formData, {
        onUploadProgress,
    });
};

export const deleteDocument = async (id) => {
    return await api.delete(`/documents/${id}`);
};
