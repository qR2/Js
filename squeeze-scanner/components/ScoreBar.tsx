"use client";

interface Props {
  score: number;
}

export default function ScoreBar({ score }: Props) {
  const color =
    score >= 75 ? "bg-red-500" :
    score >= 55 ? "bg-amber-500" :
    score >= 35 ? "bg-yellow-400" : "bg-slate-300";

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-xs font-bold tabular-nums w-7 text-right">{score}</span>
    </div>
  );
}
