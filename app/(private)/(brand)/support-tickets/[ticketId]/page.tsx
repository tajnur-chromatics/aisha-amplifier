"use client";

import { useParams } from "next/navigation";
import TicketDetailContainer from "@/features/support-tickets/components/ticket-detail/ticket-detail-container";

export default function TicketDetailPage() {
  const params = useParams();
  const ticketId = Number(params.ticketId);

  if (!ticketId || isNaN(ticketId)) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium">Invalid ticket ID</p>
        </div>
      </div>
    );
  }

  return <TicketDetailContainer ticketId={ticketId} />;
}
