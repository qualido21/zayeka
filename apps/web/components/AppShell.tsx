"use client";

import { WidgetProvider } from "@/components/reservation-widget/WidgetContext";
import { ReservationWidget } from "@/components/reservation-widget/ReservationWidget";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <WidgetProvider>
      {children}
      <ReservationWidget />
    </WidgetProvider>
  );
}
