interface SectionTitleProps {
  title: string;
  subtitle?: string;
  color?: "cyan" | "pink" | "purple";
}

const colorMap = {
  cyan: "text-neon-cyan",
  pink: "text-neon-pink",
  purple: "text-neon-purple",
};

const barMap = {
  cyan: "bg-neon-cyan",
  pink: "bg-neon-pink",
  purple: "bg-neon-purple",
};

export default function SectionTitle({ title, subtitle, color = "cyan" }: SectionTitleProps) {
  return (
    <div className="mb-10">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-1 h-6 rounded-full ${barMap[color]}`} />
        <h1 className={`text-3xl font-bold ${colorMap[color]} tracking-wide`}>{title}</h1>
      </div>
      {subtitle && <p className="text-gray-500 ml-4">{subtitle}</p>}
    </div>
  );
}
