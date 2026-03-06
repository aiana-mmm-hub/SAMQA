
import type { StoredAudit, AuditResponse, AuditMetadata } from '../types';

const STORAGE_KEY = 'mmm_audit_history';
const SHEETS_WEBHOOK_KEY = 'mmm_sheets_webhook_url';

export const StorageService = {
  saveAudit: (data: AuditResponse, metadata: AuditMetadata): StoredAudit => {
    const audits = StorageService.getAudits();
    const newAudit: StoredAudit = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      metadata,
      data
    };
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([newAudit, ...audits]));
    } catch (e) {
        console.error("Failed to save audit to local storage", e);
    }
    
    // Auto-sync if URL is configured
    const webhookUrl = localStorage.getItem(SHEETS_WEBHOOK_KEY);
    if (webhookUrl) {
        StorageService.syncToGoogleSheets(webhookUrl, [newAudit]).catch(console.error);
    }
    
    return newAudit;
  },

  getAudits: (): StoredAudit[] => {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) return [];
    try { return JSON.parse(json); } catch (e) { return []; }
  },

  findAuditByCheckIn: (checkInNumber: string): StoredAudit | undefined => {
    const audits = StorageService.getAudits();
    if (!checkInNumber) return undefined;
    const target = checkInNumber.trim().toLowerCase();
    return audits.find(a => (a.metadata.checkInNumber || '').trim().toLowerCase() === target);
  },

  deleteAudit: (id: string): void => {
    const audits = StorageService.getAudits();
    const updatedAudits = audits.filter(a => a.id !== id);
    if (updatedAudits.length === 0) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAudits));
    }
  },

  clearAllAudits: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  },

  getSheetsUrl: (): string | null => localStorage.getItem(SHEETS_WEBHOOK_KEY),
  saveSheetsUrl: (url: string) => localStorage.setItem(SHEETS_WEBHOOK_KEY, url),

  syncToGoogleSheets: async (url: string, audits: StoredAudit[]) => {
      if (!url || audits.length === 0) return;
      
      const rows = audits.map(audit => {
         const d = audit.data;
         const m = audit.metadata;
         
         // Flatten evaluation table for CSV/Sheets columns
         const criteriaData: any[] = [];
         if (d.evaluation_table) {
             d.evaluation_table.forEach(c => { 
                 criteriaData.push(c.status); 
                 criteriaData.push(c.remarks); 
             });
         }
         // Pad to ensure consistent column count (assuming max 8 criteria = 16 columns)
         while(criteriaData.length < 16) {
             criteriaData.push("", "");
         }

         // Formatting the Check-in # as a Google Sheets HYPERLINK formula
         // We escape double quotes in the Check-in ID just in case
         const safeCheckIn = (m.checkInNumber || '').replace(/"/g, '""');
         const checkInCell = m.salesforceLink 
            ? `=HYPERLINK("${m.salesforceLink}", "${safeCheckIn}")` 
            : safeCheckIn;

         return [
             m.auditDate,
             checkInCell,
             m.auditorName,
             m.amName,
             m.attendees,
             m.communicationChannel,
             d.overall.quality_score,
             d.overall.sentiment_score,
             d.overall.overall_status,
             d.overall.risk_profile,
             d.overall.coach_notes,
             ...criteriaData,
             d.risk_flags?.length || 0,
             d.risk_flags?.map(r => `[${r.am_detected}] ${r.category}: ${r.type}`).join('; ') || ''
         ];
      });

      const payload = {
          action: 'bulk_sync',
          timestamp: new Date().toISOString(),
          data: rows
      };

      try {
        // Using no-cors and text/plain to avoid preflight issues with Google Apps Script Webhooks
        await fetch(url, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain',
          },
          body: JSON.stringify(payload)
        });
        return true;
      } catch (e) {
        console.error("Sync to Google Sheets failed", e);
        throw e;
      }
  },

  exportToCSV: (audits: StoredAudit[], month?: string) => {
    const filteredAudits = month ? audits.filter(a => a.metadata.auditDate.startsWith(month)) : audits;
    if (filteredAudits.length === 0) return;

    const escape = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const headers = [
      "Date", "Check-in #", "Auditor", "AM Name", "Attendees", "Channel",
      "Quality %", "Sentiment %", "Status", "Risk Profile", "Coach Notes"
    ];
    for(let i=1; i<=8; i++) { headers.push(`Crit ${i} Status`, `Crit ${i} Remarks`); }
    headers.push("Risk Count", "Detailed Risks (Detection Status)");

    const rows = filteredAudits.map(audit => {
      const d = audit.data;
      const m = audit.metadata;
      const criteriaCells: string[] = [];
      if (d.evaluation_table) {
          d.evaluation_table.forEach(c => { criteriaCells.push(escape(c.status), escape(c.remarks)); });
      } else { for(let i=0; i<8; i++) criteriaCells.push("", ""); }

      return [
        escape(m.auditDate), escape(m.checkInNumber), escape(m.auditorName), escape(m.amName), escape(m.attendees), escape(m.communicationChannel),
        escape(d.overall.quality_score), escape(d.overall.sentiment_score), escape(d.overall.overall_status), escape(d.overall.risk_profile), escape(d.overall.coach_notes),
        ...criteriaCells,
        escape(d.risk_flags?.length ?? 0),
        escape(d.risk_flags?.map(r => `${r.category}: ${r.type} (AM Detected: ${r.am_detected})`).join('; ') || '')
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `mmm_audit_export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
