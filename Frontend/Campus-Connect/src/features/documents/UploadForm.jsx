import { useRef, useState } from "react";
import { FileUp, Loader2, Upload, X } from "lucide-react";
import { BRANCHES, BRANCH_LABELS } from "../../constants/branches";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import ErrorMessage from "../../components/common/ErrorMessage";
import { useUploadDocument } from "./useDocuments";

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const branchOptions = BRANCHES.map((code) => ({
    value: code,
    label: `${code} — ${BRANCH_LABELS[code]}`,
}));

function formatFileSize(bytes) {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function UploadForm({ onSuccess, onCancel }) {
    const uploadMutation = useUploadDocument();
    const fileInputRef = useRef(null);

    const [formValues, setFormValues] = useState({
        title: "",
        courseCode: "",
        branch: "",
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [uploadProgress, setUploadProgress] = useState(0);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE_BYTES) {
            setSelectedFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            setFieldErrors((prev) => ({
                ...prev,
                file: `File is too large (${formatFileSize(
                    file.size
                )}). Maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`,
            }));
            return;
        }

        setFieldErrors((prev) => ({ ...prev, file: "" }));
        setSelectedFile(file);
    };

    const handleClearFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const validate = () => {
        const nextErrors = {};

        if (!formValues.title.trim()) {
            nextErrors.title = "Document title is required.";
        }
        if (!formValues.courseCode.trim()) {
            nextErrors.courseCode = "Course code is required.";
        }
        if (!formValues.branch) {
            nextErrors.branch = "Please select a branch.";
        }
        if (!selectedFile) {
            nextErrors.file = "Please choose a file to upload.";
        } else if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
            nextErrors.file = `Maximum allowed file size is ${MAX_FILE_SIZE_MB} MB.`;
        }

        setFieldErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("title", formValues.title.trim());
        formData.append("courseCode", formValues.courseCode.trim().toUpperCase());
        formData.append("branch", formValues.branch);

        setUploadProgress(0);

        try {
            await uploadMutation.mutateAsync({
                formData,
                onProgress: (event) => {
                    if (event.total) {
                        const percent = Math.round((event.loaded * 100) / event.total);
                        setUploadProgress(percent);
                    }
                },
            });

            setFormValues({ title: "", courseCode: "", branch: "" });
            handleClearFile();
            setUploadProgress(0);
            if (onSuccess) onSuccess();
        } catch {
            setUploadProgress(0);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <ErrorMessage message={uploadMutation.error?.message || ""} />

            <div className="grid grid-cols-12 gap-4">
                <div className="col-span-5">
                    <Input
                        label="Title"
                        name="title"
                        placeholder="e.g. Operating Systems Unit 2 Notes"
                        value={formValues.title}
                        onChange={handleChange}
                        error={fieldErrors.title}
                        required
                    />
                </div>

                <div className="col-span-3">
                    <Input
                        label="Course Code"
                        name="courseCode"
                        placeholder="e.g. CS301"
                        value={formValues.courseCode}
                        onChange={handleChange}
                        error={fieldErrors.courseCode}
                        required
                    />
                </div>

                <div className="col-span-4">
                    <Select
                        label="Branch"
                        name="branch"
                        placeholder="Select branch"
                        options={branchOptions}
                        value={formValues.branch}
                        onChange={handleChange}
                        error={fieldErrors.branch}
                        required
                    />
                </div>
            </div>

            <div>
                <label
                    htmlFor="resource-file"
                    className="inline-block mb-1.5 pl-0.5 text-sm font-medium text-slate-700"
                >
                    File <span className="text-xs font-normal text-slate-400">(Max 10 MB)</span>
                </label>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
                            <FileUp className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <input
                                ref={fileInputRef}
                                id="resource-file"
                                name="file"
                                type="file"
                                onChange={handleFileChange}
                                disabled={uploadMutation.isPending}
                                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                            />
                            {selectedFile && (
                                <p className="mt-1 text-xs text-slate-500 truncate">
                                    Selected: <span className="font-medium text-slate-700">{selectedFile.name}</span> ({formatFileSize(selectedFile.size)})
                                </p>
                            )}
                        </div>
                    </div>

                    {selectedFile && !uploadMutation.isPending && (
                        <button
                            type="button"
                            onClick={handleClearFile}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
                            title="Clear selected file"
                            aria-label="Clear selected file"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {fieldErrors.file && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.file}</p>
                )}
            </div>

            {uploadMutation.isPending && (
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                        <span>
                            {uploadProgress < 100
                                ? "Uploading file..."
                                : "Finalizing upload..."}
                        </span>
                        <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                            className="h-full bg-indigo-600 transition-all duration-150"
                            style={{ width: `${uploadProgress}%` }}
                        />
                    </div>
                </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
                {onCancel && (
                    <Button
                        onClick={onCancel}
                        disabled={uploadMutation.isPending}
                        bgColor="bg-slate-100 hover:bg-slate-200"
                        textColor="text-slate-700"
                    >
                        Cancel
                    </Button>
                )}
                <Button type="submit" disabled={uploadMutation.isPending}>
                    {uploadMutation.isPending ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Uploading...</span>
                        </>
                    ) : (
                        <>
                            <Upload className="h-4 w-4" />
                            <span>Upload Resource</span>
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}

export default UploadForm;
