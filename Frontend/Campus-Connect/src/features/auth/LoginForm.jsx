import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GraduationCap, Loader2, Lock, User } from "lucide-react";
import { ROUTES } from "../../constants/routes";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import ErrorMessage from "../../components/common/ErrorMessage";
import { useLoginMutation } from "./useAuthMutations";

function LoginForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const loginMutation = useLoginMutation();

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [validationError, setValidationError] = useState("");

    const statusMessage = location.state?.message || "";
    const redirectTo = location.state?.from?.pathname || ROUTES.HOME;
    const errorMessage =
        validationError || loginMutation.error?.message || "";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError("");

        if (!identifier.trim() || !password) {
            setValidationError("Please enter your username or email, and password.");
            return;
        }

        try {
            await loginMutation.mutateAsync({ identifier, password });
            navigate(redirectTo, { replace: true });
        } catch {
            // Error state is handled via loginMutation.error
        }
    };

    return (
        <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 shadow-sm">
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
                    Sign in to your account
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                    Don&apos;t have an account?{" "}
                    <Link
                        to={ROUTES.REGISTER}
                        className="font-semibold text-indigo-600 hover:text-indigo-500"
                    >
                        Create one
                    </Link>
                </p>
            </div>

            {statusMessage && (
                <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
                    {statusMessage}
                </div>
            )}

            <ErrorMessage message={errorMessage} className="mb-5" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Username or Email"
                    type="text"
                    placeholder="e.g. rahul_cse or rahul@college.edu"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                />

                <Input
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <Button
                    type="submit"
                    disabled={loginMutation.isPending}
                    className="w-full mt-2"
                >
                    {loginMutation.isPending ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Signing in...</span>
                        </>
                    ) : (
                        <>
                            <Lock className="h-4 w-4" />
                            <span>Sign In</span>
                        </>
                    )}
                </Button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <User className="h-3.5 w-3.5" />
                <span>Use your registered campus username or email</span>
            </div>
        </div>
    );
}

export default LoginForm;