
import React, { useMemo, useState } from 'react';
import type { AuditResponse, RiskFlag } from '../types';
import SummaryMetrics from './SummaryMetrics';

const toMMSS = (sec?: number) => {
  if (sec == null || Number.isNaN(sec)) return "—";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${`${m}`.padStart(2, "0")}:${`${s}`.padStart(2, "0")}`;
};

const severityColor = (sev: number) => {
  if (sev === 3) return 'bg-red-100 text-red-800 border-red-200';
  if (sev === 2) return 'bg-orange-100 text-orange-800 border-orange-200';
  return 'bg-blue-100 text-blue-800 border-blue-200';
};

const detectionColor = (status: string) => {
    if (status === 'Yes') return 'text-green-600 bg-green-50 border-green-200';
    if (status === 'No') return 'text-red-600 bg-red-50 border-red-200';
    return 'text-yellow-600 bg-yellow-50 border-yellow-200';
};

const PlayButton: React.FC<{ onClick: () => void; timestamp: string; disabled: boolean }> = ({ onClick, timestamp, disabled }) => (
    <button onClick={onClick} disabled={disabled} className="flex items-center gap-1 text-[#008BA3] hover:text-[#00AFC0] disabled:text-gray-300">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8.118v3.764a1 1 0 001.555.832l3.197-1.882a1 1 0 000-1.664l-3.197-1.882z" clipRule="evenodd" />
        </svg>
        <span className="text-xs font-mono">{timestamp}</span>
    </button>
);

interface AuditDisplayProps {
  data: AuditResponse | null;
  onPlayRequest: (seconds: number) => void;
  isAudioAvailable: boolean;
}

const AuditDisplay: React.FC<AuditDisplayProps> = ({ data: audit, onPlayRequest, isAudioAvailable }) => {
  const [tab, setTab] = useState<'Summary' | 'Sentiment' | 'Detailed' | 'Risks' | 'Email'>('Summary');

  const riskFlags = useMemo(() => {
    return Array.isArray(audit?.risk_flags) ? [...audit.risk_flags].sort((a, b) => b.severity - a.severity) : [];
  }, [audit]);

  if (!audit) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center py-20">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        </div>
        <h3 className="text-lg font-bold text-gray-700">Audit Dashboard Ready</h3>
        <p className="text-sm text-gray-500 max-w-xs mx-auto">Fill in the meeting details and upload evidence to generate your detailed AI audit.</p>
      </div>
    );
  }

  const tabs = ['Summary', 'Sentiment', 'Detailed', 'Risks', 'Email'] as const;

  return (
    <div className="text-[#025863] animate-fadeIn">
      <SummaryMetrics overall={audit.overall} objectiveMetrics={audit.objective_metrics} />

      <div className="flex flex-wrap gap-2 my-6 border-b border-gray-100 pb-4">
        {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${tab === t ? 'bg-[#00AFC0] text-white shadow-sm' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}>
                {t === 'Email' ? 'Draft for AM' : t}
            </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {tab === 'Summary' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Audit Executive Summary</h3>
                <div className={`px-3 py-1 rounded-full text-xs font-bold border ${severityColor(audit.overall.risk_profile === 'High' ? 3 : audit.overall.risk_profile === 'Medium' ? 2 : 1)}`}>
                    Risk Profile: {audit.overall.risk_profile}
                </div>
            </div>
            <ul className="space-y-3">
                {audit.overall.summary_bullets.map((b, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-700 leading-relaxed">
                        <span className="text-[#00AFC0] mt-1">•</span>
                        <span>{b}</span>
                    </li>
                ))}
            </ul>
            <div className="p-5 rounded-xl bg-[#F8F8F8] border-l-4 border-[#FF6334]">
                <h4 className="font-bold text-[#008BA3] mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM14.95 13.536a1 1 0 10-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM6.464 14.95a1 1 0 10-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707z" /></svg>
                    Coaching & Risk Notes
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{audit.overall.coach_notes}</p>
            </div>
          </div>
        )}

        {tab === 'Detailed' && (
            <div className="space-y-4">
                <h3 className="text-lg font-bold mb-4">MMM Framework Evaluation</h3>
                <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Criterion</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {audit.evaluation_table.map((item, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-bold text-[#025863]">{item.category}</div>
                                        <div className="text-xs text-gray-400 mt-1">{item.question}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-bold rounded-full border ${item.status === 'Passed' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-600 leading-relaxed italic">"{item.remarks}"</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {tab === 'Risks' && (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold">Early Warning Signs (EWS) Analysis</h3>
                    <div className="flex gap-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Detection Status Map:</span>
                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div><span className="text-[10px] text-gray-500">Detected</span></div>
                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500"></div><span className="text-[10px] text-gray-500">Partial</span></div>
                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div><span className="text-[10px] text-gray-500">Missed</span></div>
                    </div>
                </div>
                {riskFlags.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {riskFlags.map((risk, i) => (
                            <div key={i} className={`p-4 rounded-xl border-l-4 shadow-sm bg-white ${severityColor(risk.severity)}`}>
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{risk.category}</span>
                                        <h4 className="font-bold text-sm mt-1">{risk.type}</h4>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <div className={`px-2 py-1 rounded text-[10px] font-bold border ${detectionColor(risk.am_detected)}`}>
                                            AM Detected: {risk.am_detected}
                                        </div>
                                        <PlayButton onClick={() => onPlayRequest(risk.at_sec)} timestamp={toMMSS(risk.at_sec)} disabled={!isAudioAvailable} />
                                    </div>
                                </div>
                                <p className="text-xs text-gray-700 mb-3 leading-relaxed"><strong>Rationale:</strong> {risk.rationale}</p>
                                <div className="p-3 bg-white/50 rounded-lg text-xs">
                                    <span className="font-bold text-[#008BA3]">AM Response Evaluation:</span>
                                    <p className="mt-1 text-gray-600">{risk.am_response_evaluation}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <p className="text-gray-500 font-medium">No cancellation risks or early warning signs detected.</p>
                    </div>
                )}
            </div>
        )}

        {tab === 'Sentiment' && (
            <div className="space-y-4">
                <h3 className="text-lg font-bold">Conversation Sentiment Breakdown</h3>
                <div className="space-y-3">
                    {audit.sentiment_analysis.map((s, i) => (
                        <div key={i} className="p-4 rounded-xl border border-gray-100 bg-white shadow-sm flex gap-4">
                            <div className="flex-shrink-0 flex flex-col items-center">
                                <PlayButton onClick={() => onPlayRequest(s.timestamp_sec)} timestamp={toMMSS(s.timestamp_sec)} disabled={!isAudioAvailable} />
                                <span className={`mt-2 text-[10px] font-bold uppercase ${s.sentiment === 'positive' ? 'text-green-500' : s.sentiment === 'negative' ? 'text-red-500' : 'text-gray-400'}`}>
                                    {s.sentiment}
                                </span>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-800 italic">"{s.verbatim}"</p>
                                <p className="text-xs text-gray-500 mt-2">{s.analysis}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {tab === 'Email' && (
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold">Draft Internal Feedback for AM</h3>
                    <button 
                      onClick={() => {
                        const content = document.getElementById('email-body-content')?.innerText;
                        if (content) navigator.clipboard.writeText(content);
                      }}
                      className="px-4 py-2 bg-[#00AFC0] text-white rounded-lg text-sm font-bold shadow-sm hover:bg-[#008BA3] transition-all"
                    >
                      Copy to Clipboard
                    </button>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-xl shadow-inner min-h-[400px]">
                    <div className="mb-4 pb-4 border-b border-gray-100">
                        <span className="text-xs font-bold text-gray-400 uppercase">Subject:</span>
                        <p className="text-sm font-bold mt-1">{audit.email.subject}</p>
                    </div>
                    <div id="email-body-content" className="prose prose-sm max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: audit.email.body_html }} />
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default AuditDisplay;
