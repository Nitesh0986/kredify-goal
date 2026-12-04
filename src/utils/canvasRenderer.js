import { formatReadableDate } from './certificateConfig';

const imageCache = new Map();

export function loadImageCached(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return Promise.resolve(imageCache.get(src));
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function ensureCertificateFontsLoaded() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('700 32px "Google Sans"'),
      document.fonts.load('400 34px "Great Vibes"'),
      document.fonts.load('400 34px "Alex Brush"'),
      document.fonts.load('700 32px "Dancing Script"'),
    ]);
  } catch {
    // fallback fonts available
  }
}

function drawFittedText(
  ctx,
  text,
  { x, y, maxWidth, baseSize, fontFamily, fontWeight = 'bold', color = '#202124' }
) {
  let size = baseSize;
  ctx.font = `${fontWeight} ${size}px "${fontFamily}", "Google Sans", sans-serif`;
  while (size > 11 && ctx.measureText(text).width > maxWidth) {
    size -= 1;
    ctx.font = `${fontWeight} ${size}px "${fontFamily}", "Google Sans", sans-serif`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export async function drawCertificateToCanvas(
  canvas,
  {
    template,
    participantName,
    issueDate,
    ambassadorName,
    signatureFont,
    eventName,
    collegeName,
    initiativeName,
  }
) {
  if (!canvas || !template) return;

  await ensureCertificateFontsLoaded();
  const bgImg = await loadImageCached(template.imagePath);

  const ctx = canvas.getContext('2d');
  const dpr = 2;
  canvas.width = template.width * dpr;
  canvas.height = template.height * dpr;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, template.width, template.height);

  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, template.width, template.height);
  }

  const c = template.coords;
  const displayName = (participantName || 'Nitesh Barnwal').trim();
  const displayDate = formatReadableDate(issueDate);
  const displaySig = (ambassadorName || 'Nitesh Barnwal').trim();

  drawFittedText(ctx, displayName, {
    ...c.name,
    fontFamily: 'Google Sans',
  });

  if (template.hasEventAndCollegeFields) {
    if (c.event) {
      drawFittedText(ctx, eventName || 'Product Understanding', {
        ...c.event,
        fontFamily: 'Google Sans',
      });
    }
    if (c.college) {
      drawFittedText(ctx, collegeName || 'Google Student Ambassador Campus', {
        ...c.college,
        fontFamily: 'Google Sans',
      });
    }
    if (c.initiative) {
      drawFittedText(ctx, initiativeName || 'Google Student Ambassador', {
        ...c.initiative,
        fontFamily: 'Google Sans',
      });
    }
  }

  drawFittedText(ctx, displayDate, {
    ...c.date,
    fontFamily: 'Google Sans',
  });

  drawFittedText(ctx, displaySig, {
    ...c.signature,
    fontFamily: signatureFont || 'Great Vibes',
    fontWeight: signatureFont === 'Dancing Script' ? '700' : '400',
  });

  ctx.restore();
}
