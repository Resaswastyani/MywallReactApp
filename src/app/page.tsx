import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import LiveBadge from "@/components/LiveBadge";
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
          <aside className="flex gap-5 border-b border-gray-200 p-6 md:block md:w-80 md:shrink-0 md:border-b-0 md:border-r">
            <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100 md:h-80 md:w-64">
              <Image
                src={profile.photo}
                alt={`Profile photo of ${profile.name}`}
                fill
                priority
                sizes="(min-width: 768px) 256px, 112px"
                unoptimized={profile.photo.endsWith(".svg")}
                className="object-cover"
              />
            </div>

            <div className="min-w-0 md:mt-5">
              <h1 className="mb-1 text-2xl font-bold text-gray-900 md:mb-2">{profile.name}</h1>
              <p className="mb-4 text-lg text-gray-600 md:mb-6">wall</p>

              <div className="mb-4 inline-block rounded border-2 border-gray-200 bg-gray-100 px-3 py-2 md:p-3">
                <h2 className="text-sm font-medium text-gray-700">Information</h2>
              </div>
              <dl className="space-y-3 md:space-y-4">
                {profile.info.map((item) => (
                  <div key={item.label}>
                    <dt className="mb-0.5 text-sm font-medium text-gray-900">{item.label}</dt>
                    <dd className="text-sm text-gray-700">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          <main className="min-w-0 flex-1 p-6">
            <Suspense fallback={<WallSkeleton />}>
              <WallWithPosts />
            </Suspense>
          </main>
        </div>

        <footer className="px-6 pt-4 text-center text-xs text-gray-400">
          Built with Next.js and Supabase
        </footer>
      </div>
    </div>
  );
}
