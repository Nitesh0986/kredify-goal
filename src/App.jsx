import React, { useState, useEffect, useRef } from 'react';
import {
  FileDown,
  Image as ImageIcon,
  Linkedin,
  Eye,
  Award,
  Github,
  Sparkles,
  Sun,
  Moon,
  CheckCircle2,
  User,
  Users,
  UploadCloud,
  FileArchive,
  Download,
  Calendar,
} from 'lucide-react';
import CertificateCanvas from './components/CertificateCanvas';
import {
  CERTIFICATE_TEMPLATES,
  SIGNATURE_FONTS,
  toTitleCase,
  downloadCanvasPng,
  downloadCanvasPdf,
} from './utils/certificateConfig';
import {
  parseBulkSpreadsheet,
  parseBulkLinesText,
  generateBulkCertificatesZip,
} from './utils/bulkGenerator';
import {
  subscribeCounters,
  trackVisitOnce,
  recordCertificateGeneration,
  recordBulkGenerationCount,
} from './services/counterService';

const THEME_STYLES = [
  {
    border: 'border-[#4285F4]',
    activeBg: 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-blue-950/60 dark:via-slate-900 dark:to-indigo-950/50',
    badge: 'bg-blue-100 text-[#1a73e8] dark:bg-blue-900/60 dark:text-blue-300',
    accent: 'text-[#4285F4]',
  },
  {
    border: 'border-[#34A853]',
    activeBg: 'bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-emerald-950/60 dark:via-slate-900 dark:to-teal-950/50',
    badge: 'bg-emerald-100 text-[#1e8e3e] dark:bg-emerald-900/60 dark:text-emerald-300',
    accent: 'text-[#34A853]',
  },
  {
    border: 'border-[#FBBC05]',
    activeBg: 'bg-gradient-to-br from-amber-50 via-white to-rose-50 dark:from-amber-950/50 dark:via-slate-900 dark:to-rose-950/40',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200',
    accent: 'text-[#EA4335]',
  },
];

