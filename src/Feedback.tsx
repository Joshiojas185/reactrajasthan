import React, { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { getUser } from "./components/GoogleSigninButton";
import { codeupAlert } from "./components/Alert";

// Map meetup slugs ➜ backend submit URLs
const FEEDBACK_MAP: Record<string, string> = {
    meetup_1: "https://codeup.in/dev/submit/meetup1_feedback",
};

/**
 * Static form definition.
 * In the future this could come from an API so we only keep
 * very light business-logic here.
 */
const FORM_CONFIG = {
    title: "Meetup #1 - Feedback",
    questions: [
        { text: "Name", type: "string", required: true },
        { text: "Email", type: "string", required: true },
        {
            text: "How much are you satisfied with the event",
            type: "meter",
            required: true,
        },
        {
            text: "Would you promote this to your friends and colleagues",
            type: "meter",
            required: true,
        },
        {
            text: "Top liked Sessions of the Day",
            type: "multiple tick answer",
            options: ["Shubham Gupta", "Vansh Kapoor", "Manjeet Sharma", "Vaibhav Hapani", "Himanshu Pahwa", "Harshita Chugh", "Uma Shankar Arora", "Anil Pilania", "Panel Discussion"],
            required: true,
        },
        {
            text: "How often you want such sessions",
            type: "multiple choice question",
            options: ["Every Month", "Every Quarter", "Every Six Months"],
            required: true,
        },
        {
            text: "How did you liked the process of registrations and our platform",
            type: "meter",
            required: true,
        },
        {
            text: "Any feedback from your end",
            type: "long string",
            required: false,
        },
    ],
    postscript: "Thanks again for joining us at Meetup #1! We'd love to hear your thoughts on the event. Your feedback will help us improve for our next meetup.",
    description:
        "Thank you for attending React Rajasthan Meetup #1!\nWe're so glad you could join us, and we hope you had a great time. To make our future events even better, we'd love to hear your thoughts. Your feedback helps us create more engaging and relevant meetups for everyone.",
} as const;

type Question = (typeof FORM_CONFIG)["questions"][number];

/**
 * Helper that converts a question text ➜ key safe for object use.
 */
const keyOf = (qText: string) => qText.replaceAll(" ", "_");

const Feedback: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const submitUrl = FEEDBACK_MAP[id || ""];

    const [formData, setFormData] = useState<Record<string, any>>({});
    const [errors, setErrors] = useState<string[]>([]);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        // Pre-fill default range values to 5
        const defaultData: Record<string, any> = {};
        FORM_CONFIG.questions.forEach((q) => {
            if (q.type === "meter") {
                defaultData[keyOf(q.text)] = 5;
            }
        });
        setFormData(defaultData);
    }, []);

    // Early 404 if meetup id is unknown
    if (!submitUrl) return <div className="p-4 text-red-500 text-xl flex h-dvh justify-center">404 - Feedback form not found</div>;

    /********************
     * Handlers
     *******************/
    const handleChange = (q: Question, value: any) => {
        setFormData((prev) => ({ ...prev, [keyOf(q.text)]: value }));
    };

    const validateForm = () => {
        const validationErrors: string[] = [];

        FORM_CONFIG.questions.forEach((q) => {
            if (!q.required) return;
            const value = formData[keyOf(q.text)];

            switch (q.type) {
                case "string":
                    if (!value || (typeof value === "string" && value.trim() === "")) validationErrors.push(`${q.text} is required.`);
                    break;
                case "meter":
                    if (value === undefined || value === "") validationErrors.push(`${q.text} is required.`);
                    break;
                case "multiple tick answer":
                    if (!value || typeof value !== "string") validationErrors.push(`Please select one option for "${q.text}".`);
                    break;
                case "multiple choice question":
                    if (!value) validationErrors.push(`${q.text} is required.`);
                    break;
                default:
                    break;
            }
        });

        return validationErrors;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        const validationErrors = validateForm();
        if (validationErrors.length) {
            setErrors(validationErrors);
            return;
        }

        const finalData: Record<string, any> = {};
        for (const q of FORM_CONFIG.questions) {
            const key = keyOf(q.text);
            const value = formData[key];

            finalData[key] = value;
        }

        try {
            codeupAlert();
            await axios.post(submitUrl, finalData);
            codeupAlert("Feedback Submitted Successfully");
            setSubmitted(true);
        } catch (error) {
            setErrors(["Error submitting form. Please try again later."]);
            codeupAlert("There was an error");
        }
    };

    /********************
     * Render helpers
     *******************/
    const renderString = (q: Question) => (
        <input
            type={q.text === "Email" ? "email" : "text"}
            value={formData[keyOf(q.text)] || ""}
            required={q.required}
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
            onChange={(e) => handleChange(q, e.target.value)}
        />
    );

    const renderLongString = (q: Question) => (
        <textarea value={formData[keyOf(q.text)] || ""} required={q.required} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400" onChange={(e) => handleChange(q, e.target.value)} />
    );

    const renderMeter = (q: Question) => <input type="range" min="0" max="10" required={q.required} value={formData[keyOf(q.text)] ?? 5} className="w-full accent-pink-500 focus:outline-none" onChange={(e) => handleChange(q, Number(e.target.value))} />;

    const renderTickAnswer = (q: Question) => (
        <div className="flex flex-col gap-2" style={{ alignItems: "start" }}>
            {q.options?.map((opt) => {
                const selected = formData[keyOf(q.text)];
                return (
                    <label key={opt} className="flex items-flex-start gap-2">
                        <input
                            type="radio"
                            name={keyOf(q.text)} // ensure only one group
                            value={opt}
                            className="accent-pink-500 focus:ring-pink-400"
                            checked={selected === opt}
                            onChange={() => handleChange(q, opt)}
                        />
                        {opt}
                    </label>
                );
            })}
        </div>
    );

    const renderMultipleChoice = (q: Question) => (
        <select required={q.required} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400" onChange={(e) => handleChange(q, e.target.value)} defaultValue="">
            <option value="" disabled>
                Select an option
            </option>
            {q.options?.map((opt) => (
                <option key={opt} value={opt}>
                    {opt}
                </option>
            ))}
        </select>
    );

    useEffect(() => {
        const user = getUser()?.user;
        if (user) {
            setFormData((prev) => ({ ...prev, Name: user.name, Email: user.email }));
        }
    }, []);

    if (submitted) return <div className="p-6 text-green-600 text-xl flex h-dvh justify-center">Thank you for your feedback! 🎉</div>;

    return (
        <div className="max-w-2xl mx-auto p-6 mt-16 md:mt-24">
            <h1 className="text-2xl font-bold mb-4">{FORM_CONFIG.title}</h1>
            <p className="mb-4 text-gray-700 whitespace-pre-line">{FORM_CONFIG.description}</p>

            <form className="space-y-6" onSubmit={handleSubmit} noValidate>
                {FORM_CONFIG.questions.map((q) => (
                    <div key={q.text}>
                        <label className="block text-sm font-medium mb-1">
                            {q.text}
                            {q.required && <span className="text-red-600">*</span>}
                        </label>

                        {q.type === "string" && renderString(q)}
                        {q.type === "long string" && renderLongString(q)}
                        {q.type === "meter" && renderMeter(q)}
                        {q.type === "multiple tick answer" && renderTickAnswer(q)}
                        {q.type === "multiple choice question" && renderMultipleChoice(q)}
                    </div>
                ))}

                {errors.length > 0 && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        <ul className="list-disc pl-5 space-y-1">
                            {errors.map((err) => (
                                <li key={err}>{err}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <button type="submit" className="mt-6 bg-pink-400 text-white py-2 px-4 rounded hover:bg-pink-600 focus:ring-2 focus:ring-pink-400">
                    Submit Feedback
                </button>

                <p className="text-sm text-gray-500 mt-4">{FORM_CONFIG.postscript}</p>
            </form>
        </div>
    );
};

export default Feedback;
