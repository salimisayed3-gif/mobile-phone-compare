"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import UpcomingEditor, { type UpcomingFormData } from "../_UpcomingEditor";

export default function EditUpcomingPage() {
  const params = useParams<{ slug: string }>();
  const [data, setData] = useState<Partial<UpcomingFormData> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.slug) return;
    fetch(`/api/admin/upcoming/${params.slug}`)
      .then(r => r.json())
      .then(d => {
        if (d.phone) setData(d.phone);
        else setError("Not found");
        setLoading(false);
      })
      .catch(() => { setError("Failed to load"); setLoading(false); });
  }, [params?.slug]);

  if (loading) return <div className="flex items-center justify-center min-h-[40vh]"><Loader2 size={28} className="animate-spin text-primary" /></div>;
  if (error || !data) return <div className="text-center text-red-400 py-20">{error || "Not found"}</div>;

  return <UpcomingEditor mode="edit" initialData={data} />;
}
