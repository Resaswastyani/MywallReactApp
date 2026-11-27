import Image from "next/image";
import { profile } from "@/lib/profile";

/** Left column: the wall owner's photo, name and information. */
export default function ProfileSidebar() {
  return (
    <aside className="flex gap-5 border-b border-gray-200 p-6 md:block md:w-80 md:shrink-0 md:border-b-0 md:border-r">
      <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100 md:h-80 md:w-64">
        <Image
          src={profile.photo}
          alt={`Profile photo of ${profile.name}`}
          fill
          priority
          sizes="(min-width: 768px) 256px, 112px"
          unoptimized={profile.photo.endsWith(".svg")}
          className="object-cover object-top"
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
  );
}
