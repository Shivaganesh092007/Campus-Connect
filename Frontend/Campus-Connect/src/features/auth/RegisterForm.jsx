import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, ImagePlus, Loader2, UserPlus, X } from "lucide-react";
import { BRANCHES, BRANCH_LABELS } from "../../constants/branches";
import { ROUTES } from "../../constants/routes";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import ErrorMessage from "../../components/common/ErrorMessage";
import { useLoginMutation, useRegisterMutation } from "./useAuthMutations";

const branchOptions = BRANCHES.map((code) => ({
    value: code,
    label: `${code} — ${BRANCH_LABELS[code]}`,
}));

function RegisterForm() {
    const navigate = useNavigate();
    const registerMutation = useRegisterMutation();
    const loginMutation = useLoginMutation();

    const [formValues, setFormValues] = useState({
        fullName: "",
        username: "",
        email: "",
        password: "",
        branch: "",
    });
    const [avatarFile, setAvatarFile] = useState(null);
    const fileInputRef = useRef(null);
    const [fieldErrors, setFieldErrors] = useState({});

    const avatarPreview = useMemo(() => {
        return avatarFile ? URL.createObjectURL(avatarFile) : "";
    }, [avatarFile]);

    useEffect(() => {
        if (!avatarPreview) return undefined;
        return () => URL.revokeObjectURL(avatarPreview);
    }, [avatarPreview]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setFieldErrors((prev) => ({
                ...prev,
                avatarImage: "Please choose a valid image file.",
            }));
            return;
        }

        setFieldErrors((prev) => ({ ...prev, avatarImage: "" }));
        setAvatarFile(file);
    };

    const handleClearAvatar = () => {
        setAvatarFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const validate = () => {
        const nextErrors = {};

        if (!formValues.fullName.trim()) {
            nextErrors.fullName = "Full name is required.";
        }
        if (!formValues.username.trim()) {
            nextErrors.username = "Username is required.";
        }
        if (!formValues.email.trim()) {
            nextErrors.email = "Email is required.";
        }
        if (formValues.password.length < 6) {
            nextErrors.password = "Password must be at least 6 characters.";
        }
        if (!formValues.branch) {
            nextErrors.branch = "Please select your branch.";
        }

        setFieldErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const isSubmitting = registerMutation.isPending || loginMutation.isPending;
    const errorMessage = registerMutation.error?.message || "";

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        const formData = new FormData();
        formData.append("fullName", formValues.fullName.trim());
        formData.append("username", formValues.username.trim());
        formData.append("email", formValues.email.trim());
        formData.append("password", formValues.password);
        formData.append("branch", formValues.branch);

        if (avatarFile) {
            formData.append("avatarImage", avatarFile);
        }

        try {
            await registerMutation.mutateAsync(formData);

            //auto login
            try {
                await loginMutation.mutateAsync({
                    identifier: formValues.email.trim(),
                    password: formValues.password,
                });
                navigate(ROUTES.HOME, { replace: true });
            } catch {
                navigate(ROUTES.LOGIN, {
                    replace: true,
                    state: { message: "Account created successfully! Please sign in." },
                });
            }
        } catch {
            // Error state is handled via registerMutation.error
        }
    };

    return (
        <div className="mx-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 shadow-sm">
            <div className="mb-6 flex flex-col items-center text-center">
                <div className="mb-4 inline-flex items-center gap-2.5 select-none">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                        <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="text-lg font-bold tracking-tight text-slate-900">
                        Campus<span className="text-indigo-600">Connect</span>
                    </span>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Create your account
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link
                        to={ROUTES.LOGIN}
                        className="font-semibold text-indigo-600 hover:text-indigo-500"
                    >
                        Sign in
                    </Link>
                </p>
            </div>

            <ErrorMessage message={errorMessage} className="mb-5" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3.5">
                    {avatarPreview ? (
                        <div className="relative shrink-0">
                            <img
                                src={avatarPreview}
                                alt="Avatar preview"
                                className="h-14 w-14 rounded-full object-cover border border-slate-200"
                            />
                            <button
                                type="button"
                                onClick={handleClearAvatar}
                                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-white hover:bg-red-600"
                                aria-label="Remove avatar"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                            <ImagePlus className="h-6 w-6" />
                        </div>
                    )}

                    <div className="flex-1 min-w-0">
                        <label
                            htmlFor="avatarImage"
                            className="block text-sm font-medium text-slate-700"
                        >
                            Profile Avatar{" "}
                            <span className="text-xs font-normal text-slate-400">
                                (optional)
                            </span>
                        </label>
                        <input
                            ref={fileInputRef}
                            id="avatarImage"
                            name="avatarImage"
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            className="mt-1 block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                        />
                        {fieldErrors.avatarImage && (
                            <p className="mt-1 text-xs text-red-600">
                                {fieldErrors.avatarImage}
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                        label="Full Name"
                        name="fullName"
                        placeholder="Rahul Sharma"
                        value={formValues.fullName}
                        onChange={handleChange}
                        error={fieldErrors.fullName}
                        required
                    />

                    <Input
                        label="Username"
                        name="username"
                        placeholder="rahul_cse"
                        autoComplete="username"
                        value={formValues.username}
                        onChange={handleChange}
                        error={fieldErrors.username}
                        required
                    />
                </div>

                <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="rahul@college.edu"
                    autoComplete="email"
                    value={formValues.email}
                    onChange={handleChange}
                    error={fieldErrors.email}
                    required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                        label="Password"
                        name="password"
                        type="password"
                        placeholder="Min. 6 characters"
                        autoComplete="new-password"
                        value={formValues.password}
                        onChange={handleChange}
                        error={fieldErrors.password}
                        required
                    />

                    <Select
                        label="Branch"
                        name="branch"
                        placeholder="Select your branch"
                        options={branchOptions}
                        value={formValues.branch}
                        onChange={handleChange}
                        error={fieldErrors.branch}
                        required
                    />
                </div>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Creating account...</span>
                        </>
                    ) : (
                        <>
                            <UserPlus className="h-4 w-4" />
                            <span>Create Account</span>
                        </>
                    )}
                </Button>
            </form>
        </div>
    );
}

export default RegisterForm;