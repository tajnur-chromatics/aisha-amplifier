import { CalendarDays, Clock, Edit, Globe, Mail, Phone, User } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UserProfile } from "@/features/profile/types";
import { parseBackendTimestamp } from "@/utils/date";

interface ProfileInfoCardProps {
  profile: UserProfile;
  onEditClick?: () => void;
}

export const ProfileInfoCard = ({ profile, onEditClick }: ProfileInfoCardProps) => {
  const formatDate = (dateString: string) => {
    return parseBackendTimestamp(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    return parseBackendTimestamp(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const infoItems = [
    {
      icon: Mail,
      label: "Email",
      value: profile.email,
    },
    {
      icon: Phone,
      label: "Phone",
      value: profile.phoneNumber || "N/A",
    },
    {
      icon: CalendarDays,
      label: "Date of Birth",
      value: formatDate(profile.dob),
    },
    {
      icon: User,
      label: "Gender",
      value: profile.gender,
    },
    {
      icon: Globe,
      label: "Country",
      value: profile.country,
    },
    {
      icon: Clock,
      label: "Last Active",
      value: formatDateTime(profile.lastActive),
    },
  ];

  return (
    <Card className="bg-card">
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            {profile.profilePictureUrl ? (
              <Image
                width={64}
                height={64}
                src={profile.profilePictureUrl}
                alt={profile.name}
                className="h-12 w-12 sm:h-16 sm:w-16 rounded-full object-cover border-2 border-gray-200 flex-shrink-0"
              />
            ) : (
              <div className="flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-primary/10 text-primary text-xl sm:text-2xl font-bold flex-shrink-0">
                {profile.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <CardTitle className="text-xl sm:text-2xl truncate">{profile.name}</CardTitle>
              <CardDescription className="text-sm sm:text-base truncate">{profile.email}</CardDescription>
            </div>
          </div>
          {onEditClick && (
            <Button
              onClick={onEditClick}
              variant="secondary"
              size="sm"
              className="gap-2 rounded-full w-full sm:w-auto flex-shrink-0"
            >
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {infoItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted flex-shrink-0">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-muted-foreground mb-1">{item.label}</p>
                  <p className="text-sm font-medium truncate">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
