import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    deleteDocument,
    getAllDocuments,
    uploadDocument,
} from "../../api/documents.api";
import { queryKeys } from "../../constants/queryKeys";

export function useDocuments(filters = {}) {
    return useQuery({
        queryKey: queryKeys.documents.list(filters),
        queryFn: () => getAllDocuments(filters),
        placeholderData: (prev) => prev,
    });
}

export function useUploadDocument() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ formData, onProgress }) =>
            uploadDocument(formData, onProgress),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
        },
    });
}

export function useDeleteDocument() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteDocument,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
        },
    });
}
