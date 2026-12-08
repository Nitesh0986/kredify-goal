import { jsPDF } from 'jspdf';

// Easy-to-replace pre-loaded certificate template configurations
export const CERTIFICATE_TEMPLATES = [
  // ===================== NOVEMBER 2026 =====================
  {
    id: 'product-understanding',
    month: 'NOVEMBER',
    label: 'November Task 3: Product Understanding',
    badge: 'Participation Only',
    eventName: 'Product Understanding',
    awardTitle: 'Certificate of Participation',
    imagePath: '/templates/product-understanding-participation.jpg',
    width: 1024,
    height: 738,
    hasEventAndCollegeFields: true,
    coords: {
      name: { x: 512, y: 306, maxWidth: 530, baseSize: 34, color: '#202124' },
      event: { x: 480, y: 392, maxWidth: 380, baseSize: 19, color: '#1a73e8' },
      college: { x: 788, y: 438, maxWidth: 270, baseSize: 17, color: '#202124' },
      date: { x: 235, y: 624, maxWidth: 190, baseSize: 15, color: '#202124' },
      initiative: { x: 512, y: 624, maxWidth: 190, baseSize: 15, color: '#202124' },
      signature: { x: 789, y: 616, maxWidth: 195, baseSize: 34, color: '#1a73e8' },
      qr: { x: 916, y: 618, size: 70 },
      credentialId: { x: 38, y: 696 },
    },
  },
  {
    id: 'game-on-participation',
    month: 'NOVEMBER',
    label: 'November Task 1: Game On Gemini (Participation)',
    badge: 'Participation',
    eventName: 'Game On: Imagine the Impossible',
    awardTitle: 'Certificate of Participation',
    imagePath: '/templates/game-on-participation.jpg',
    width: 1024,
    height: 738,
    hasEventAndCollegeFields: false,
    coords: {
      name: { x: 512, y: 366, maxWidth: 560, baseSize: 36, color: '#202124' },
      date: { x: 189, y: 612, maxWidth: 145, baseSize: 14, color: '#202124' },
      signature: { x: 835, y: 604, maxWidth: 160, baseSize: 32, color: '#1a73e8' },
      qr: { x: 916, y: 618, size: 70 },
      credentialId: { x: 38, y: 696 },
    },
  },
  {
    id: 'game-on-winner',
    month: 'NOVEMBER',
    label: 'November Task 1: Top Game Creator (Winner)',
    badge: 'Winner',
    eventName: 'Game On: Imagine the Impossible',
    awardTitle: 'Top Game Creator – Winner',
    imagePath: '/templates/game-on-winner.jpg',
    width: 1024,
    height: 738,
    hasEventAndCollegeFields: false,
    coords: {
      name: { x: 512, y: 366, maxWidth: 560, baseSize: 36, color: '#202124' },
      date: { x: 189, y: 612, maxWidth: 145, baseSize: 14, color: '#202124' },
      signature: { x: 835, y: 604, maxWidth: 160, baseSize: 32, color: '#1a73e8' },
      qr: { x: 916, y: 618, size: 70 },
      credentialId: { x: 38, y: 696 },
    },
  },

  // ===================== DECEMBER 2026 =====================
  {
    id: 'dec-product-understanding',
    month: 'DECEMBER',
    label: 'December Task 3: Product Understanding',
    badge: 'Participation Only',
    eventName: 'Product Understanding',
    awardTitle: 'Certificate of Participation',
    imagePath: '/templates/product-understanding-participation.jpg',
    width: 1024,
    height: 738,
    hasEventAndCollegeFields: true,
    coords: {
      name: { x: 512, y: 306, maxWidth: 530, baseSize: 34, color: '#202124' },
      event: { x: 480, y: 392, maxWidth: 380, baseSize: 19, color: '#1a73e8' },
      college: { x: 788, y: 438, maxWidth: 270, baseSize: 17, color: '#202124' },
      date: { x: 235, y: 624, maxWidth: 190, baseSize: 15, color: '#202124' },
      initiative: { x: 512, y: 624, maxWidth: 190, baseSize: 15, color: '#202124' },
      signature: { x: 789, y: 616, maxWidth: 195, baseSize: 34, color: '#1a73e8' },
      qr: { x: 916, y: 618, size: 70 },
      credentialId: { x: 38, y: 696 },
    },
  },
  {
    id: 'dec-my2027-participation',
    month: 'DECEMBER',
    label: 'December Task 1: My 2027 Make It Happen Night (Participation)',
    badge: 'Product Trial',
    eventName: 'My 2027: Make It Happen Night',
    awardTitle: 'Certificate of Participation',
    imagePath: '/templates/december-my2027-participation.jpg',
    width: 1024,
    height: 738,
    hasEventAndCollegeFields: false,
    coords: {
      name: { x: 512, y: 368, maxWidth: 560, baseSize: 36, color: '#202124' },
      date: { x: 189, y: 610, maxWidth: 145, baseSize: 14, color: '#202124' },
      signature: { x: 836, y: 604, maxWidth: 160, baseSize: 32, color: '#1a73e8' },
      qr: { x: 916, y: 618, size: 70 },
      credentialId: { x: 38, y: 696 },
    },
  },
  {
    id: 'dec-my2027-winner',
    month: 'DECEMBER',
    label: 'December Task 1: My 2027 Make It Happen Night (Top Prompt Creator)',
    badge: 'Top Prompt Creator',
    eventName: 'My 2027: Make It Happen Night',
    awardTitle: 'Top Prompt / Game Creator',
    imagePath: '/templates/december-my2027-winner.jpg',
    width: 1024,
    height: 738,
    hasEventAndCollegeFields: false,
    coords: {
      name: { x: 512, y: 368, maxWidth: 560, baseSize: 36, color: '#202124' },
      date: { x: 189, y: 610, maxWidth: 145, baseSize: 14, color: '#202124' },
      signature: { x: 836, y: 604, maxWidth: 160, baseSize: 32, color: '#1a73e8' },
      qr: { x: 916, y: 618, size: 70 },
      credentialId: { x: 38, y: 696 },
    },
  },
];

