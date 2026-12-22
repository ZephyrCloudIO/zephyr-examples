import { registerPlugins } from "@module-federation/runtime";
import { localEntry, remotes } from "../../../federation";

type Dependency = { application_uid: string; remote_entry_url: string };
export type Entries = Record<string, string>;

export async function resolveEntries(): Promise<Entries> {
  let dependencies: Record<string, Dependency> = {};
  try {
    const response = await fetch("/zephyr-manifest.json");
    if (response.ok) dependencies = (await response.json()).dependencies ?? {};
  } catch (error) {
    console.warn("Could not read the Zephyr manifest.", error);
  }

  const entries: Entries = {};
  for (const { name, port } of Object.values(remotes)) {
    const dependency = dependencies[name];
    if (import.meta.env.DEV) {
      entries[name] = localEntry(port);
      if (dependency) sessionStorage.setItem(dependency.application_uid, entries[name]);
    } else if (dependency) {
      entries[name] = dependency.remote_entry_url;
    }
  }

  // Zephyr 1.11.1 resolves the first lazy remote. Apply the same manifest to later registrations.
  registerPlugins([
    {
      name: "vite-plus-zephyr-entries",
      beforeRegisterRemote(args) {
        const { remote } = args;
        const entry = entries[remote.alias ?? remote.name];
        if (entry && "entry" in remote) remote.entry = entry;
        return args;
      },
    },
  ]);
  return entries;
}
