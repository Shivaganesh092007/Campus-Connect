import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "../constants/routes";
import Button from "../components/ui/Button";

function NotFoundPage() {
    return (
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
            <div className="mx-auto max-w-md text-center space-y-4">
                <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                    404 Error
                </p>
                <h1 className="text-3xl font-bold text-slate-900">
                    Page not found
                </h1>
                <p className="text-sm text-slate-500">
                    The page you&apos;re looking for doesn&apos;t exist or has been moved.
                </p>
                <div className="pt-2">
                    <Link to={ROUTES.HOME}>
                        <Button>
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to Home</span>
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default NotFoundPage;
