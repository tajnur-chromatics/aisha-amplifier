"use client";

import AccountsManager from "@/features/social-connections/components/accounts-manager";

export default function SettingsPage() {
  return (
    <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6">
      <div className="mb-6 sm:mb-8">
        <div className="text-center px-4">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">Platform Settings</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage your connected accounts and platform integrations.
          </p>
        </div>
      </div>

      <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto">
        <AccountsManager />
      </div>
    </div>
  );
}
