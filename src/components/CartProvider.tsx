"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const KEY = "lienzo:cart:v1";

type CartState = { slugs: string[]; kids: number };

type Ctx = CartState & {
  ready: boolean;
  has: (slug: string) => boolean;
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  setSlugs: (slugs: string[]) => void;
  setKids: (n: number) => void;
  clear: () => void;
};

const CartContext = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CartState>({ slugs: [], kids: 1 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        setState({
          slugs: Array.isArray(p.slugs) ? p.slugs : [],
          kids: Number(p.kids) >= 1 ? Math.min(6, Number(p.kids)) : 1,
        });
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const has = useCallback((slug: string) => state.slugs.includes(slug), [state.slugs]);

  const toggle = useCallback((slug: string) => {
    setState((s) => ({
      ...s,
      slugs: s.slugs.includes(slug)
        ? s.slugs.filter((x) => x !== slug)
        : [...s.slugs, slug],
    }));
  }, []);

  const remove = useCallback((slug: string) => {
    setState((s) => ({ ...s, slugs: s.slugs.filter((x) => x !== slug) }));
  }, []);

  const setSlugs = useCallback((slugs: string[]) => {
    setState((s) => ({ ...s, slugs }));
  }, []);

  const setKids = useCallback((n: number) => {
    setState((s) => ({ ...s, kids: Math.max(1, Math.min(6, n)) }));
  }, []);

  const clear = useCallback(() => setState({ slugs: [], kids: 1 }), []);

  const value = useMemo(
    () => ({ ...state, ready, has, toggle, remove, setSlugs, setKids, clear }),
    [state, ready, has, toggle, remove, setSlugs, setKids, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
