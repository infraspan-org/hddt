'use client';

import { Button, type ButtonProps } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { LuClipboard, LuClipboardCheck } from 'react-icons/lu';
import { toaster } from './toaster';

type Props = ButtonProps & { labels: { button: string; success: string; error: string } };

const COPIED_MS = 2000;

// Copies the current page's address
export function CopyLinkButton({ labels, ...props }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toaster.create({ type: 'success', title: labels.success });
    } catch {
      // Not allowed, e.g. an insecure page or a denied permission
      toaster.create({ type: 'error', title: labels.error });
    }
  };

  return (
    <Button size="xs" variant={{ base: 'subtle', _dark: 'outline' }} onClick={copy} {...props}>
      {copied ? <LuClipboardCheck /> : <LuClipboard />}
      {labels.button}
    </Button>
  );
}
