import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserProfile } from "@/features/profile/types";

interface ProfileHeaderProps {
  profile: UserProfile;
}

export const ProfileHeader = ({ profile }: ProfileHeaderProps) => {
  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-8 border-b">
      <Avatar className="h-24 w-24">
        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${profile.name}`} alt={profile.name} />
        <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
      </Avatar>
      <div className="text-center sm:text-left space-y-1">
        <h1 className="text-3xl font-bold">{profile.name}</h1>
        <p className="text-lg text-muted-foreground">{profile.email}</p>
        <span className="inline-flex items-center rounded-md bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary capitalize">
          {profile.role}
        </span>
      </div>
    </div>
  );
};