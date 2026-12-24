import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { BRANCHES, BRANCH_LABELS } from "../../constants/branches";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import ErrorMessage from "../../components/common/ErrorMessage";

const branchOptions = BRANCHES.map((code) => ({
    value: code,
    label: `${code} — ${BRANCH_LABELS[code]}`,
}));

function QuestionForm({
    initialValues = null,
    onSubmit,
    onCancel,
    isSubmitting = false,
    apiError = "",
    submitLabel = "Post Question",
}) {
    const [formValues, setFormValues] = useState({
        title: initialValues?.title || "",
        description: initialValues?.description || "",
        branch: initialValues?.branch || "",
        topic: initialValues?.topic || "",
    });
    const [fieldErrors, setFieldErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const validate = () => {
        const nextErrors = {};
        if (!formValues.title.trim()) nextErrors.title = "Title is required.";
        if (!formValues.description.trim()) {
            nextErrors.description = "Description is required.";
        }
        if (!formValues.branch) nextErrors.branch = "Please select a branch.";
        if (!formValues.topic.trim()) nextErrors.topic = "Topic is required.";

        setFieldErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;

        onSubmit({
            title: formValues.title.trim(),
            description: formValues.description.trim(),
            branch: formValues.branch,
            topic: formValues.topic.trim(),
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <ErrorMessage message={apiError} />

            <Input
                label="Question Title"
                name="title"
                placeholder="e.g. How does JWT refresh token rotation work in Express?"
                value={formValues.title}
                onChange={handleChange}
                error={fieldErrors.title}
                required
            />

            <div className="grid grid-cols-2 gap-4">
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

                <Input
                    label="Topic"
                    name="topic"
                    placeholder="e.g. Backend, DSA, OS"
                    value={formValues.topic}
                    onChange={handleChange}
                    error={fieldErrors.topic}
                    required
                />
            </div>

            <div className="w-full">
                <label
                    htmlFor="question-description"
                    className="inline-block mb-1.5 pl-0.5 text-sm font-medium text-slate-700"
                >
                    Description
                </label>
                <textarea
                    id="question-description"
                    name="description"
                    rows={6}
                    placeholder="Explain what you tried, what went wrong, or what you want to understand..."
                    value={formValues.description}
                    onChange={handleChange}
                    className={`px-3.5 py-2.5 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 outline-none border transition-colors duration-200 w-full text-sm ${
                        fieldErrors.description
                            ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                            : "border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    }`}
                    required
                />
                {fieldErrors.description && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.description}</p>
                )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
                {onCancel && (
                    <Button
                        onClick={onCancel}
                        disabled={isSubmitting}
                        bgColor="bg-slate-100 hover:bg-slate-200"
                        textColor="text-slate-700"
                    >
                        Cancel
                    </Button>
                )}
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Saving...</span>
                        </>
                    ) : (
                        <>
                            <Send className="h-4 w-4" />
                            <span>{submitLabel}</span>
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}

export default QuestionForm;