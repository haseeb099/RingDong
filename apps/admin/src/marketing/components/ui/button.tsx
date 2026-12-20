import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/marketing/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex max-w-full items-center justify-center gap-1.5 rounded-full text-center font-medium tracking-[-0.01em] whitespace-normal transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-(--ease-out) outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 sm:shrink-0 sm:whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(15,23,42,0.08),0_8px_20px_-6px_rgba(79,70,229,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] hover:bg-[#4338CA] hover:shadow-[0_2px_4px_rgba(15,23,42,0.1),0_12px_24px_-6px_rgba(79,70,229,0.52),inset_0_1px_0_rgba(255,255,255,0.28)]",
        secondary:
          "border border-slate-900/10 bg-white/90 text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.95)] hover:border-slate-900/18 hover:bg-white",
        outline:
          "border border-border bg-white/80 text-foreground shadow-2xs hover:border-slate-900/16 hover:bg-white aria-expanded:bg-secondary",
        ghost:
          "text-foreground/85 hover:bg-secondary/80 hover:text-foreground aria-expanded:bg-secondary",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/30",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-10 px-4.5 py-2 text-[0.9375rem]",
        lg: "min-h-11 px-5.5 py-2.5 text-base",
        sm: "min-h-8.5 px-3.5 py-1.5 text-sm",
        xs: "min-h-6 gap-1 px-2.5 py-1 text-xs [&_svg:not([class*='size-'])]:size-3",
        icon: "size-10",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8.5",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
