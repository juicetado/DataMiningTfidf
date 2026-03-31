import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface ArcGaugeProps {
  value: number;
  label: string;
}

export function ArcGauge({ value, label }: ArcGaugeProps) {
  // Determine color based on value
  const getColor = (val: number) => {
    if (val <= 30) return '#10b981'; // Green
    if (val <= 70) return '#f59e0b'; // Yellow/Orange
    return '#ef4444'; // Red
  };

  const getLabel = (val: number) => {
    if (val <= 30) return 'Low Risk';
    if (val <= 70) return 'Medium Risk';
    return 'High Risk';
  };

  const color = getColor(value);
  const riskLabel = getLabel(value);

  // Data for the gauge (shows value and remaining)
  const data = [
    { name: 'Value', value: value },
    { name: 'Remaining', value: 100 - value }
  ];

  return (
    <div className="relative w-full aspect-square max-w-xs mx-auto">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            startAngle={180}
            endAngle={0}
            innerRadius="70%"
            outerRadius="90%"
            dataKey="value"
            stroke="none"
          >
            <Cell fill={color} />
            <Cell fill="#e2e8f0" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      
      {/* Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pb-8">
        <div className="text-6xl font-bold" style={{ color }}>
          {value}%
        </div>
        <div className="text-sm font-medium text-slate-600 mt-1">{label}</div>
        <div className="text-xs font-semibold mt-2 px-3 py-1 rounded-full" style={{ 
          backgroundColor: `${color}20`,
          color: color
        }}>
          {riskLabel}
        </div>
      </div>
    </div>
  );
}
