import { resolveEntries } from "./entries";

async function start() {
  const entries = await resolveEntries();
  const { render } = await import("./bootstrap");
  render(entries);
}
void start();
