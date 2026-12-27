"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@clerk/nextjs";

const ProfileHeader = () => {
  const { isLoaded, isSignedIn, user } = useUser();

  if (!isLoaded)
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="w-10 h-10 rounded-full" />
        <Skeleton className="w-full h-4 rounded-full" />
      </div>
    );

  if (!isSignedIn) return;

  return (
    <section className="flex items-center gap-2">
      <Avatar>
        <AvatarImage src={user.imageUrl} />
        <AvatarFallback>{user.username.slice(0, 2)}</AvatarFallback>
      </Avatar>

      <div className="grow">
        <h1 className="grow text-center">{user.username}</h1>
      </div>
    </section>
  );
};

export default ProfileHeader;
