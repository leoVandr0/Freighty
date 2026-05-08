import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Star } from "lucide-react";

export const metadata = { title: "Reviews" };

export default async function ShipperReviewsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: reviews } = await supabase
    .from("reviews")
    .select(`id, rating, comment, created_at,
      reviewee:profiles!reviews_reviewee_id_fkey(full_name)`)
    .eq("reviewer_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <DashboardHeader title="My Reviews" />
      <main className="p-6 space-y-3">
        {(reviews ?? []).length === 0 && (
          <div className="text-center py-16 text-muted-foreground">No reviews yet.</div>
        )}
        {(reviews ?? []).map((r) => (
          <div key={r.id} className="bg-white border rounded-xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold text-sm">
                  {(r.reviewee as unknown as { full_name: string | null } | null)?.full_name ?? "Driver"}
                </div>
                {r.comment && <p className="text-sm text-muted-foreground mt-1">{r.comment}</p>}
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </main>
    </>
  );
}
