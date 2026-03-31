interface StyleMetricProps {
  label: string;
  description: string;
  value: number;
  color: string;
}

export function StyleMetric({ label, description, value, color }: StyleMetricProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        </div>
        <span className="text-sm font-bold text-slate-700 ml-4">{value}%</span>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${value}%`,
            backgroundColor: color
          }}
        />
      </div>
    </div>
  );
}
