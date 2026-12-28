import { useEffect, useState } from 'react';

// Whole rows per batch: 2 on mobile (1 column), 4 on tablet (2 columns), 6 on desktop (3 columns)
export function useBatchSize() {
  const [batch, setBatch] = useState(2);
  useEffect(() => {
    const tablet = window.matchMedia('(min-width: 30em)');
    const desktop = window.matchMedia('(min-width: 48em)');
    const update = () => setBatch(desktop.matches ? 6 : tablet.matches ? 4 : 2);
    update();
    tablet.addEventListener('change', update);
    desktop.addEventListener('change', update);
    return () => {
      tablet.removeEventListener('change', update);
      desktop.removeEventListener('change', update);
    };
  }, []);
  return batch;
}
