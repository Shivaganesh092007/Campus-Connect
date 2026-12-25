import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { ROUTES } from "../../constants/routes";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import ErrorMessage from "../../components/common/ErrorMessage";
import { useDeleteAccount } from "./useProfile";

function DeleteAccountModal({ isOpen, onClose }) {
    const navigate = useNavigate();
    const deleteMutation = useDeleteAccount();
    const [password, setPassword] = useState("");
    const [validationError, setValidationError] = useState("");

    const handleClose = () => {
        if (deleteMutation.isPending) return;
        setPassword("");
        setValidationError("");
        deleteMutation.reset();
        onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError("");

        if (!password) {
            setValidationError("Please enter your password to confirm deletion.");
            return;
        }

        try {
            await deleteMutation.mutateAsync(password);
            navigate(ROUTES.LOGIN, {
                replace: true,
                state: { message: "Your account has been permanently deleted." },
            });
        } catch {
            // Error handled via deleteMutation.error
        }
    };

    const errorMessage = validationError || deleteMutation.error?.message || "";

    return (
        <Modal isOpen={isOpen} title="Delete Account" onClose={handleClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <p>
                        This will permanently delete your account along with all your
                        questions, answers, uploaded documents, posts, and follows. This
                        action cannot be undone.
                    </p>
                </div>

                <ErrorMessage message={errorMessage} />

                <Input
                    label="Confirm your password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        if (validationError) setValidationError("");
                    }}
                    required
                />

                <div className="flex items-center justify-end gap-2.5 pt-2">
                    <Button
                        onClick={handleClose}
                        disabled={deleteMutation.isPending}
                        bgColor="bg-slate-100 hover:bg-slate-200"
                        textColor="text-slate-700"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={deleteMutation.isPending}
                        bgColor="bg-red-600 hover:bg-red-700"
                    >
                        {deleteMutation.isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Deleting...</span>
                            </>
                        ) : (
                            <>
                                <Trash2 className="h-4 w-4" />
                                <span>Delete Permanently</span>
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

export default DeleteAccountModal;
