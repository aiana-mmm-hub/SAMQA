
import React, { useState, useRef } from 'react';
import Header from './components/Header';
import InputForm from './components/InputForm';
import AuditDisplay from './components/AuditDisplay';
import Spinner from './components/Spinner';
import HistoryView from './components/HistoryView';
import { generateAudit } from './services/geminiService';
import { StorageService } from './services/storageService';
import type { AuditResponse, UserInput, StoredAudit } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'new' | 'history'>('new');
  
  const [auditData, setAuditData] = useState<AuditResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // File preview state
  const [fileSrc, setFileSrc] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'audio' | 'image' | 'pdf' | 'other' | null>(null);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleFileUpload = (file: File) => {
    // Revoke the old object URL to avoid memory leaks
    if (fileSrc) {
      URL.revokeObjectURL(fileSrc);
    }
    const url = URL.createObjectURL(file);
    setFileSrc(url);
    
    if (file.type.startsWith('image/')) {
        setFileType('image');
    } else if (file.type.startsWith('audio/') || file.type.startsWith('video/')) {
        setFileType('audio');
    } else if (file.type === 'application/pdf') {
        setFileType('pdf');
    } else {
        setFileType('other');
    }
  };

  const playAudioAt = (seconds: number) => {
    if (fileType === 'audio' && audioRef.current) {
      audioRef.current.currentTime = seconds;
      audioRef.current.play();
    }
  };

  const handleGenerateAudit = async (userInput: UserInput) => {
    setIsLoading(true);
    setError(null);
    setAuditData(null);

    // Check if audit already exists for this Check-In ID (prevent duplicates/re-runs)
    const checkInId = userInput.auditMetadata.checkInNumber;
    if (checkInId) {
        const existingAudit = StorageService.findAuditByCheckIn(checkInId);
        if (existingAudit) {
            console.log(`[App] Loading existing audit for Check-in #${checkInId} from history.`);
            // Short artificial delay to smooth the UI transition
            await new Promise(resolve => setTimeout(resolve, 600));
            setAuditData(existingAudit.data);
            setIsLoading(false);
            return;
        }
    }

    try {
      const result = await generateAudit(userInput);
      setAuditData(result);
      // Auto-save the new audit to history
      StorageService.saveAudit(result, userInput.auditMetadata);
    } catch (err) {
      console.error('Error generating audit:', err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred. Please check the console.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewAuditFromHistory = (storedAudit: StoredAudit) => {
      setAuditData(storedAudit.data);
      // If there was audio associated, we can't easily restore the Blob/File from localStorage, 
      // so we reset the file view.
      setFileSrc(null);
      setFileType(null);
      setCurrentView('new');
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8] text-[#025863]">
      <Header currentView={currentView} onViewChange={setCurrentView} />
      
      {currentView === 'history' ? (
        <HistoryView onViewAudit={handleViewAuditFromHistory} />
      ) : (
        <main className={`p-4 sm:p-6 lg:p-8 ${fileType === 'audio' ? 'pb-32' : 'pb-8'}`}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
            <div className="lg:pr-4">
                <InputForm onGenerate={handleGenerateAudit} isLoading={isLoading} onFileUpload={handleFileUpload} />
                
                {/* Image Preview */}
                {fileSrc && fileType === 'image' && (
                    <div className="mt-6 bg-white p-4 rounded-xl shadow border border-gray-200">
                        <h3 className="text-sm font-bold text-[#008BA3] mb-2">Evidence Preview</h3>
                        <img src={fileSrc} alt="Uploaded Evidence" className="w-full h-auto rounded-md" />
                    </div>
                )}
                
                {/* PDF Preview Link */}
                {fileSrc && fileType === 'pdf' && (
                    <div className="mt-6 bg-white p-4 rounded-xl shadow border border-gray-200">
                         <h3 className="text-sm font-bold text-[#008BA3] mb-2">Evidence File</h3>
                         <div className="flex items-center space-x-2">
                             <svg className="h-6 w-6 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" /><path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" /></svg>
                             <a href={fileSrc} target="_blank" rel="noreferrer" className="text-[#00AFC0] underline hover:text-[#008BA3]">Open PDF Document</a>
                         </div>
                    </div>
                )}

                {fileSrc && fileType === 'other' && (
                    <div className="mt-6 bg-white p-4 rounded-xl shadow border border-gray-200">
                        <p className="text-sm text-gray-600">File uploaded: <a href={fileSrc} target="_blank" rel="noreferrer" className="text-[#00AFC0] underline">View File</a></p>
                    </div>
                )}
            </div>
            <div className="lg:pl-4">
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                {isLoading && (
                    <div className="flex flex-col items-center justify-center h-full py-20">
                    <Spinner />
                    <p className="mt-4 text-lg font-semibold text-[#008BA3]">Generating Audit...</p>
                    <p className="text-sm text-gray-500">This may take a moment.</p>
                    </div>
                )}
                {error && (
                    <div className="flex items-center justify-center h-full text-center py-20">
                        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm text-red-700">{error}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {!isLoading && !error && (
                    <AuditDisplay data={auditData} onPlayRequest={playAudioAt} isAudioAvailable={fileType === 'audio'} />
                )}
                </div>
            </div>
            </div>
        </main>
      )}
      
      {/* Fixed Bottom Player ONLY if it is audio/video AND we are in 'new' view */}
      {currentView === 'new' && fileSrc && fileType === 'audio' && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-sm border-t border-gray-200 shadow-lg z-50">
          <div className="max-w-7xl mx-auto">
              <audio ref={audioRef} src={fileSrc} controls className="w-full h-12" />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
