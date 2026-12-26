import { formatNumber } from "@/lib/format";

interface Repo {
  name?: string;
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;
}

function StatRow({
  label,
  left,
  right,
  lowerIsBetter = false,
}: {
  label: string;
  left: number;
  right: number;
  lowerIsBetter?: boolean;
}) {
  const leftVal = left ?? 0;
  const rightVal = right ?? 0;
  const leftWins = lowerIsBetter ? leftVal < rightVal : leftVal > rightVal;
  const rightWins = lowerIsBetter ? rightVal < leftVal : rightVal > leftVal;

  return (
    <div className="grid grid-cols-3 border-b border-gray-700 last:border-b-0 py-3 text-sm">
      <span
        className={`text-center ${leftWins ? "font-bold text-green-400" : "text-gray-200"}`}
      >
        {formatNumber(leftVal)}
      </span>

      <span className="text-center font-medium text-gray-300">{label}</span>

      <span
        className={`text-center ${rightWins ? "font-bold text-green-400" : "text-gray-200"}`}
      >
        {formatNumber(rightVal)}
      </span>
    </div>
  );
}

export default function RepoCompareStats({
  left,
  right,
}: {
  left: Repo;
  right: Repo;
}) {
  return (
    <div className="border border-gray-700 rounded-xl overflow-hidden bg-gray-900/30">
      <div className="grid grid-cols-3 border-b border-gray-700 bg-gray-800/60 py-3 text-sm font-semibold">
        <span className="text-center truncate px-2 text-blue-300">
          {left.name || "Left Repo"}
        </span>
        <span className="text-center text-gray-400">Metric</span>
        <span className="text-center truncate px-2 text-purple-300">
          {right.name || "Right Repo"}
        </span>
      </div>
      <StatRow label="Stars" left={left.stars} right={right.stars} />
      <StatRow label="Forks" left={left.forks} right={right.forks} />
      <StatRow
        label="Open Issues"
        left={left.openIssues}
        right={right.openIssues}
        lowerIsBetter
      />
      <StatRow label="Watchers" left={left.watchers} right={right.watchers} />
    </div>
  );
}
