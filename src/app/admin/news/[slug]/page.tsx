"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import ArticleEditor, { type ArticleFormData } from "../_ArticleEditor";

export default function EditArticlePage() {
  const params = useParams<{ slug: string }>();
  const [data, setData] = useState<Partial<ArticleFormData> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.slug) return;
    fetch(`/api/admin/news/${params.slug}`)
      .then(r => r.json())
      .then(d => {
        if (d.article) {
          setData({
            ...d.article,
            is_featured: d.article.is_featured === 1,
          });
        } else {
          setError("Article not found");
        }
        setLoading(false);
      })
      .catch(() => { setError("Failed to load article"); setLoading(false); });
  }, [params?.slug]);

  if (loading) return <div className="flex items-center justify-center min-h-[40vh]"><Loader2 size={28} className="animate-spin text-primary" /></div>;
  if (error || !data) return <div className="text-center text-red-400 py-20">{error || "Not found"}</div>;

  return <ArticleEditor mode="edit" initialData={data} />;
}