export default function App() {
  const canvasRef = useRef(null);
  const today = new Date().toISOString().slice(0, 10);

  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('gsa_certify_theme') === 'dark');
  const [activeMonth, setActiveMonth] = useState('DECEMBER'); // 'NOVEMBER' | 'DECEMBER'
  const [mode, setMode] = useState('INDIVIDUAL'); // 'INDIVIDUAL' | 'BULK'
  const [selectedTplId, setSelectedTplId] = useState(
    CERTIFICATE_TEMPLATES.find((t) => t.month === 'DECEMBER')?.id || CERTIFICATE_TEMPLATES[0].id
  );

  // Individual state
  const [participantName, setParticipantName] = useState('Nitesh Barnwal');

  // Shared Date, Signature & Product Understanding details
  const [issueDate, setIssueDate] = useState(today);
  const [ambassadorName, setAmbassadorName] = useState('Nitesh Barnwal');
  const [signatureFont, setSignatureFont] = useState(SIGNATURE_FONTS[0].id);
  const [eventName, setEventName] = useState('Product Understanding');
  const [collegeName, setCollegeName] = useState('Google Student Ambassador Campus');
  const [initiativeName, setInitiativeName] = useState('Google Student Ambassador');

  // Bulk state
  const [bulkInputTab, setBulkInputTab] = useState('FILE'); // 'FILE' | 'PASTE'
  const [bulkFileName, setBulkFileName] = useState('');
  const [bulkParticipants, setBulkParticipants] = useState([]);
  const [bulkPasteText, setBulkPasteText] = useState(
    'Nitesh Barnwal\nAmit Kumar\nPriya Sharma'
  );
  const [bulkRunning, setBulkRunning] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0 });
  const [bulkError, setBulkError] = useState('');

  const [downloaded, setDownloaded] = useState(false);
  const [counters, setCounters] = useState({ totalVisits: 0, totalGenerated: 0, mode: 'localStorage' });

  const activeTemplate =
    CERTIFICATE_TEMPLATES.find((t) => t.id === selectedTplId) || CERTIFICATE_TEMPLATES[0];

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('gsa_certify_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('gsa_certify_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const unsub = subscribeCounters(setCounters);
    trackVisitOnce();
    return () => unsub?.();
  }, []);

  // Keep pasted list parsed whenever PASTE tab is active
  useEffect(() => {
    if (mode === 'BULK' && bulkInputTab === 'PASTE') {
      setBulkParticipants(parseBulkLinesText(bulkPasteText));
    }
  }, [mode, bulkInputTab, bulkPasteText]);

  const visibleTemplates = CERTIFICATE_TEMPLATES.filter((t) => t.month === activeMonth);

  const handleSelectMonth = (monthKey) => {
    setActiveMonth(monthKey);
    const first = CERTIFICATE_TEMPLATES.find((t) => t.month === monthKey);
    if (first) {
      setSelectedTplId(first.id);
      setEventName(first.eventName);
      setDownloaded(false);
    }
  };

  const handleSelectTemplate = (tpl) => {
    setSelectedTplId(tpl.id);
    setEventName(tpl.eventName);
    setDownloaded(false);
  };

  const commitGeneration = async () => {
    const cleanName = toTitleCase(participantName || 'Nitesh Barnwal');
    setParticipantName(cleanName);
    await recordCertificateGeneration({
      credentialId: `CERT-${Date.now()}`,
      participantName: cleanName,
      ambassadorName: ambassadorName || 'Nitesh Barnwal',
      issueDate,
      eventName: activeTemplate.hasEventAndCollegeFields ? eventName : activeTemplate.eventName,
      awardTitle: activeTemplate.awardTitle,
    });
    setDownloaded(true);
  };

  const handleDownloadPdf = async () => {
    await commitGeneration();
    downloadCanvasPdf(canvasRef.current, participantName);
  };

  const handleDownloadPng = async () => {
    await commitGeneration();
    downloadCanvasPng(canvasRef.current, participantName);
  };

  const handleBulkFileUpload = async (file) => {
    if (!file) return;
    setBulkError('');
    try {
      const list = await parseBulkSpreadsheet(file);
      if (list.length === 0) {
        setBulkError('No participant names found in the uploaded file.');
      }
      setBulkFileName(file.name);
      setBulkParticipants(list);
      setDownloaded(false);
    } catch {
      setBulkError('Could not read file. Please upload a valid .CSV, .XLSX, or .XLS file.');
    }
  };

  const handleDownloadSampleCsv = () => {
    const csv = [
      'Participant Name,College Name',
      'Nitesh Barnwal,Google Student Ambassador Campus',
      'Amit Kumar,National Institute of Technology',
      'Priya Sharma,Indian Institute of Technology',
      'Rohan Verma,BITS Pilani',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gsa-bulk-participants-sample.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  const handleBulkGenerateZip = async (format) => {
    if (bulkParticipants.length === 0 || bulkRunning) return;
    setBulkError('');
    setBulkRunning(true);
    setBulkProgress({ done: 0, total: bulkParticipants.length });
    setDownloaded(false);
    try {
      const count = await generateBulkCertificatesZip({
        participants: bulkParticipants,
        template: activeTemplate,
        issueDate,
        ambassadorName,
        signatureFont,
        defaultEventName: eventName,
        defaultCollegeName: collegeName,
        defaultInitiativeName: initiativeName,
        format,
        onProgress: (done, total) => setBulkProgress({ done, total }),
      });
      await recordBulkGenerationCount(count);
      setDownloaded(true);
    } catch {
      setBulkError('Bulk ZIP generation encountered an error. Please try again.');
    } finally {
      setBulkRunning(false);
    }
  };

  const previewParticipant =
    mode === 'BULK'
      ? bulkParticipants[0]?.participantName || 'Nitesh Barnwal'
      : participantName;
  const previewCollege =
    mode === 'BULK'
      ? bulkParticipants[0]?.collegeName || collegeName
      : collegeName;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50/60 via-white to-emerald-50/50 dark:from-[#070b18] dark:via-[#0b1224] dark:to-[#11182c] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Google 4-Color Material Top Bar */}
      <div className="h-1.5 w-full flex sticky top-0 z-40">
        <div className="flex-1 bg-[#4285F4]" />
        <div className="flex-1 bg-[#EA4335]" />
        <div className="flex-1 bg-[#FBBC05]" />
        <div className="flex-1 bg-[#34A853]" />
      </div>

      {/* Header */}
      <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 sticky top-1.5 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-xs shrink-0">
              <div className="grid grid-cols-2 gap-1 w-5 h-5">
                <span className="rounded-full bg-[#4285F4]" />
                <span className="rounded-full bg-[#EA4335]" />
                <span className="rounded-full bg-[#FBBC05]" />
                <span className="rounded-full bg-[#34A853]" />
              </div>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-[#4285F4] via-[#EA4335] to-[#34A853] bg-clip-text text-transparent leading-tight">
                GSA Certify
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Google Student Ambassador Certificate Generator
              </p>
            </div>
          </div>

          {/* Live Counters + Clickable Dark/White Theme Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-50 via-white to-emerald-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold shadow-2xs">
              <span className="inline-flex items-center gap-1.5 text-[#4285F4]">
                <Eye className="w-3.5 h-3.5" />
                Total Visits: <strong>{counters.totalVisits.toLocaleString()}</strong>
              </span>
              <span className="text-slate-300 dark:text-slate-600">|</span>
              <span className="inline-flex items-center gap-1.5 text-[#34A853]">
                <Award className="w-3.5 h-3.5" />
                Certificates Generated: <strong>{counters.totalGenerated.toLocaleString()}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle Dark and White mode"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs cursor-pointer transition"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#FBBC05]" />
                  <span>White Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#4285F4]" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Month Switcher Icon Pill (November / December) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xs">
            <button
              type="button"
              onClick={() => handleSelectMonth('NOVEMBER')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeMonth === 'NOVEMBER'
                  ? 'bg-[#4285F4] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4" />
              November 2026
            </button>
            <button
              type="button"
              onClick={() => handleSelectMonth('DECEMBER')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeMonth === 'DECEMBER'
                  ? 'bg-gradient-to-r from-[#4285F4] via-[#EA4335] to-[#34A853] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              December 2026
            </button>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {activeMonth === 'DECEMBER'
              ? 'December: Product Understanding & My 2027: Make It Happen Night'
              : 'November: Product Understanding & Game On: Imagine the Impossible'}
          </span>
        </div>

        {/* 3 Certificate Selector Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {visibleTemplates.map((tpl, idx) => {
            const active = tpl.id === selectedTplId;
            const style = THEME_STYLES[idx % THEME_STYLES.length];
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl)}
                className={`text-left p-4 rounded-2xl border-2 transition cursor-pointer ${
                  active
                    ? `${style.border} ${style.activeBg} shadow-lg`
                    : 'border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/70 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider ${style.accent}`}>
                    {tpl.month === 'DECEMBER' ? <Sparkles className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
                    {tpl.awardTitle}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${style.badge}`}>
                    {tpl.badge}
                  </span>
                </div>
                <div className="font-bold text-sm text-slate-900 dark:text-white">{tpl.label}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form Card (Individual + Bulk Switcher) */}
          <div className="lg:col-span-5 bg-white/95 dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-blue-500/5 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#4285F4] to-[#34A853] text-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                Certificate Details
              </h2>
              {downloaded && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#34A853]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved & Counted!
                </span>
              )}
            </div>

            {/* Individual vs Bulk Mode Toggle */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('INDIVIDUAL');
                  setDownloaded(false);
                }}
                className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  mode === 'INDIVIDUAL'
                    ? 'bg-[#4285F4] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                Individual
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('BULK');
                  setDownloaded(false);
                }}
                className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  mode === 'BULK'
                    ? 'bg-gradient-to-r from-[#4285F4] to-[#34A853] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Bulk Generate (ZIP)
              </button>
            </div>

            <div className="space-y-4">
              {mode === 'INDIVIDUAL' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    1. Participant Name
                  </label>
                  <input
                    type="text"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    onBlur={(e) => setParticipantName(toTitleCase(e.target.value))}
                    placeholder="e.g., Amit Kumar"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#4285F4] focus:bg-white dark:focus:bg-slate-800 transition"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Auto-formats to Title Case & auto-scales for long names.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      1. Participants List ({bulkParticipants.length})
                    </span>
                    <div className="flex rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-0.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setBulkInputTab('FILE')}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${
                          bulkInputTab === 'FILE'
                            ? 'bg-[#4285F4] text-white'
                            : 'text-slate-500 dark:text-slate-300'
                        }`}
                      >
                        Upload CSV/Excel
                      </button>
                      <button
                        type="button"
                        onClick={() => setBulkInputTab('PASTE')}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${
                          bulkInputTab === 'PASTE'
                            ? 'bg-[#4285F4] text-white'
                            : 'text-slate-500 dark:text-slate-300'
                        }`}
                      >
                        Paste Names
                      </button>
                    </div>
                  </div>

                  {bulkInputTab === 'FILE' ? (
                    <div className="space-y-2">
                      <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-blue-300 dark:border-blue-800 bg-white dark:bg-slate-900/70 hover:border-[#4285F4] cursor-pointer text-center transition">
                        <UploadCloud className="w-6 h-6 text-[#4285F4] mb-1" />
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {bulkFileName ? `Loaded: ${bulkFileName}` : 'Click to upload .CSV, .XLSX, or .XLS'}
                        </span>
                        <span className="text-[11px] text-slate-400 mt-0.5">
                          Column: "Participant Name" (and optional "College Name")
                        </span>
                        <input
                          type="file"
                          accept=".csv,.xlsx,.xls"
                          className="hidden"
                          onChange={(e) => handleBulkFileUpload(e.target.files?.[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleDownloadSampleCsv}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4285F4] hover:underline cursor-pointer"
                      >
                        <Download className="w-3 h-3" /> Download Sample CSV
                      </button>
                    </div>
                  ) : (
                    <div>
                      <textarea
                        rows={4}
                        value={bulkPasteText}
                        onChange={(e) => setBulkPasteText(e.target.value)}
                        placeholder={'Nitesh Barnwal\nAmit Kumar\nPriya Sharma'}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#4285F4]"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Enter one participant name per line (auto-formatted to Title Case).
                      </p>
                    </div>
                  )}

                  {bulkParticipants.length > 0 && (
                    <div className="max-h-24 overflow-y-auto flex flex-wrap gap-1.5 pt-1">
                      {bulkParticipants.slice(0, 12).map((p, i) => (
                        <span
                          key={`${p.participantName}-${i}`}
                          className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-medium"
                        >
                          {p.participantName}
                        </span>
                      ))}
                      {bulkParticipants.length > 12 && (
                        <span className="px-2 py-0.5 text-[11px] font-semibold text-[#4285F4]">
                          +{bulkParticipants.length - 12} more
                        </span>
                      )}
                    </div>
                  )}

                  {bulkError && <p className="text-xs font-semibold text-[#EA4335]">{bulkError}</p>}
                </div>
              )}

              {/* Input 2: Issue Date */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  2. Issue Date {mode === 'BULK' ? '(Applied to All)' : ''}
                </label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#4285F4] focus:bg-white dark:focus:bg-slate-800 transition"
                />
              </div>

              {/* Input 3: Typed Ambassador Signature + 3 Handwritten Font Styles */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  3. Ambassador Signature (Typed)
                </label>
                <input
                  type="text"
                  value={ambassadorName}
                  onChange={(e) => setAmbassadorName(e.target.value)}
                  placeholder="Nitesh Barnwal"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#4285F4] focus:bg-white dark:focus:bg-slate-800 transition"
                />

                <div className="grid grid-cols-3 gap-2 mt-2.5">
                  {SIGNATURE_FONTS.map((font) => (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => setSignatureFont(font.id)}
                      className={`p-2 rounded-xl border text-center cursor-pointer transition ${
                        signatureFont === font.id
                          ? 'border-[#4285F4] bg-blue-50 dark:bg-blue-950/50 text-[#4285F4]'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      <div style={{ fontFamily: `"${font.id}", cursive` }} className="text-lg leading-tight truncate">
                        {ambassadorName || 'Nitesh'}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {font.id}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Extra fields when Product Understanding template is active */}
              {activeTemplate.hasEventAndCollegeFields && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Workshop / Event
                    </label>
                    <input
                      type="text"
                      value={eventName}
                      onChange={(e) => setEventName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Initiative Name
                    </label>
                    <input
                      type="text"
                      value={initiativeName}
                      onChange={(e) => setInitiativeName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs font-medium"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Default College / Campus Name
                    </label>
                    <input
                      type="text"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs font-medium"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Download Actions */}
            {mode === 'INDIVIDUAL' ? (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#4285F4] to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <FileDown className="w-4 h-4" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#34A853] to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-sm font-semibold shadow-md shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <ImageIcon className="w-4 h-4" />
                  Download PNG
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                {bulkRunning && (
                  <div className="space-y-1.5">
                    <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#4285F4] via-[#FBBC05] to-[#34A853] transition-all duration-150"
                        style={{
                          width: `${bulkProgress.total ? Math.round((bulkProgress.done / bulkProgress.total) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <div className="text-[11px] font-semibold text-center text-slate-500">
                      Generating {bulkProgress.done} / {bulkProgress.total} certificates...
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={bulkRunning || bulkParticipants.length === 0}
                    onClick={() => handleBulkGenerateZip('pdf')}
                    className="py-3 px-3 rounded-xl bg-gradient-to-r from-[#4285F4] to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/25 flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
                  >
                    <FileArchive className="w-4 h-4 shrink-0" />
                    Bulk PDFs (ZIP)
                  </button>
                  <button
                    type="button"
                    disabled={bulkRunning || bulkParticipants.length === 0}
                    onClick={() => handleBulkGenerateZip('png')}
                    className="py-3 px-3 rounded-xl bg-gradient-to-r from-[#34A853] to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-emerald-500/25 flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    Bulk PNGs (ZIP)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Real-Time HTML5 Canvas Preview */}
          <div className="lg:col-span-7 bg-white/95 dark:bg-slate-900/90 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-blue-500/5 p-4 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4285F4]">
                {mode === 'BULK' ? 'Bulk Preview (1st Participant)' : 'Live HTML5 Canvas Preview'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#34A853] text-[11px] font-semibold">
                {activeTemplate.badge}
              </span>
            </div>

            <CertificateCanvas
              template={activeTemplate}
              participantName={previewParticipant}
              issueDate={issueDate}
              ambassadorName={ambassadorName}
              signatureFont={signatureFont}
              eventName={eventName}
              collegeName={previewCollege}
              initiativeName={initiativeName}
              canvasRef={canvasRef}
            />

            <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
              {mode === 'BULK' ? (
                <>
                  Ready to generate <strong>{bulkParticipants.length}</strong> certificates for{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{activeTemplate.label}</strong>
                </>
              ) : (
                <>
                  Previewing certificate for{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {toTitleCase(participantName || 'Nitesh Barnwal')}
                  </strong>{' '}
                  — click Download PDF or PNG when ready.
                </>
              )}
            </p>
          </div>
        </div>
      </main>

      {/* Developer Credit Footer with Clickable LinkedIn & GitHub Logos */}
      <footer className="bg-white/90 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div>
            Built with ❤️ by <strong className="text-slate-900 dark:text-white">Nitesh Barnwal</strong>, Google Student Ambassador
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://www.linkedin.com/in/nitesh-barnwal-0777b4314"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              title="LinkedIn – Nitesh Barnwal"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 text-[#0A66C2] dark:text-blue-400 font-semibold transition"
            >
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>
            <a
              href="https://github.com/Nitesh0986"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              title="GitHub – Nitesh0986"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold transition"
            >
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
