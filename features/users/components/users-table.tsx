import { formatDistanceToNow, isFuture } from "date-fns";
import { Check, CreditCard, ListChecks, Lock, Logs, MoreVertical, Unlock, UserRound, X } from "lucide-react";
import Link from "next/link";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { UserListItem } from "@/features/users/types";
import { parseBackendTimestamp } from "@/utils/date";

interface UsersTableProps {
  users: UserListItem[];
  onUnlockUser?: (userId: number, userName: string) => void;
  onSetOnboardingStep?: (userId: number, userName: string, currentStep: number | null) => void;
}

const getTimeAgo = (dateString: string) => {
  const date = parseBackendTimestamp(dateString);
  return formatDistanceToNow(date, { addSuffix: true });
};

const thClass = "font-bold text-neutral-900 dark:text-neutral-100 h-12";

const UsersTable = ({ users, onUnlockUser, onSetOnboardingStep }: UsersTableProps) => {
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
            {users?.map((user) => (
              <TableRow key={user.userId} className="hover:bg-card border-b border-neutral-300 dark:border-neutral-700">
                <TableCell className="font-medium h-16 whitespace-nowrap">
                  <Link href={`/admin/users/${user.userId}`} className="hover:underline hover:text-primary">
                    {user.name}
                  </Link>
                </TableCell>
                <TableCell className="h-16 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                  {user.email}
                </TableCell>
                <TableCell className="h-16">{user.country}</TableCell>
                <TableCell className="h-16">
                  <div className="flex flex-col text-xs">
                    <span>{user.generatedContentCount} generated</span>
                    <span className="text-gray-500">{user.publishedContentCount} published</span>
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <div className="flex items-center gap-1.5">
                    {user.facebookConnected && (
                      <Tooltip>
                        <TooltipTrigger>
                          <FacebookLogo className="w-4 h-4" />
                        </TooltipTrigger>
                        <TooltipContent>Facebook Connected</TooltipContent>
                      </Tooltip>
                    )}
                    {user.instagramConnected && (
                      <Tooltip>
                        <TooltipTrigger>
                          <InstagramLogo className="w-4 h-4" />
                        </TooltipTrigger>
                        <TooltipContent>Instagram Connected</TooltipContent>
                      </Tooltip>
                    )}
                    {user.tikTokConnected && (
                      <Tooltip>
                        <TooltipTrigger>
                          <TikTokColorfulLogo className="w-5 h-5" />
                        </TooltipTrigger>
                        <TooltipContent>TikTok Connected</TooltipContent>
                      </Tooltip>
                    )}
                    {!user.facebookConnected && !user.instagramConnected && !user.tikTokConnected && (
                      <span className="text-xs text-gray-400">None</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <div className="flex flex-col gap-1">
                    {user.accountApproved ? (
                      <Badge variant="outline" className="gap-1 rounded-full text-emerald-500 whitespace-nowrap w-fit">
                        <Check className="text-emerald-500" size={16} aria-hidden="true" />
                        Approved
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="gap-1 rounded-full text-amber-500 whitespace-nowrap w-fit">
                        <X className="text-amber-500" size={16} aria-hidden="true" />
                        Pending
                      </Badge>
                    )}
                    {user.lockoutEnd && isFuture(parseBackendTimestamp(user.lockoutEnd)) && (
                      <Badge variant="outline" className="gap-1 rounded-full text-red-500 whitespace-nowrap w-fit">
                        <Lock className="text-red-500" size={14} aria-hidden="true" />
                        Locked Out
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="h-16 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                  {getTimeAgo(user.lastActive)}
                </TableCell>
                <TableCell className="text-right h-16">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-auto"
                        aria-label="User actions"
                        data-testid="user-actions-menu"
                      >
                        <MoreVertical size={18} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/users/${user.userId}`}>
                          <UserRound size={16} className="mr-2" />
                          View Profile
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          href={`/admin/users/${user.userId}/data-collection-logs?name=${encodeURIComponent(user.name)}`}
                        >
                          <Logs size={16} className="mr-2" />
                          View Logs
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/users/${user.userId}/billing`}>
                          <CreditCard size={16} className="mr-2" />
                          View Billing
                        </Link>
                      </DropdownMenuItem>
                      {user.lockoutEnd && isFuture(parseBackendTimestamp(user.lockoutEnd)) && onUnlockUser && (
                        <DropdownMenuItem onClick={() => onUnlockUser(user.userId, user.name)}>
                          <Unlock size={16} className="mr-2" />
                          Unlock User
                        </DropdownMenuItem>
                      )}
                      {onSetOnboardingStep && (
                        <DropdownMenuItem
                          onClick={() => onSetOnboardingStep(user.userId, user.name, user.onboardingStep ?? null)}
                          data-testid="set-onboarding-step-menu-item"
                        >
                          <ListChecks size={16} className="mr-2" />
                          Set Onboarding Step
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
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

export default UsersTable;
