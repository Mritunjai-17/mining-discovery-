import { type TextareaHTMLAttributes, forwardRef } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: "default" | "underline";
  error?: string;
}

const variants = {
  default:
    "rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-700 placeholder:text-gray-600 focus:border-brand-gold focus:ring-2 focus:ring-brand-sand/50",
  underline:
    "border-b border-gray-300 pb-3 text-foreground placeholder:text-gray-600 focus:border-brand-gold",
};

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ variant = "default", error, className = "", ...props }, ref) => {
    const baseStyles =
      "w-full bg-transparent transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 resize-none";

    const errorStyles = error ? "border-red-500 focus:border-red-500 focus:ring-red-500/50" : "";

    return (
      <div className="flex flex-col gap-1">
        <textarea
          ref={ref}
          className={`${baseStyles} ${variants[variant]} ${errorStyles} ${className}`}
          aria-invalid={error ? "true" : undefined}
          {...props}
        />
        {error && (
          <span className="text-sm text-red-500" role="alert">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export default Textarea;
