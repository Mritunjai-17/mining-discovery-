import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "underline";
  inputSize?: "sm" | "md" | "lg";
  error?: string;
}

const variants = {
  default:
    "rounded-lg border border-gray-300 bg-white px-4 text-gray-700 placeholder:text-gray-600 focus:border-brand-gold focus:ring-2 focus:ring-brand-sand/50",
  underline:
    "border-b border-gray-300 pb-3 text-foreground placeholder:text-gray-600 focus:border-brand-gold",
};

const sizes = {
  sm: "h-10 text-sm",
  md: "h-12 text-base",
  lg: "h-14 text-lg",
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ variant = "default", inputSize = "md", error, className = "", ...props }, ref) => {
    const baseStyles =
      "w-full bg-transparent transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

    const errorStyles = error ? "border-red-500 focus:border-red-500 focus:ring-red-500/50" : "";

    return (
      <div className="flex flex-col gap-1">
        <input
          ref={ref}
          className={`${baseStyles} ${variants[variant]} ${sizes[inputSize]} ${errorStyles} ${className}`}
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

Input.displayName = "Input";

export default Input;
