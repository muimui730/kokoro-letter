import { useEffect, useState } from 'react';

export function useVisualViewportOffset(): number {
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) {
      return;
    }
    const vv = window.visualViewport;

    const update = (): void => {
      const delta = window.innerHeight - vv.height - vv.offsetTop;
      setKeyboardOffset(delta > 40 ? Math.round(delta) : 0);
    };

    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);

  return keyboardOffset;
}
