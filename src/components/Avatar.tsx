const COLORS = ["#6d84b4", "#8b9dc3", "#5b7bb5", "#7f8fa6", "#4c6a9c", "#9a8fb8", "#6f9a8d", "#b8866d"];

function colorFor(name: string) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return COLORS[Math.abs(hash) % COLORS.length];
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

export default function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 select-none items-center justify-center font-bold text-white"
      style={{ width: size, height: size, backgroundColor: colorFor(name), fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
}
