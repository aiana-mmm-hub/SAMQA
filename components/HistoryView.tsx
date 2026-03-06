
import React, { useState, useEffect, useMemo } from 'react';
import { StorageService } from '../services/storageService';
import type { StoredAudit } from '../types';

interface HistoryViewProps {
  onViewAudit: (audit: StoredAudit) => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ onViewAudit }) => {
  const [audits, setAudits] = useState<StoredAudit[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState(StorageService.getSheetsUrl() || '');
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setAudits(StorageService.getAudits());
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this audit record?')) {
        StorageService.deleteAudit(id);
        setAudits(StorageService.getAudits());
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Are you absolutely sure you want to clear ALL audit history? This action cannot be undone.')) {
        StorageService.clearAllAudits();
        setAudits([]);
    }
  };

  const handleExport = () => {
    const monthFilter = selectedMonth === 'All' ? undefined : selectedMonth;
    StorageService.exportToCSV(audits, monthFilter);
  };

  const handleSheetsSync = async () => {
      if (!webhookUrl) {
          setShowSyncModal(true);
          return;
      }
      setIsSyncing(true);
      try {
          // Note: Because we use 'no-cors', we won't get a readable response object.
          // We assume success if no network error is thrown.
          await StorageService.syncToGoogleSheets(webhookUrl, filteredAudits);
          alert('Sync data sent! Please check your Google Sheet in a few seconds.');
      } catch (e) {
          alert('Sync request failed. Please check your internet connection.');
      } finally {
          setIsSyncing(false);
      }
  };

  const saveWebhook = () => {
      StorageService.saveSheetsUrl(webhookUrl);
      setShowSyncModal(false);
  };

  // Extract unique months from data for filter dropdown
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    audits.forEach(a => {
        if(a.metadata.auditDate) {
            months.add(a.metadata.auditDate.substring(0, 7)); // YYYY-MM
        }
    });
    return Array.from(months).sort().reverse();
  }, [audits]);

  const filteredAudits = useMemo(() => {
    if (selectedMonth === 'All') return audits;
    return audits.filter(a => a.metadata.auditDate.startsWith(selectedMonth));
  }, [audits, selectedMonth]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
            <h2 className="text-2xl font-bold text-[#025863]">Audit History</h2>
            <p className="text-sm text-gray-500">Track performance and export detailed reports.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
            <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="block w-40 text-sm p-2 bg-white border border-gray-300 rounded-md shadow-sm focus:ring-[#00AFC0] focus:border-[#00AFC0]"
            >
                <option value="All">All Time</option>
                {availableMonths.map(m => (
                    <option key={m} value={m}>{m}</option>
                ))}
            </select>
            
            <button
                type="button"
                onClick={handleSheetsSync}
                disabled={isSyncing}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50"
            >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-2h2v2zm0-4H7v-2h2v2zm0-4H7V7h2v2zm10 8h-8v-2h8v2zm0-4h-8v-2h8v2zm0-4h-8v-2h8v2zm0-4h-8V7h8v2z"/></svg>
                {isSyncing ? 'Syncing...' : 'Sync to Sheets'}
            </button>

            <button
                type="button"
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#FF6334] text-white hover:bg-orange-600 transition-colors shadow-sm"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Export CSV
            </button>

            <button
                type="button"
                onClick={handleClearAll}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors shadow-sm"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                Clear History
            </button>
            
            <button
                type="button"
                onClick={() => setShowSyncModal(true)}
                className="p-2 text-gray-400 hover:text-[#00AFC0]"
                title="Sheets Webhook Settings"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 002.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </button>
        </div>
      </div>

      {/* Webhook Setup Modal */}
      {showSyncModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-fadeIn">
                  <h3 className="text-lg font-bold text-[#025863] mb-4">Google Sheets Sync Setup</h3>
                  <p className="text-sm text-gray-600 mb-4">
                      Enter your Google Apps Script Webhook URL to enable synchronization.
                  </p>
                  <input 
                      type="url" 
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="w-full p-2 border border-gray-300 rounded-md mb-6 text-sm focus:ring-[#00AFC0] focus:border-[#00AFC0]"
                  />
                  <div className="flex justify-end gap-3">
                      <button onClick={() => setShowSyncModal(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">Cancel</button>
                      <button onClick={saveWebhook} className="px-4 py-2 bg-[#00AFC0] text-white rounded-md text-sm font-bold shadow-sm">Save URL</button>
                  </div>
              </div>
          </div>
      )}

      {audits.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-12 text-center border border-gray-200">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
             <h3 className="text-lg font-medium text-gray-900">No audits found</h3>
             <p className="mt-1 text-gray-500">Generate your first audit to see it here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Check-in #</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">AM Name</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Channel</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Quality</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Sentiment</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Risks</th>
                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredAudits.map((audit) => {
                            const riskCount = audit.data.risk_flags?.length || 0;
                            const maxSeverity = audit.data.risk_flags?.reduce((max, r) => Math.max(max, r.severity), 0) || 0;
                            
                            return (
                                <tr key={audit.id} onClick={() => onViewAudit(audit)} className="hover:bg-gray-50 cursor-pointer transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{audit.metadata.auditDate}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        {audit.metadata.salesforceLink ? (
                                            <a 
                                                href={audit.metadata.salesforceLink} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="text-[#00AFC0] hover:underline"
                                            >
                                                {audit.metadata.checkInNumber}
                                            </a>
                                        ) : (
                                            <span className="text-[#008BA3]">{audit.metadata.checkInNumber}</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{audit.metadata.amName || "-"}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{audit.metadata.communicationChannel || "Meet"}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            audit.data.overall.quality_score >= 80 ? 'bg-green-100 text-green-800' : 
                                            audit.data.overall.quality_score >= 60 ? 'bg-yellow-100 text-yellow-800' : 
                                            'bg-red-100 text-red-800'
                                        }`}>
                                            {audit.data.overall.quality_score}%
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                        {audit.data.overall.sentiment.replace(/_/g, ' ')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {riskCount > 0 ? (
                                             <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                maxSeverity === 3 ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                                             }`}>
                                                {riskCount} Flag{riskCount > 1 ? 's' : ''}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400 text-xs">-</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button 
                                            onClick={(e) => handleDelete(audit.id, e)}
                                            className="text-gray-400 hover:text-red-600 transition-colors"
                                            title="Delete"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-sm text-gray-500">
                Showing {filteredAudits.length} record{filteredAudits.length !== 1 ? 's' : ''}
            </div>
        </div>
      )}
    </div>
  );
};

export default HistoryView;
