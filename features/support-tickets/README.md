# Support Tickets Feature

Support ticket management system for users and admins to create, view, and manage support tickets.

## Structure

```
features/support-tickets/
├── types/
│   └── index.ts           # All types, enums, and helper functions
├── services/
│   └── ticket.service.ts  # API service functions
├── hooks/
│   ├── use-tickets.ts              # GET /Ticket (list with pagination)
│   ├── use-ticket.ts               # GET /Ticket/{id}
│   ├── use-create-ticket.ts        # POST /Ticket
│   ├── use-update-ticket.ts        # PUT /Ticket
│   ├── use-delete-ticket.ts        # DELETE /Ticket/{id}
│   └── use-update-ticket-status.ts # PATCH /Ticket/update-status
└── README.md
```

## API Endpoints

### GET `/Ticket`
List tickets with filtering and pagination.

**Query Parameters:**
- `UserId` (integer, optional)
- `Title` (string, optional)
- `Priority` (integer, optional) - TicketPriority enum
- `Status` (integer, optional) - TicketStatus enum
- `Category` (integer, optional) - TicketCategory enum
- `PageNumber` (integer, default: 1)
- `PageSize` (integer, default: 10)

**Response Header:**
```json
{
  "pagination": "{\"currentPage\":1,\"itemsPerPage\":10,\"totalItems\":0,\"totalPages\":0}"
}
```

**Response Body:**
```typescript
Ticket[]
```

### GET `/Ticket/{id}`
Get a single ticket by ID.

**Response:**
```typescript
Ticket
```

### POST `/Ticket`
Create a new support ticket.

**Request Body:**
```typescript
{
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
}
```

**Response:**
```typescript
Ticket
```

### PUT `/Ticket`
Update an existing ticket.

**Request Body:**
```typescript
{
  ticketId: number;
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
}
```

**Response:**
```typescript
Ticket
```

### DELETE `/Ticket/{id}`
Delete a ticket.

**Response:** `void` (204 No Content)

### PATCH `/Ticket/update-status`
Update ticket status.

**Request Body:**
```typescript
{
  ticketId: number;
  status: TicketStatus;
}
```

**Response:**
```typescript
Ticket
```

## Types & Enums

### TicketPriority
```typescript
enum TicketPriority {
  Low = 1,
  Medium = 2,
  High = 3,
}
```

### TicketStatus
```typescript
enum TicketStatus {
  Open = 1,
  InProgress = 2,
  Resolved = 3,
  Closed = 4,
  Reopened = 5,
}
```

### TicketCategory
```typescript
enum TicketCategory {
  Bug = 1,
  FeatureRequest = 2,
  ProjectProcessingIssue = 3,
  BillingIssue = 4,
  GeneralInquiry = 5,
}
```

### Ticket
```typescript
interface Ticket {
  ticketId: number;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  category: TicketCategory;
  userName: string;
  createdAt: string; // ISO 8601
}
```

## Usage Examples

### Fetching Tickets List

```tsx
import { useTickets } from "@/features/support-tickets/hooks/use-tickets";
import { TicketPriority, TicketStatus } from "@/features/support-tickets/types";

function TicketsList() {
  const { data, isLoading, isError } = useTickets({
    PageNumber: 1,
    PageSize: 10,
    Status: TicketStatus.Open,
    Priority: TicketPriority.High,
  });

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading tickets</div>;

  return (
    <div>
      <p>Total: {data?.pagination.totalItems}</p>
      {data?.data.map((ticket) => (
        <div key={ticket.ticketId}>
          <h3>{ticket.title}</h3>
          <p>Status: {ticket.status}</p>
        </div>
      ))}
    </div>
  );
}
```

### Creating a Ticket

```tsx
import { useCreateTicket } from "@/features/support-tickets/hooks/use-create-ticket";
import { TicketPriority, TicketCategory } from "@/features/support-tickets/types";

function CreateTicketForm() {
  const mutation = useCreateTicket();

  const handleSubmit = (formData: { title: string; description: string }) => {
    mutation.mutate({
      title: formData.title,
      description: formData.description,
      priority: TicketPriority.Medium,
      category: TicketCategory.Bug,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Creating..." : "Create Ticket"}
      </button>
    </form>
  );
}
```

### Updating Ticket Status

```tsx
import { useUpdateTicketStatus } from "@/features/support-tickets/hooks/use-update-ticket-status";
import { TicketStatus } from "@/features/support-tickets/types";

function TicketActions({ ticketId }: { ticketId: number }) {
  const mutation = useUpdateTicketStatus();

  const handleResolve = () => {
    mutation.mutate({
      ticketId,
      status: TicketStatus.Resolved,
    });
  };

  return (
    <button onClick={handleResolve} disabled={mutation.isPending}>
      Mark as Resolved
    </button>
  );
}
```

### Fetching Single Ticket

```tsx
import { useTicket } from "@/features/support-tickets/hooks/use-ticket";

function TicketDetail({ ticketId }: { ticketId: number }) {
  const { data: ticket, isLoading } = useTicket(ticketId);

  if (isLoading) return <div>Loading...</div>;
  if (!ticket) return <div>Ticket not found</div>;

  return (
    <div>
      <h1>{ticket.title}</h1>
      <p>{ticket.description}</p>
      <p>Created by: {ticket.userName}</p>
      <p>Date: {new Date(ticket.createdAt).toLocaleDateString()}</p>
    </div>
  );
}
```

## Helper Functions

The types file includes helper functions to get display labels for enums:

```typescript
import {
  getTicketPriorityLabel,
  getTicketStatusLabel,
  getTicketCategoryLabel,
  TicketPriority,
  TicketStatus,
  TicketCategory,
} from "@/features/support-tickets/types";

// Usage
getTicketPriorityLabel(TicketPriority.High); // "High"
getTicketStatusLabel(TicketStatus.InProgress); // "In Progress"
getTicketCategoryLabel(TicketCategory.Bug); // "Bug"
```

## React Query Cache Keys

- `["tickets", params]` - Tickets list (params included in key)
- `["ticket", ticketId]` - Single ticket by ID

Mutations automatically invalidate relevant queries on success.

## Notes

- All API calls use the centralized axios instance from `@/services/api`
- Authentication (JWT Bearer token) is handled automatically
- Pagination is parsed from response headers
- Enums start at 1 and increment sequentially to match backend
- Real-time messaging is documented in `REALTIME-MESSAGING-GUIDE.md`
