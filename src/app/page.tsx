import { Suspense } from "react";
import { connection } from "next/server";
import LiveBadge from "@/components/LiveBadge";
import ProfileSidebar from "@/components/ProfileSidebar";
import Wall from "@/components/Wall";
import WallSkeleton from "@/components/WallSkeleton";
import { fetchPosts } from "@/lib/posts";
import { profile } from "@/lib/profile";

/** Reads the latest posts at request time, so a refresh always shows the newest wall. */
async function WallWithPosts() {
  await connection();
  const { posts, error } = await fetchPosts();
  return <Wall ownerName={profile.name} initialPosts={posts} initialError={error} />;
}

export default function Home() {
  return (
    <div className="min-h-screen pb-10">
      <div className="mx-auto max-w-5xl sm:px-4 sm:pt-4">
        <header className="flex items-center justify-between bg-blue-500 px-6 py-3 sm:rounded-t-lg">
          <span className="text-xl font-semibold text-white">wall</span>
          <LiveBadge />
        </header>

        <div className="flex flex-col border-gray-200 bg-white shadow-sm sm:rounded-b-lg sm:border sm:border-t-0 md:flex-row">
          <ProfileSidebar />
          <main className="min-w-0 flex-1 p-6">
            <Suspense fallback={<WallSkeleton />}>
              <WallWithPosts />
            </Suspense>
          </main>
        </div>

        <footer className="px-6 pt-4 text-center text-xs text-gray-400">Built with Next.js and Supabase</footer>
      </div>
    </div>
  );
}
