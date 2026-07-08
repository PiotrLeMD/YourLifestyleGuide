"use client";

import { OrganizationForm } from "@/components/admin/OrganizationForm";
import { OrganizationTable } from "@/components/admin/OrganizationTable";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationsWithStats } from "@/services/organizationService";
import type { OrganizationWithStats } from "@/types/organization";
import { Building2, LogOut, RefreshCw } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type AdminDashboardProps = {
  userEmail: string;
};

export function AdminDashboard({ userEmail }: AdminDashboardProps) {
  const router = useRouter();
  const [organizations, setOrganizations] = useState<OrganizationWithStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadOrganizations = useCallback(async () => {
    const data = await fetchOrganizationsWithStats();
    setOrganizations(data);
    setIsLoading(false);
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    void loadOrganizations();
  }, [loadOrganizations]);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  function handleRefresh() {
    setIsRefreshing(true);
    void loadOrganizations();
  }

  return (
    <div className="min-h-screen bg-ll-gray">
      <header className="border-b border-ll-gray-light bg-ll-white shadow-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Image
              src="/longlife-logo.svg"
              alt="LongLife"
              width={120}
              height={32}
              className="h-8 w-auto"
            />
            <div className="hidden h-8 w-px bg-ll-gray-light sm:block" />
            <div className="hidden sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-ll-blue">
                Metabolic AI
              </p>
              <h1 className="text-base font-semibold text-ll-navy">Panel Administratora</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ll-muted sm:inline">{userEmail}</span>
            <Button type="button" variant="outline" onClick={() => void handleSignOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              Wyloguj
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <OrganizationForm onCreated={() => void loadOrganizations()} />

        <section>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-ll-blue" />
              <h2 className="text-lg font-semibold text-ll-navy">Organizacje</h2>
              <span className="rounded-full bg-ll-soft-blue px-2 py-0.5 text-xs font-medium text-ll-blue">
                {organizations.length}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-9"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Odśwież
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center rounded-xl border border-ll-gray-light bg-ll-white py-16">
              <RefreshCw className="h-6 w-6 animate-spin text-ll-blue" />
            </div>
          ) : (
            <OrganizationTable
              organizations={organizations}
              onRefresh={() => void loadOrganizations()}
            />
          )}
        </section>
      </main>
    </div>
  );
}
