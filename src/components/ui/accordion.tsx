"use client";

import { ChevronDown } from "lucide-react";
import { Accordion as Primitive } from "radix-ui";

/** The heading level must follow the heading above it. */
export function Accordion({ items, heading: Heading = "h3" }: { items: { id: string; title: string; text: string }[]; heading?: "h3" | "h4" }) {
  return (
    <Primitive.Root type="single" collapsible className="border-t border-line">
      {items.map((item) => (
        <Primitive.Item key={item.id} value={item.id} className="border-b border-line">
          <Primitive.Header asChild>
            <Heading>
              <Primitive.Trigger className="group flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left font-sans text-body font-medium hover:text-tulsi">
                {item.title}
                <ChevronDown aria-hidden className="size-5 shrink-0 text-tulsi transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </Primitive.Trigger>
            </Heading>
          </Primitive.Header>
          <Primitive.Content className="pb-5 text-muted"><p>{item.text}</p></Primitive.Content>
        </Primitive.Item>
      ))}
    </Primitive.Root>
  );
}
