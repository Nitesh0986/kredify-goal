import React, { useState, useEffect } from 'react';
import { ShieldCheck, Search, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatReadableDate } from '../utils/certificateConfig';
import { verifyCredentialRecord } from '../services/counterService';

export default function VerificationModal({ open, initialData, onClose }) {
  const [queryId, setQueryId] = useState(initialData?.credentialId || '');
  const [record, setRecord] = useState(initialData || null);
  const [searched, setSearched] = useState(Boolean(initialData));

  useEffect(() => {
    if (initialData) {
      setQueryId(initialData.credentialId || '');
      setRecord(initialData);
      setSearched(true);
    }
  }, [initialData]);

  if (!open) return null;

  const handleSearch = async (e) => {
    e.preventDefault();
    const found = await verifyCredentialRecord(queryId);
    setRecord(found);
    setSearched(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#4285F4] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Credential Verification</h3>
              <p className="text-xs text-slate-500">Google Student Ambassador Program</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter ID (e.g. GSA-2026-4821)"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#4285F4]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#4285F4] hover:bg-blue-600 text-white text-sm font-semibold"
          >
            Verify
          </button>
        </form>

        {searched && record ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
            <div className="flex items-center gap-2 text-[#34A853] font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Verified Authentic Certificate
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-slate-500">Credential ID</div>
                <div className="font-mono font-bold text-slate-900">{record.credentialId}</div>
              </div>
              <div>
                <div className="text-slate-500">Issue Date</div>
                <div className="font-semibold text-slate-900">{formatReadableDate(record.issueDate)}</div>
              </div>
              <div>
                <div className="text-slate-500">Participant Name</div>
                <div className="font-bold text-slate-900">{record.participantName}</div>
              </div>
              <div>
                <div className="text-slate-500">Ambassador</div>
                <div className="font-semibold text-slate-900">{record.ambassadorName}</div>
              </div>
              {record.eventName && (
                <div className="col-span-2">
                  <div className="text-slate-500">Event & Recognition</div>
                  <div className="font-semibold text-[#4285F4]">
                    {record.eventName} {record.awardTitle ? `– ${record.awardTitle}` : ''}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : searched ? (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center gap-3 text-xs text-[#EA4335] font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            No matching certificate record found for that Credential ID.
          </div>
        ) : null}
      </div>
    </div>
  );
}
