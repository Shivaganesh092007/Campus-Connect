import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Loader2, Save, X } from "lucide-react";
import { BRANCHES, BRANCH_LABELS } from "../../constants/branches";
import useAuth from "../../hooks/useAuth";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import ErrorMessage from "../../components/common/ErrorMessage";
import { useUpdateProfile } from "./useProfile";

const branchOptions = BRANCHES.map((code) => ({
    value: code,
    label: `${code} — ${BRANCH_LABELS[code]}`,
}));

function EditProfileForm() {
    const { user } = useAuth();
    const updateMutation = useUpdateProfile();
    const fileInputRef = useRef(null);

    const [fullName, setFullName] = useState(user?.fullName || "");
    const [branch, setBranch] = useState(user?.branch || "");
    const [avatarFile, setAvatarFile] = useState(null);
    const [fieldError, setFieldError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const avatarPreview = useMemo(() => {
        return avatarFile ? URL.createObjectURL(avatarFile) : "";
    }, [avatarFile]);

    useEffect(() => {
        if (!avatarPreview) return undefined;
        return () => URL.revokeObjectURL(avatarPreview);
    }, [avatarPreview]);

    const handleClearAvatar = () => {
        setAvatarFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setFieldError("Please select a valid image file.");
            return;
        }

        setFieldError("");
        setAvatarFile(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFieldError("");
        setSuccessMessage("");

        const trimmedName = fullName.trim();
        const hasNameChange = trimmedName && trimmedName !== user?.fullName;
        const hasBranchChange = branch && branch !== user?.branch;

        if (!hasNameChange && !hasBranchChange && !avatarFile) {
            setFieldError("Make at least one change before saving.");
            return;
        }

        const formData = new FormData();
        if (hasNameChange) formData.append("fullName", trimmedName);
        if (hasBranchChange) formData.append("branch", branch);
        if (avatarFile) formData.append("avatarImage", avatarFile);

        try {
            await updateMutation.mutateAsync(formData);
            handleClearAvatar();
            setSuccessMessage("Profile updated successfully.");
        } catch {
            // Error handled via updateMutation.error
        }
    };

    const errorMessage = fieldError || updateMutation.error?.message || "";

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {successMessage && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
                    {successMessage}
                </div>
            )}
            <ErrorMessage message={errorMessage} />

            {/* Avatar Upload */}
            <div className="flex items-center gap-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
                <div className="relative shrink-0">
                    <Avatar
                        src={avatarPreview || user?.avatarImage}
                        name={fullName || user?.fullName}
                        size="lg"
                    />
                    {avatarPreview && (
                        <button
                            type="button"
                            onClick={handleClearAvatar}
                            className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-white hover:bg-red-600 cursor-pointer"
                            aria-label="Remove selected avatar"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <label
                        htmlFor="settings-avatar"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700"
                    >
                        <ImagePlus className="h-4 w-4 text-indigo-600" />
                        <span>Change Avatar</span>
                    </label>
                    <input
                        ref={fileInputRef}
                        id="settings-avatar"
                        name="avatarImage"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="mt-1.5 block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Input
                    label="Full Name"
                    name="fullName"
                    value={fullName}
                    onChange={(e) => {
                        setFullName(e.target.value);
                        setSuccessMessage("");
                    }}
                    placeholder="Your full name"
                />

                <Select
                    label="Branch"
                    name="branch"
                    options={branchOptions}
                    value={branch}
                    onChange={(e) => {
                        setBranch(e.target.value);
                        setSuccessMessage("");
                    }}
                    placeholder=""
                />
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Saving...</span>
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4" />
                            <span>Save Profile</span>
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}

export default EditProfileForm;
