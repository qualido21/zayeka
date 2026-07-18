"use client";

import { ReservationFab } from "./ReservationFab";
import { ReservationPanel } from "./ReservationPanel";
import { useWidget } from "./WidgetContext";
import { WidgetStateSwitcher } from "./WidgetStateSwitcher";

export function ReservationWidget() {
  const { isOpen, uiState, openWidget, closeWidget } = useWidget();

  return (
    <>
      {!isOpen && <ReservationFab onClick={openWidget} />}

      {isOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[999] bg-espresso/30 md:bg-transparent md:pointer-events-none"
            aria-label="Close reservation panel"
            onClick={closeWidget}
          />

          <div className="fixed inset-x-0 bottom-0 z-[1000] flex max-h-[92vh] flex-col md:inset-auto md:bottom-6 md:right-6 md:h-[560px] md:w-[400px] md:max-h-[560px]">
            <div
              className="mx-auto mb-2 h-1 w-9 shrink-0 rounded-pill bg-sand-line md:hidden"
              aria-hidden
            />
            <ReservationPanel
              uiState={uiState}
              onClose={closeWidget}
              onMinimize={closeWidget}
            />
          </div>
        </>
      )}

      <WidgetStateSwitcher />
    </>
  );
}
