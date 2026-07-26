'use client';
import React, { useState } from 'react';
import { Copy, Check, Info } from 'lucide-react';
import { MOCK_CREDENTIALS } from '@/lib/auth';
import type { UseFormSetValue } from 'react-hook-form';
import type { SignInFormValues } from './SignInContent';

interface DemoCredentialsBoxProps {
  setValue: UseFormSetValue<SignInFormValues>;
}

export default function DemoCredentialsBox({ setValue }: DemoCredentialsBoxProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  function handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1800);
    });
  }

  function handleUse(email: string, password: string) {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  }

  return (
    <div className="rounded-lg border border-info/25 bg-info/5 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Info size={14} className="text-info flex-shrink-0" />
        <p className="text-xs font-semibold text-info uppercase tracking-wide">
          Demo Credentials
        </p>
      </div>
      <div className="space-y-2">
        {MOCK_CREDENTIALS.map((cred) => (
          <div
            key={`cred-${cred.role.replace(/\s+/g, '-').toLowerCase()}`}
            className="flex items-center gap-2 bg-muted/50 rounded-md px-3 py-2"
          >
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-primary uppercase tracking-wider mb-0.5">
                {cred.role}
              </p>
              <p className="text-xs text-foreground truncate font-mono">{cred.email}</p>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(cred.email, `email-${cred.role}`)}
                className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
                title={`Copy ${cred.role} email`}
                aria-label={`Copy ${cred.role} email`}
              >
                {copiedField === `email-${cred.role}` ? (
                  <Check size={12} className="text-positive" />
                ) : (
                  <Copy size={12} />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleUse(cred.email, cred.password)}
                className="text-[11px] font-semibold text-primary bg-primary/10 hover:bg-primary/20 px-2.5 py-1 rounded transition-colors"
              >
                Use
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}