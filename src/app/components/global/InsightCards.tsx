interface Insight {
  title: string;
  value: string;
  description: string;
}

export default function InsightCards({
  insights,
}: {
  insights: Insight[];
}) {
  if (!Array.isArray(insights) || insights.length === 0) {
    return (
      <div className="border border-gray-700 rounded-xl p-6 text-center text-gray-400">
        No insights available.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {insights.map((insight, index) => (
        <div
          key={`${insight.title}-${index}`}
          className="border border-gray-700 rounded-xl p-5 bg-gray-900/40"
        >
          <h4 className="font-semibold mb-1 text-gray-300">{insight.title}</h4>
          <p className="text-lg font-bold mb-2 text-gray-100">
            {insight.value}
          </p>
          <p className="text-sm text-gray-400">{insight.description}</p>
        </div>
      ))}
    </div>
  );
}
