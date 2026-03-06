
import React from 'react';
import type { Overall, ObjectiveMetrics } from '../types';

interface SummaryMetricsProps {
  overall: Overall;
  objectiveMetrics: ObjectiveMetrics;
}

const statusColor = (status: string) => {
    if (status === 'Passed') return 'text-green-600 bg-green-50 border-green-200';
    if (status === 'Passed with Opportunities') return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
};

const riskColor = (profile: string) => {
    if (profile === 'Low') return 'text-green-600 bg-green-50 border-green-200';
    if (profile === 'Medium') return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-red-600 bg-red-50 border-red-200';
};

const SummaryMetrics: React.FC<SummaryMetricsProps> = ({ overall, objectiveMetrics }) => {
  const talkTimeData = objectiveMetrics.talk_time_distribution;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-sm font-black text-[#008BA3] uppercase tracking-widest">Performance KPIs</h3>
        
        <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 rounded-xl border flex flex-col items-center text-center ${statusColor(overall.overall_status)}`}>
                <span className="text-[10px] font-bold uppercase opacity-60">Audit Status</span>
                <span className="text-lg font-black">{overall.overall_status}</span>
            </div>
            <div className={`p-4 rounded-xl border flex flex-col items-center text-center ${riskColor(overall.risk_profile)}`}>
                <span className="text-[10px] font-bold uppercase opacity-60">Risk Profile</span>
                <span className="text-lg font-black">{overall.risk_profile}</span>
            </div>
        </div>

        <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
            <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Quality Score</span>
                <span className="text-2xl font-black text-[#025863]">{overall.quality_score}%</span>
            </div>
            <div className="h-10 w-[1px] bg-gray-200" />
            <div className="flex flex-col text-right">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Sentiment Score</span>
                <span className="text-2xl font-black text-[#025863]">{overall.sentiment_score}%</span>
            </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-sm font-black text-[#008BA3] uppercase tracking-widest mb-6">Talk Time Distribution</h3>
        <div className="space-y-4">
            {talkTimeData.map((d, i) => (
                <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                        <span className="text-gray-600">{d.participant}</span>
                        <span className="text-[#025863]">{d.percentage.toFixed(1)}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-[#00AFC0]" 
                            style={{ width: `${d.percentage}%` }}
                        />
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default SummaryMetrics;
