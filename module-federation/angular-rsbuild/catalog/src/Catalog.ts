export { Catalog } from 'zephyr-examples-storefront/angular';
export { entry } from '../../shared/entry';

export function focusSearch(region: HTMLElement) {
  region.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
}
