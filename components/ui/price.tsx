import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';

const cardVariants = cva(
  'relative flex flex-col p-8 rounded-2xl border shadow-sm transition-all duration-300',
  {
    variants: {
      variant: {
        default: 'bg-white border-gray-100',
        popular:
          'bg-white border-brand-gold shadow-xl shadow-brand-gold/10 -translate-y-2 ring-1 ring-brand-gold',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface PricingCardProps extends VariantProps<typeof cardVariants> {
  className?: string;
  planName: string;
  description: string;
  price: string | number;
  billingCycle: string;
  features: string[];
  buttonText: string;
  isCurrentPlan?: boolean;
  icon?: React.ReactNode;
  onSelect?: () => void;
}

const PricingCard = React.forwardRef<HTMLDivElement, PricingCardProps>(
  (
    {
      className,
      variant,
      planName,
      description,
      price,
      billingCycle,
      features,
      buttonText,
      isCurrentPlan = false,
      icon,
      onSelect,
    },
    ref
  ) => {
    const [isExpanded, setIsExpanded] = React.useState(false);
    const shouldReduceMotion = useReducedMotion();
    const VISIBLE_FEATURES = 6;

    const handleClick = () => {
      onSelect?.();
    };

    return (
      <motion.div
        ref={ref}
        className={cn(
          cardVariants({ variant }),
          className,
          "hover:border-brand-gold",
          isExpanded && "border-brand-gold ring-1 ring-brand-gold"
        )}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.02, transition: { duration: 0.2 } }}
      >
        {variant === 'popular' && (
          <div className="absolute top-0 right-8 -translate-y-1/2 bg-brand-gold text-brand-navy text-xs font-black tracking-widest px-4 py-1.5 rounded-full uppercase">
            Popular
          </div>
        )}

        {/* Header */}
        <div className="flex items-center gap-4 mb-4">
          {icon && (
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-brand-gold/10 text-brand-gold">
              {icon}
            </div>
          )}
          <div>
            <h3 className="text-xl font-black tracking-tighter text-navy uppercase">{planName}</h3>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
        </div>

        {/* Price */}
        <div className="my-6">
          <span className="text-5xl font-black tracking-tighter text-navy">${price}</span>
          <span className="text-gray-500 text-sm ml-1">{billingCycle}</span>
        </div>

        {/* Button */}
        <Button
          className={cn(
            "w-full rounded-xl py-6 text-micro font-black tracking-widest uppercase shadow-lg transition-transform active:scale-95",
            // Filled buttons get a transparent border so they match the outlined ones' height.
            (isCurrentPlan || variant === "popular") && "border-2 border-transparent",
            variant === "popular" &&
              !isCurrentPlan &&
              "bg-brand-gold text-brand-navy hover:bg-brand-sand hover:text-brand-navy"
          )}
          variant={isCurrentPlan ? 'secondary' : variant === 'popular' ? 'primary' : 'outline'}
          disabled={isCurrentPlan}
          onClick={handleClick}
        >
          {isCurrentPlan ? 'Current plan' : buttonText}
        </Button>

        {/* Features */}
        <ul className="mt-8 space-y-4 text-sm text-gray-500 flex-1">
          {features.slice(0, isExpanded ? features.length : VISIBLE_FEATURES).map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="border-brand-gold/20 text-brand-gold mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors">
                <Check size={10} strokeWidth={4} />
              </div>
              <span className="leading-tight font-bold text-gray-600">{feature}</span>
            </li>
          ))}
        </ul>

        {features.length > VISIBLE_FEATURES && (
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-brand-bronze hover:text-brand-bronze/80 transition-colors w-full"
          >
            {isExpanded ? (
              <>
                Show Less <ChevronUp size={16} />
              </>
            ) : (
              <>
                Read More <ChevronDown size={16} />
              </>
            )}
          </button>
        )}
      </motion.div>
    );
  }
);

PricingCard.displayName = 'PricingCard';

export { PricingCard };
