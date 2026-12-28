"use client";

import { ChevronDown } from "lucide-react";
import { Accordion as Primitive } from "radix-ui";

export function Accordion({ items }: { items: { id: string; title: string; text: string }[] }) {
  return (
    <Primitive.Root type="single" collapsible className="border-t border-line">
      {items.map((item) => (
        <Primitive.Item key={item.id} value={item.id} className="border-b border-line">
          <Primitive.Header asChild>
            <h4>
              <Primitive.Trigger className="group flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left font-medium hover:text-tulsi">
                {item.title}
                <ChevronDown aria-hidden className="size-5 shrink-0 text-tulsi transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </Primitive.Trigger>
            </h4>
          </Primitive.Header>
          <Primitive.Content className="pb-5 text-muted"><p>{item.text}</p></Primitive.Content>
        </Primitive.Item>
      ))}
    </Primitive.Root>
  );
}
