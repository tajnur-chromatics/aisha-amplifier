import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

const UsersTableSkeleton = () => {
  const thClass = "font-bold text-neutral-900 dark:text-neutral-100 h-12";

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[900px]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-card border-b-2 border-neutral-400 dark:border-neutral-600">
              <TableHead className={thClass}>Name</TableHead>
              <TableHead className={thClass}>Email</TableHead>
              <TableHead className={thClass}>Country</TableHead>
              <TableHead className={thClass}>Content</TableHead>
              <TableHead className={thClass}>Platforms</TableHead>
              <TableHead className={thClass}>Status</TableHead>
              <TableHead className={thClass}>Last Active</TableHead>
              <TableHead className={`${thClass} text-right`}>Action</TableHead>
            </TableRow>
          </TableHeader>
          <tbody aria-hidden="true" className="table-row h-2"></tbody>
          <TableBody>
            {[...Array(5)].map((_, index) => (
              <TableRow
                key={index}
                className="hover:bg-card border-b border-neutral-300 dark:border-neutral-700"
              >
                <TableCell className="font-medium h-16">
                  <Skeleton className="h-4 w-32" />
                </TableCell>
                <TableCell className="h-16">
                  <Skeleton className="h-4 w-40" />
                </TableCell>
                <TableCell className="h-16">
                  <Skeleton className="h-4 w-12" />
                </TableCell>
                <TableCell className="h-16">
                  <div className="flex flex-col gap-1">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <div className="flex items-center gap-1.5">
                    <Skeleton className="h-4 w-4 rounded" />
                    <Skeleton className="h-4 w-4 rounded" />
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <Skeleton className="h-6 w-24 rounded-full" />
                </TableCell>
                <TableCell className="h-16">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="text-right h-16">
                  <div className="flex items-center justify-end gap-2 sm:gap-3">
                    <Skeleton className="h-5 w-5 rounded" />
                    <Skeleton className="h-5 w-5 rounded" />
                    <Skeleton className="h-5 w-5 rounded" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <tbody aria-hidden="true" className="table-row h-2"></tbody>
        </Table>
      </div>
    </div>
  );
};

export default UsersTableSkeleton;
