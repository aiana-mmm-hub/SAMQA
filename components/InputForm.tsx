
import React, { useState } from 'react';
import type { UserInput, AuditMetadata } from '../types';

interface InputFormProps {
  onGenerate: (data: UserInput) => void;
  isLoading: boolean;
  onFileUpload: (file: File) => void;
}

const defaultInput: Omit<UserInput, 'auditMetadata'> = {
  meetingContext: `- meeting_id: M-TEST-001\n- title: Weekly Client Check-in`,
  participants: `- p1: Client Rep (role=client)\n- p2: AM Lead (role=AM)`,
  transcript: `[00:42] AM: Thanks for joining — agenda today...\n[03:15] Client: I’m worried about denials...`,
  audioFeatures: ``,
};

const defaultMetadata: AuditMetadata = {
    checkInNumber: '',
    salesforceLink: '',
    auditDate: new Date().toISOString().split('T')[0],
    auditorName: '',
    amName: '',
    attendees: 'Client and VA',
    communicationChannel: 'Google Meet',
};

const CHANNEL_OPTIONS = ["Google Meet", "RC Call", "Zoom", "Teams Meeting", "Email", "SMS", "IMs: GChat/Teams Chat/Whatsapp", "Others"];
const ATTENDEES_OPTIONS = ["Client", "Client and VA", "VA"];

const Label: React.FC<{htmlFor: string; children: React.ReactNode}> = ({htmlFor, children}) => (
    <label htmlFor={htmlFor} className="block text-sm font-bold text-[#008BA3] mb-2">{children}</label>
);

const TextArea: React.FC<{name: string; value: string; rows: number; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; placeholder?: string}> = ({name, value, rows, onChange, placeholder}) => (
     <textarea id={name} name={name} value={value} onChange={onChange} rows={rows} className="block w-full text-sm p-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-[#00AFC0] focus:border-[#00AFC0]" placeholder={placeholder} />
);

const Input: React.FC<{label: string; name: string; value: string; type?: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;}> = ({label, name, value, type = 'text', onChange}) => (
    <div>
        <label htmlFor={name} className="block text-xs font-semibold text-gray-600">{label}</label>
        <input type={type} id={name} name={name} value={value} onChange={onChange} className="mt-1 block w-full text-sm p-2 bg-white border border-gray-300 rounded-md shadow-sm focus:ring-[#00AFC0] focus:border-[#00AFC0]" />
    </div>
);

const Select: React.FC<{label: string; name: string; value: string; options: string[]; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;}> = ({label, name, value, options, onChange}) => (
    <div>
        <label htmlFor={name} className="block text-xs font-semibold text-gray-600">{label}</label>
        <select id={name} name={name} value={value} onChange={onChange} className="mt-1 block w-full text-sm p-2 bg-white border border-gray-300 rounded-md shadow-sm focus:ring-[#00AFC0] focus:border-[#00AFC0]">
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);

const InputForm: React.FC<InputFormProps> = ({ onGenerate, isLoading, onFileUpload }) => {
  const [formData, setFormData] = useState<Omit<UserInput, 'auditMetadata'>>(defaultInput);
  const [auditMetadata, setAuditMetadata] = useState<AuditMetadata>(defaultMetadata);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMetadataChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setAuditMetadata(prev => ({ ...prev, [name]: value as any }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        setFileName(file.name);
        onFileUpload(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            setFormData(prev => ({ ...prev, evidenceFile: { mimeType: file.type, data: result.split(',')[1] } }));
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({ ...formData, auditMetadata });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#025863] mb-4">Provide Data for AI Analysis</h2>
          <div className="space-y-6">
            
            {/* Audit Notes Section at the Top */}
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                    <svg className="w-5 h-5 text-[#008BA3]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                    <h3 className="font-bold text-[#025863]">Audit Metadata</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Check-in Number" name="checkInNumber" value={auditMetadata.checkInNumber} onChange={handleMetadataChange} />
                    <Input label="Salesforce Link" name="salesforceLink" type="url" value={auditMetadata.salesforceLink} onChange={handleMetadataChange} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input label="AM Name" name="amName" value={auditMetadata.amName} onChange={handleMetadataChange} />
                    <Select label="Attendees" name="attendees" value={auditMetadata.attendees} options={ATTENDEES_OPTIONS} onChange={handleMetadataChange} />
                    <Select label="Communication Channel" name="communicationChannel" value={auditMetadata.communicationChannel} options={CHANNEL_OPTIONS} onChange={handleMetadataChange} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Date Audited" name="auditDate" type="date" value={auditMetadata.auditDate} onChange={handleMetadataChange} />
                    <Input label="Auditor Name" name="auditorName" value={auditMetadata.auditorName} onChange={handleMetadataChange} />
                </div>
            </div>

            {/* Transcript Input */}
            <div>
              <Label htmlFor="transcript">Transcript (Optional if File Uploaded)</Label>
              <TextArea name="transcript" value={formData.transcript} rows={6} onChange={handleChange} placeholder="Paste transcript here..." />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-6">
                 <div>
                    <Label htmlFor="evidenceFile">Upload Evidence</Label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md bg-gray-50 hover:bg-white transition-colors">
                        <div className="space-y-1 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            <div className="flex text-sm text-gray-600 justify-center">
                                <label htmlFor="evidenceFile" className="relative cursor-pointer font-medium text-[#00AFC0] hover:text-[#008BA3]">
                                    <span>Upload a file</span>
                                    <input id="evidenceFile" name="evidenceFile" type="file" className="sr-only" accept="audio/*,video/*,image/*,application/pdf" onChange={handleFileChange} />
                                </label>
                            </div>
                            <p className="text-xs text-gray-500">{fileName || "Audio, Video, Image, or PDF"}</p>
                        </div>
                    </div>
                 </div>
                 <div>
                  <Label htmlFor="participants">Participants</Label>
                  <TextArea name="participants" value={formData.participants} rows={4} onChange={handleChange} />
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <Label htmlFor="meetingContext">Meeting Context</Label>
                  <TextArea name="meetingContext" value={formData.meetingContext} rows={4} onChange={handleChange} />
                </div>
                <div>
                  <Label htmlFor="audioFeatures">Audio Features (Optional)</Label>
                  <TextArea name="audioFeatures" value={formData.audioFeatures} rows={4} onChange={handleChange} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="w-full flex justify-center py-3 px-4 rounded-lg shadow-sm text-sm font-semibold text-white bg-[#FF6334] hover:bg-orange-600 focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 transition-all duration-200">
            {isLoading ? 'Analyzing with AI...' : 'Generate AI Audit Report'}
        </button>
      </form>
    </div>
  );
};

export default InputForm;
