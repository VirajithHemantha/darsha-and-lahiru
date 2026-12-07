import React, { useState } from 'react';
import { Copy, Link as LinkIcon, MessageCircle } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import {
  PREFIXES,
  Prefix,
  WEDDING,
  buildDisplayName,
  buildInviteLink,
  buildInviteMessage,
} from './config';

export function AdminPage() {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<{ displayName: string; link: string; message: string } | null>(null);

  const handleGenerate = (e?: React.FormEvent) => {
    e?.preventDefault();
    const displayName = buildDisplayName(prefix, guestName);
    if (!displayName) return;
    const link = buildInviteLink(displayName);
    setGenerated({ displayName, link, message: buildInviteMessage(displayName, link) });
  };

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers without clipboard API permission
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast.success(label);
  };

  const inputClass =
    'w-full px-4 py-3 rounded-lg border border-brand-beige focus:ring-2 focus:ring-brand-beige-deep focus:border-transparent outline-none transition-all bg-white font-sans';
  const btnBase =
    'flex items-center justify-center gap-2 px-5 py-3 rounded-full font-sans text-xs tracking-[0.15em] uppercase transition-colors disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="min-h-screen bg-brand-ivory py-12 px-4 sm:px-6 font-sans text-stone-800 flex items-center justify-center">
      <Toaster position="top-center" />
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-[0_8px_30px_rgba(176,137,104,0.15)] border border-brand-beige/50 px-6 py-8 sm:px-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-display tracking-wide mb-2">Invitation Link Generator</h2>
          <p className="text-stone-500 text-xs uppercase tracking-[0.2em]">
            {WEDDING.groom.firstName} &amp; {WEDDING.bride.firstName}
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-5">
          <div>
            <label htmlFor="prefix" className="block text-sm font-medium text-stone-700 mb-1">Select Prefix</label>
            <select
              id="prefix"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value as Prefix)}
              className={inputClass}
            >
              {PREFIXES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="guestName" className="block text-sm font-medium text-stone-700 mb-1">Guest Name</label>
            <input
              id="guestName"
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g. Sanjaya"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={!guestName.trim()}
            className={`${btnBase} w-full bg-brand-beige-deep text-white hover:bg-stone-800`}
          >
            <LinkIcon className="w-4 h-4" />
            Generate Link
          </button>
        </form>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <button
            disabled={!generated}
            onClick={() => generated && copy(generated.link, 'Link copied!')}
            className={`${btnBase} border border-brand-beige-deep text-brand-beige-deep hover:bg-brand-beige/20`}
          >
            <Copy className="w-4 h-4" />
            Copy Link Only
          </button>
          <button
            disabled={!generated}
            onClick={() => generated && copy(generated.message, 'Message copied!')}
            className={`${btnBase} bg-stone-800 text-white hover:bg-stone-900`}
          >
            <MessageCircle className="w-4 h-4" />
            Copy Full Message
          </button>
        </div>

        {generated && (
          <div className="mt-8 space-y-4">
            <div className="p-4 bg-brand-ivory rounded-xl border border-brand-beige/50">
              <p className="text-xs uppercase tracking-[0.15em] text-stone-500 mb-2">Generated Link</p>
              <a
                href={generated.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block break-all text-sm text-brand-beige-deep underline"
              >
                {generated.link}
              </a>
            </div>

            <div className="p-4 bg-brand-ivory rounded-xl border border-brand-beige/50">
              <p className="text-xs uppercase tracking-[0.15em] text-stone-500 mb-2">Message Preview</p>
              <pre className="whitespace-pre-wrap break-words font-sans text-sm text-stone-600 leading-relaxed">
                {generated.message}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
