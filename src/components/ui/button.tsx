import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-control px-6 py-2 text-center font-medium leading-snug [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-tulsi text-white hover:bg-tulsi-dark active:bg-tulsi-dark",
        outline: "border border-tulsi bg-transparent text-tulsi-dark hover:bg-sage active:bg-sage",
        light: "bg-rice text-neem hover:bg-sage active:bg-sage",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export function Button({
  className, variant, asChild = false, ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}
