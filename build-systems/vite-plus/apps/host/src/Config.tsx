import { host, remotes } from "../../../federation";
import type { Entries } from "./entries";

export function Config({ entries }: { entries: Entries }) {
  return (
    <>
      <p>
        Vite+ builds five remotes before the host. The host owns navigation, layout, cart state and
        release choices. The apps import shared types, styles and store data from{" "}
        <code>@store/gear</code> at build time.
      </p>
      <h3>{import.meta.env.DEV ? "Local development" : "Zephyr deployments"}</h3>
      <dl className="deployments">
        <div>
          <dt>Host · Vite · {host.name}</dt>
          <dd>
            <a href={location.origin}>{location.origin}</a>
          </dd>
        </div>
        {Object.entries(remotes).map(([region, { name, modules }]) => (
          <div key={name}>
            <dt>
              {region === "design" ? "Design system" : region} · Vite · {name}
            </dt>
            <dd>
              <code>{modules.map((id) => "./" + id).join(" · ")}</code>
              {entries[name] ? <a href={entries[name]}>{entries[name]}</a> : "Entry unavailable"}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
