import { DashboardHeader } from "@/components/layout/dashboard-header";
import { PostLoadForm } from "@/components/shipper/post-load-form";

export const metadata = { title: "Post a Load" };

export default function PostLoadPage() {
  return (
    <>
      <DashboardHeader title="Post a Load" />
      <main className="p-6 max-w-3xl mx-auto w-full">
        <PostLoadForm />
      </main>
    </>
  );
}
