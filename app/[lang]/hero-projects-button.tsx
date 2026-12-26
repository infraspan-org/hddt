'use client';

import { Box, Button } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { LuArrowDown } from 'react-icons/lu';

// The arrow bounces until the visitor scrolls or clicks the button
export function HeroProjectsButton({ label }: { label: string }) {
  const [bouncing, setBouncing] = useState(true);

  useEffect(() => {
    const stop = () => setBouncing(false);
    if (window.scrollY > 10) return stop();
    window.addEventListener('scroll', stop, { once: true, passive: true });
    return () => window.removeEventListener('scroll', stop);
  }, []);

  return (
    <Button asChild colorPalette="secondary" size="2xl" order={{ base: '2', sm: '1' }}>
      <a href="#projects" onClick={() => setBouncing(false)}>
        <Box
          as="span"
          display="inline-flex"
          animation={bouncing ? 'bounce 1.6s infinite' : 'none'}
          _motionReduce={{ animation: 'none' }}
        >
          <LuArrowDown />
        </Box>
        {label}
      </a>
    </Button>
  );
}
