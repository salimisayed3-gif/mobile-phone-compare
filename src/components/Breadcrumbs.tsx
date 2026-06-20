"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";

export interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  // Generate the BreadcrumbList JSON-LD Schema
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.label,
      "item": `https://mobilephonecompare.com${item.href}`
    }))
  };

  return (
    <>
      {/* Inject Structured Data into the Head */}
      <JsonLd data={schema} />

      {/* Render the Visual Breadcrumbs UI */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          
          return (
            <React.Fragment key={item.href}>
              {isLast ? (
                <span className="text-foreground font-medium truncate max-w-[200px] md:max-w-none" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <>
                  <Link href={item.href} className="hover:text-primary transition-colors truncate max-w-[150px] md:max-w-none">
                    {item.label}
                  </Link>
                  <ChevronRight size={12} className="shrink-0" />
                </>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </>
  );
}
