import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { jsPDF } from 'jspdf';
import { toTitleCase, buildFileBase } from './certificateConfig';
import { drawCertificateToCanvas, ensureCertificateFontsLoaded, loadImageCached } from './canvasRenderer';

function findKey(keys, patterns) {
  for (const pat of patterns) {
    const match = keys.find((k) => pat.test(String(k).toLowerCase().trim()));
    if (match) return match;
  }
  return null;
}

export function normalizeImportedRows(rawRows = []) {
  if (!Array.isArray(rawRows) || rawRows.length === 0) return [];
  const keys = Object.keys(rawRows[0] || {});
  const nameKey =
    findKey(keys, [/participant.*name/, /student.*name/, /full.*name/, /^name$/]) || keys[0];
  const collegeKey = findKey(keys, [/college/, /campus/, /university/, /school/, /institute/]);
  const eventKey = findKey(keys, [/event/, /workshop/, /session/, /task/]);
  const initiativeKey = findKey(keys, [/initiative/, /program/]);

  return rawRows
    .map((row) => {
      const rawName = String(row[nameKey] ?? '').trim();
      if (!rawName) return null;
      return {
        participantName: toTitleCase(rawName),
        collegeName: collegeKey ? String(row[collegeKey] ?? '').trim() : '',
        eventName: eventKey ? String(row[eventKey] ?? '').trim() : '',
        initiativeName: initiativeKey ? String(row[initiativeKey] ?? '').trim() : '',
      };
    })
    .filter(Boolean);
}

export async function parseBulkSpreadsheet(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) {
    const text = await file.text();
    const parsed = Papa.parse(text, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.trim(),
    });
    return normalizeImportedRows(parsed.data || []);
  }

  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  if (!sheet) return [];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  return normalizeImportedRows(rows);
}

export function parseBulkLinesText(text = '') {
  return String(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      // Support optional "Name, College" comma-separated lines as well as plain names
      const parts = line.split(',').map((p) => p.trim());
      return {
        participantName: toTitleCase(parts[0]),
        collegeName: parts[1] || '',
        eventName: '',
        initiativeName: '',
      };
    });
}

export async function generateBulkCertificatesZip({
  participants,
  template,
  issueDate,
  ambassadorName,
  signatureFont,
  defaultEventName,
  defaultCollegeName,
  defaultInitiativeName,
  format = 'pdf', // 'pdf' | 'png'
  onProgress,
}) {
  await ensureCertificateFontsLoaded();
  await loadImageCached(template.imagePath);

  const canvas = document.createElement('canvas');
  const zip = new JSZip();
  const usedNames = new Map();

  for (let i = 0; i < participants.length; i++) {
    const item = participants[i];
    await drawCertificateToCanvas(canvas, {
      template,
      participantName: item.participantName,
      issueDate,
      ambassadorName,
      signatureFont,
      eventName: item.eventName || defaultEventName,
      collegeName: item.collegeName || defaultCollegeName,
      initiativeName: item.initiativeName || defaultInitiativeName,
    });

    const base = buildFileBase(item.participantName);
    const count = (usedNames.get(base) || 0) + 1;
    usedNames.set(base, count);
    const uniqueBase = count === 1 ? base : `${base}_${count}`;

    if (format === 'png') {
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const base64 = dataUrl.split(',')[1];
      zip.file(`${uniqueBase}.png`, base64, { base64: true });
    } else {
      const imgData = canvas.toDataURL('image/jpeg', 0.94);
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
      const pdfArrayBuf = pdf.output('arraybuffer');
      zip.file(`${uniqueBase}.pdf`, pdfArrayBuf);
    }

    onProgress?.(i + 1, participants.length);
    // Yield to browser UI thread so interface stays responsive
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 5 } });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = template.id;
  link.href = url;
  link.download = `GSA_${slug}_${format.toUpperCase()}_Certificates.zip`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  return participants.length;
}
