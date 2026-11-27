import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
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
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-fb-blue-dark bg-fb-blue">
        <div className="mx-auto flex h-[42px] max-w-[860px] items-center justify-between px-3">
          <span className="wall-logo text-[26px] leading-none text-white">wall</span>
          <span className="hidden text-[11px] text-fb-blue-light sm:inline">{profile.name}</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[860px] flex-1 flex-col gap-5 px-3 py-4 sm:flex-row">
        <aside className="flex shrink-0 gap-3 sm:w-[200px] sm:flex-col sm:gap-0">
          <Image
            src={profile.photo}
            alt={`Profile photo of ${profile.name}`}
            width={200}
            height={240}
            priority
            unoptimized={profile.photo.endsWith(".svg")}
            className="h-auto w-28 border border-fb-border object-cover p-0.5 sm:w-[200px]"
          />

          <section className="min-w-0 flex-1 sm:mt-3">
            <h2 className="border-t border-fb-blue-mid bg-fb-blue-pale px-2 py-1 text-[11px] font-bold text-fb-text">
              Information
            </h2>
            <dl className="border-x border-b border-fb-blue-light px-2 py-1 text-[11px]">
              {profile.info.map((item) => (
                <div key={item.label} className="py-1.5">
                  <dt className="font-bold text-fb-gray">{item.label}</dt>
                  <dd className="text-fb-blue">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>

        <section className="min-w-0 flex-1" aria-labelledby="owner-name">
          <h1 id="owner-name" className="mb-3 text-[20px] font-bold text-fb-text">
            {profile.name}
          </h1>
          <Suspense fallback={<WallSkeleton />}>
            <WallWithPosts />
          </Suspense>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-[860px] px-3 pb-6">
        <div className="border-t border-fb-line pt-2 text-[11px] text-fb-gray">
          wall &copy; 2008-style &middot; built with Next.js and Supabase
        </div>
      </footer>
    </div>
  );
}
