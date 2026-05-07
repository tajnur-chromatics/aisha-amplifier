import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const thClass = "font-bold text-neutral-900 dark:text-neutral-100 h-12";

export default function TicketsTableSkeleton() {
  return (
    <div className="w-full overflow-x-auto rounded-xl border bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-card border-b-2 border-neutral-400 dark:border-neutral-600">
            <TableHead className={thClass}>Ticket ID</TableHead>
            <TableHead className={thClass}>Title</TableHead>
            <TableHead className={thClass}>Category</TableHead>
            <TableHead className={thClass}>Priority</TableHead>
            <TableHead className={thClass}>Status</TableHead>
            <TableHead className={thClass}>Created</TableHead>
            <TableHead className={`${thClass} text-right`}>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="h-2">
            <TableCell colSpan={7} className="p-0" />
          </TableRow>
          {[...Array(5)].map((_, index) => (
            <TableRow key={index} className="hover:bg-card border-b border-neutral-300 dark:border-neutral-700">
              <TableCell className="h-16">
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell className="h-16">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-64" />
                </div>
              </TableCell>
              <TableCell className="h-16">
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell className="h-16">
                <Skeleton className="h-5 w-16 rounded-md" />
              </TableCell>
              <TableCell className="h-16">
                <Skeleton className="h-5 w-20 rounded-md" />
              </TableCell>
              <TableCell className="h-16">
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell className="h-16 text-right">
                <div className="flex items-center justify-end gap-2">
                  <Skeleton className="h-8 w-8 rounded" />
                  <Skeleton className="h-8 w-8 rounded" />
                  <Skeleton className="h-8 w-8 rounded" />
                </div>
              </TableCell>
            </TableRow>
          ))}
          <TableRow className="h-2">
            <TableCell colSpan={7} className="p-0" />
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
