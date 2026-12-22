import { useState } from 'react';
import type { AccountProps, Channel, Region } from '@store/ui/contracts';
import { Dialog } from '@store/ui/components';

export default function Account({ channels, release, ui }: AccountProps) {
  const [show, setShow] = useState(false);
  const regions = Object.keys(channels) as Region[];
  return (
    <>
      <div className="who">
        <i>AP</i>
        <div>
          <b>Ada Park</b>
          <br />
          <small>Developer account</small>
        </div>
      </div>
      <h2>Release channels</h2>
      {regions.map((region) => (
        <div className="chan" data-region={region} key={region}>
          <code>{region}</code>
          <span className={channels[region].toLowerCase()}>{channels[region]}</span>
        </div>
      ))}
      <p>Simulate a release for one remote without rebuilding the host.</p>
      <ui.Button onClick={() => setShow(true)}>Manage channels</ui.Button>
      {show && (
        <Dialog title="Release channel demo" close={() => setShow(false)}>
          <p>
            Production uses v1.4. Canary and Preview use v2.0 in Split mode. Changes only affect
            this page.
          </p>
          {regions.map((region) => (
            <label key={region} className="row">
              {region}
              <select
                className="sort"
                value={channels[region]}
                onChange={(e) => release(region, e.target.value as Channel)}
              >
                <option>Production</option>
                <option>Canary</option>
                <option>Preview</option>
              </select>
            </label>
          ))}
        </Dialog>
      )}
    </>
  );
}

export const deployment = new URL(__webpack_public_path__, document.baseURI).origin;
