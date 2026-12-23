import type { ReactNode } from 'react';
import { SearchIcon } from './components.js';
import { modes, type DesignMode } from '../state.js';

export function StoreLogo({ src }: { src: string }) {
  return (
    <a className="logo" href="#top">
      <span><img src={src} alt="" /></span>
      Zephyr Store
    </a>
  );
}

export interface StoreToolbarProps {
  logo: ReactNode;
  count: number;
  inspect: boolean;
  onInspect: (enabled: boolean) => void;
  mode: DesignMode;
  onMode: (mode: DesignMode) => void;
  disabled?: boolean;
  onConfig: () => void;
  navigation?: ReactNode;
  cartLink?: (content: ReactNode) => ReactNode;
  onSearch?: () => void;
}

function focusSearch() {
  document.querySelector<HTMLInputElement>('#products input')?.focus();
}

export function StoreToolbar({
  logo, count, inspect, onInspect, mode, onMode, disabled, onConfig,
  navigation, cartLink, onSearch = focusSearch,
}: StoreToolbarProps) {
  const cart = (
    <>
      <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
      </svg>
      Cart <span className="count" aria-live="polite">{count}</span>
    </>
  );
  return (
    <>
      <div className="top">
        {logo}
        <nav aria-label="Main">
          {navigation ?? (
            <>
              <a href="#products">Shop</a>
              <a href="#campaign">Lookbook</a>
              <a href="#account">Account</a>
            </>
          )}
        </nav>
        <button type="button" className="pill find" onClick={onSearch}>
          <SearchIcon /> Search gear
        </button>
        {cartLink ? cartLink(cart) : <a className="pill" href="#cart">{cart}</a>}
        <button type="button" className="pill switch" aria-pressed={inspect} onClick={() => onInspect(!inspect)}>
          Boundaries <i />
        </button>
        <div className="pill ds" role="group" aria-label="Design system version">
          DS
          {(Object.keys(modes) as DesignMode[]).map(value => (
            <button type="button" key={value} disabled={disabled} data-set={value}
              aria-pressed={mode === value} onClick={() => onMode(value)}>
              {modes[value]}
            </button>
          ))}
        </div>
        <button type="button" className="pill" onClick={onConfig}>Inspect Config</button>
      </div>
      <div className="inspectbar">
        <b>Boundary Inspector on</b>
        {['host', 'catalog', 'product', 'checkout', 'account'].map(name => (
          <span key={name} data-region={name}>{name}</span>
        ))}
      </div>
    </>
  );
}
