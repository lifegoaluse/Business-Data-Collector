import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, ExternalLink, Mail, MessageCircle, QrCode, ShieldOff } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/common/StatusBadge';

export const SharedLinksPage: React.FC = () => {
  const { invitations, collectionRequests, revokeInvitation } = useApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrToken, setQrToken] = useState<string | null>(null);

  const getInviteUrl = (token: string) => `${window.location.origin}/invite/${token}`;

  const handleCopy = (id: string, token: string) => {
    navigator.clipboard.writeText(getInviteUrl(token));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Shared Links & Invitations</h1>
        <p className="text-sm text-slate-500">
          Share secure invitation links via WhatsApp, Email, or QR Code, or revoke access anytime.
        </p>
      </div>

      {qrToken && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="flex flex-col items-center rounded-xl bg-white p-6 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-semibold">Scan to Open Form</h3>
            <div className="rounded-lg bg-white p-3">
              <QRCodeSVG value={getInviteUrl(qrToken)} size={200} />
            </div>
            <p className="mt-3 max-w-xs break-all text-center text-xs text-slate-500">
              {getInviteUrl(qrToken)}
            </p>
            <button
              onClick={() => setQrToken(null)}
              className="mt-4 rounded-lg bg-blue-700 px-4 py-1.5 text-xs font-medium text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {invitations.map((inv) => {
          const req = collectionRequests.find((r) => r.id === inv.collectionRequestId);
          const token = inv.rawToken || inv.id;
          const url = getInviteUrl(token);
          const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
            `Please complete the form "${req?.title || 'Business Data Collection'}": ${url}`
          )}`;
          const mailtoUrl = `mailto:${inv.respondentEmail || ''}?subject=${encodeURIComponent(
            req?.title || 'Data Collection Request'
          )}&body=${encodeURIComponent(`Please complete the form here: ${url}`)}`;

          return (
            <div
              key={inv.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row md:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {req?.title || 'Collection Invitation'}
                  </span>
                  <StatusBadge status={inv.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Respondent: {inv.respondentName || inv.respondentEmail || 'Any'} • Token: {token.slice(0, 12)}...
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleCopy(inv.id, token)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedId === inv.id ? 'Copied!' : 'Copy Link'}
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
                <a
                  href={mailtoUrl}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                >
                  <Mail className="h-3.5 w-3.5" /> Email
                </a>
                <button
                  onClick={() => setQrToken(token)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                >
                  <QrCode className="h-3.5 w-3.5" /> QR
                </button>
                <a
                  href={`/invite/${token}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:border-slate-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Preview
                </a>
                {inv.status !== 'revoked' && (
                  <button
                    onClick={() => revokeInvitation(inv.id)}
                    className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 dark:bg-red-950/50 dark:text-red-300"
                  >
                    <ShieldOff className="h-3.5 w-3.5" /> Revoke
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