export const SIGNATURE_FONTS = [
  { id: 'Great Vibes', label: 'Great Vibes (Classic Flowing)' },
  { id: 'Alex Brush', label: 'Alex Brush (Crisp Executive)' },
  { id: 'Dancing Script', label: 'Dancing Script (Modern Cursive)' },
];

export function toTitleCase(str = '') {
  return String(str)
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

export function formatReadableDate(dateStr) {
  if (!dateStr) {
    return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function generateCredentialId() {
  const year = new Date().getFullYear();
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `GSA-${year}-${digits}`;
}

export function buildVerifyUrl({ credentialId, participantName, ambassadorName, issueDate, eventName, awardTitle }) {
  const params = new URLSearchParams({
    verify: credentialId,
    name: participantName,
    ambassador: ambassadorName,
    date: issueDate,
    event: eventName,
    award: awardTitle,
  });
  return `${window.location.origin}/?${params.toString()}`;
}

export function buildFileBase(participantName = 'Participant') {
  const clean = String(participantName || 'Participant')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${clean || 'Participant'}_GSA_Certificate`;
}

export function downloadCanvasPng(canvas, participantName) {
  const link = document.createElement('a');
  link.download = `${buildFileBase(participantName)}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

export function downloadCanvasPdf(canvas, participantName) {
  const imgData = canvas.toDataURL('image/jpeg', 0.96);
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [canvas.width, canvas.height],
  });
  pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
  pdf.save(`${buildFileBase(participantName)}.pdf`);
}

export function buildLinkedInAddUrl({ template, issueDate, credentialId, verifyUrl }) {
  const d = issueDate ? new Date(`${issueDate}T00:00:00`) : new Date();
  const year = Number.isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
  const month = Number.isNaN(d.getTime()) ? new Date().getMonth() + 1 : d.getMonth() + 1;

  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: `${template.eventName} – ${template.awardTitle}`,
    organizationName: 'Google Student Ambassador Program',
    issueYear: String(year),
    issueMonth: String(month),
    certUrl: verifyUrl,
    certId: credentialId,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

export function buildLinkedInPost({ participantName, template }) {
  if (template.id === 'game-on-winner') {
    return `Excited to share that ${participantName} won Top Game Creator in "Game On: Imagine the Impossible" under the Google Student Ambassador Program 2026!\n\nCreated an original game concept using Gemini and Nano Banana.\n\n#GoogleStudentAmbassador #Gemini #NanoBanana #GameOn #GoogleAI`;
  }
  if (template.id === 'game-on-participation') {
    return `Happy to share my Certificate of Participation for "Game On: Imagine the Impossible" organized under the Google Student Ambassador Program 2026!\n\nExplored Gemini and Nano Banana to bring a new game world to life.\n\n#GoogleStudentAmbassador #Gemini #NanoBanana #GameOn`;
  }
  return `Thrilled to share that ${participantName} participated in "${template.eventName}" under the Google Student Ambassador Program 2026!\n\nGrateful for the hands-on learning and community collaboration.\n\n#GoogleStudentAmbassador #ProductUnderstanding #GoogleDevelopers`;
}
