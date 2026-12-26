import { CheckCircle2 } from "lucide-react";
import RegisterForm from "../features/auth/RegisterForm";

const perks = [
    "Filter Q&A discussions and resources by your engineering branch",
    "Upload course notes and question papers up to 10 MB",
    "Build your student profile and follow peers across campus",
    "Share quick updates on the live Campus Buzz feed",
];

function RegisterPage() {
    return (
        <div className="mx-auto w-full max-w-6xl px-6 lg:px-8 py-10">
            <div className="grid grid-cols-12 gap-10 items-center">
                <div className="col-span-5 space-y-6">
                    <div className="space-y-3">
                        <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                            Join your peers
                        </span>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
                            Create your Campus Connect profile.
                        </h1>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Pick your branch, add an optional avatar, and start exploring
                            notes, answers, and campus updates right away.
                        </p>
                    </div>

                    <ul className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                        {perks.map((perk) => (
                            <li
                                key={perk}
                                className="flex items-start gap-2.5 text-sm text-slate-700"
                            >
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{perk}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="col-span-7">
                    <RegisterForm />
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;
