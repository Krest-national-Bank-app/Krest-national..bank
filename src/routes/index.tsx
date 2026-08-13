import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { AuthScreen } from "@/components/knb/AuthScreen";
import { Dashboard } from "@/components/knb/Dashboard";
import { SupportWidget } from "@/components/knb/SupportWidget";
import { loadState, useCurrentUser } from "@/lib/knb-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Krest National Bank — Personal Digital Banking Dashboard" },
      {
        name: "description",
        content:
          "Krest National Bank (KNB): manage checking, high-yield savings, CDs, goal buckets and security from one clean personal banking dashboard.",
      },
      { property: "og:title", content: "Krest National Bank — Elevating Your Financial Future" },
      {
        property: "og:description",
        content: "Personal Digital Banking Dashboard with savings, CDs, goal buckets and 2FA security.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [hydrated, setHydrated] = useState(false);
  const user = useCurrentUser();

  useEffect(() => {
    loadState();
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return <div className="min-h-screen brand-gradient" />;
  }

  return (
    <>
      {user ? <Dashboard user={user} /> : <AuthScreen />}
      <SupportWidget user={user} />
      <Toaster position="top-center" />
    </>
  );
}
