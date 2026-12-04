import React, { useEffect } from 'react';
import { drawCertificateToCanvas } from '../utils/canvasRenderer';

export default function CertificateCanvas({
  template,
  participantName,
  issueDate,
  ambassadorName,
  signatureFont,
  eventName,
  collegeName,
  initiativeName,
  canvasRef,
}) {
  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      if (cancelled || !canvasRef?.current || !template) return;
      await drawCertificateToCanvas(canvasRef.current, {
        template,
        participantName,
        issueDate,
        ambassadorName,
        signatureFont,
        eventName,
        collegeName,
        initiativeName,
      });
    };
    render();
    return () => {
      cancelled = true;
    };
  }, [
    template,
    participantName,
    issueDate,
    ambassadorName,
    signatureFont,
    eventName,
    collegeName,
    initiativeName,
    canvasRef,
  ]);

  return (
    <canvas
      ref={canvasRef}
      style={{ aspectRatio: `${template.width} / ${template.height}` }}
      className="w-full h-auto rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 bg-white block"
    />
  );
}
