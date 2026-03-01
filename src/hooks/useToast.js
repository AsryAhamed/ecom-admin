import { useState, useCallback } from 'react';

let id = 0;
export function useToast() {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, type = 'success') => {
    const tid = ++id;
    setToasts(p => [...p, { id: tid, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== tid)), 3500);
  }, []);
  const dismiss = useCallback((tid) => setToasts(p => p.filter(t => t.id !== tid)), []);
  return { toasts, toast, dismiss };
}
