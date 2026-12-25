import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import ErrorMessage from "../../components/common/ErrorMessage";
import { useChangePassword } from "./useProfile";

function ChangePasswordForm() {
    const changePasswordMutation = useChangePassword();

    const [formValues, setFormValues] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [validationError, setValidationError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
        if (validationError) setValidationError("");
        if (successMessage) setSuccessMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError("");
        setSuccessMessage("");

        if (!formValues.oldPassword || !formValues.newPassword) {
            setValidationError("Please fill in both password fields.");
            return;
        }
        if (formValues.newPassword.length < 6) {
            setValidationError("New password must be at least 6 characters.");
            return;
        }
        if (formValues.oldPassword === formValues.newPassword) {
            setValidationError(
                "New password must be different from your current password."
            );
            return;
        }
        if (formValues.newPassword !== formValues.confirmPassword) {
            setValidationError("New passwords do not match.");
            return;
        }

        try {
            await changePasswordMutation.mutateAsync({
                oldPassword: formValues.oldPassword,
                newPassword: formValues.newPassword,
            });
            setFormValues({
                oldPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
            setSuccessMessage("Password changed successfully.");
        } catch {
            // Error handled via changePasswordMutation.error
        }
    };

    const errorMessage =
        validationError || changePasswordMutation.error?.message || "";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {successMessage && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
                    {successMessage}
                </div>
            )}
            <ErrorMessage message={errorMessage} />

            <Input
                label="Current Password"
                type="password"
                name="oldPassword"
                autoComplete="current-password"
                value={formValues.oldPassword}
                onChange={handleChange}
                placeholder="Enter your current password"
                required
            />

            <div className="grid grid-cols-2 gap-4">
                <Input
                    label="New Password"
                    type="password"
                    name="newPassword"
                    autoComplete="new-password"
                    value={formValues.newPassword}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    required
                />

                <Input
                    label="Confirm New Password"
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    value={formValues.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter new password"
                    required
                />
            </div>

            <div className="flex justify-end pt-1">
                <Button type="submit" disabled={changePasswordMutation.isPending}>
                    {changePasswordMutation.isPending ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Updating...</span>
                        </>
                    ) : (
                        <>
                            <KeyRound className="h-4 w-4" />
                            <span>Update Password</span>
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}

export default ChangePasswordForm;
