import React from "react";

export const metadata = {
  title: "Scraper Dashboard | Admin Panel",
};

export default function ScraperPage() {
  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] w-full rounded-2xl overflow-hidden border border-white/10 bg-background/50 backdrop-blur-sm">
      <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Mobile Insights Hub - Scraper</h1>
          <p className="text-sm text-muted-foreground">Manage and run phone data extractions directly from the admin panel.</p>
        </div>
        <a 
          href="http://localhost:5005" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-xs px-3 py-1.5 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors font-medium"
        >
          Open in New Tab ↗
        </a>
      </div>
      <iframe 
        src="http://localhost:5005" 
        className="w-full flex-1 border-none bg-white"
        title="Scraper Dashboard"
        allow="fullscreen"
      />
    </div>
  );
}
