import { host, remotes } from "../../../federation";
import { getInstance } from "@module-federation/runtime";

export function Config() {
  const entries = Object.fromEntries(
    (getInstance()?.options.remotes ?? []).map((remote) => [
      remote.name,
      "entry" in remote ? remote.entry : undefined,
    ]),
  );
  return (
    <>
      <p>
        Vite+ builds five remotes before the host. The host owns navigation, layout, cart state and
        release choices. The apps import views, data and controls from{" "}
        <code>zephyr-examples-storefront</code>. The <code>@store/gear</code> workspace supplies
        local styles and standalone rendering.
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
