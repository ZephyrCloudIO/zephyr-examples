import type { Origins, RemoteName } from '../../shared/remotes';
import type { Cohort } from './rollout';

/** Id of the `<script type="application/json">` that hands server props to the browser. */
export const RENDER_INFO_ID = '__render_info__';

/**
 * Everything the server knew while rendering. The browser hydrates with the exact
 * same object, otherwise React would see different markup and throw away the SSR
 * output.
 */
export interface RenderInfo {
  /** Where the HTML was produced, e.g. "Fastify on Node.js v24.11.0". */
  runtime: string;
  hostOrigin: string;
  origins: Origins;
  unavailable: RemoteName[];
  /** A remote failed between server render and browser startup. */
  clientFallback?: boolean;
  /** Null when the server could not load either build. */
  cohort: Cohort | null;
  /** How that build was chosen: "pinned build" or a Zephyr selector. */
  release: string;
  /**
   * Immutable Zephyr origin of the product card build on this page. The browser
   * loads this exact build, so it renders the same markup the server did. Null
   * when the server could not load the remote.
   */
  remoteOrigin: string | null;
  bucket: number;
  percent: number;
  preview: boolean;
}
