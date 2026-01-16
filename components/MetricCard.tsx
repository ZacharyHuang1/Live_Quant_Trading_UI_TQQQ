import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'default' | 'success' | 'danger' | 'warning' | 'accent';
  tooltip?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  label, 
  value, 
  subValue, 
  icon: Icon, 
  color = 'default',
  trend
}) => {
  const getColor = () => {
    switch(color) {
      case 'success': return 'text-alpha-success';
      case 'danger': return 'text-alpha-danger';
      case 'warning': return 'text-alpha-warning';
      case 'accent': return 'text-alpha-accent';
      default: return 'text-gray-100';
    }
  };

  return (
    <div className="glass-panel p-4 rounded-xl flex flex-col justify-between hover:bg-white/5 transition-colors">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs text-gray-500 uppercase tracking-widest font-semibold">{label}</span>
        {Icon && <Icon size={16} className="text-gray-600" />}
      </div>
      <div>
        <div className={`text-2xl font-mono font-bold ${getColor()}`}>
          {value}
        </div>
        {subValue && (
          <div className="text-xs text-gray-500 mt-1 font-mono">
            {subValue}
          </div>
        )}
      </div>
    </div>
  );
};

export default MetricCard;