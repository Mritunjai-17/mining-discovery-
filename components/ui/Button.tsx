import { type ButtonHTMLAttributes, forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive" | "navy";
  size?: "sm" | "md" | "lg";
  rounded?: "default" | "full";
  asChild?: boolean;
}

const variants = {
  primary: "bg-brand-gold text-brand-navy hover:bg-brand-sand",
  secondary: "bg-brand-bronze text-white hover:bg-navy",
  outline:
    "border-2 border-brand-sand text-brand-ink hover:border-brand-gold hover:bg-brand-gold hover:text-brand-navy",
  ghost: "text-brand-ink hover:text-brand-bronze",
  destructive: "bg-red-600 text-white hover:bg-red-700",
  navy: "bg-brand-navy text-white hover:bg-brand-navy/90",
};

const sizes = {
  sm: "h-11 px-4 text-sm",
  md: "h-12 px-6 text-sm",
  lg: "h-14 px-8 text-base",
};

const roundedStyles = {
  default: "rounded-lg",
  full: "rounded-full",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      rounded = "default",
      asChild = false,
      className = "",
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    const baseStyles =
      "inline-flex items-center justify-center font-bold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60";

    return (
      <Comp
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          roundedStyles[rounded],
          className
        )}
        {...props}
      >
        {children}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export default Button;
