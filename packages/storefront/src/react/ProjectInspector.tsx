import { useState, useEffect } from 'react';
import type { Region } from './contracts.js';
import { Dialog } from './components.js';

type Project = Region | 'host' | 'design';
type Projects = Record<
  Project,
  {
    name: string;
    owner: string;
    scope: string;
    modules: string;
    url: () => Promise<string>;
  }
>;

function ProjectDetails({
  name,
  projects,
  command,
}: {
  name: Project;
  projects: Projects;
  command: (name: string) => string;
}) {
  const project = projects[name];
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    project.url().then(setUrl, () => setUrl(null));
  }, [project]);
  return (
    <section className="project" data-project={name}>
      <h3>{project.name} · Rspack</h3>
      <p>
        {project.owner} owns apps/{name}.
      </p>
      <p>{project.scope}</p>
      <code>{project.modules}</code>
      <code>{command(project.name)}</code>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer">
          {url.startsWith('https:') ? 'Zephyr deployment' : 'Development server'} ↗ {url}
        </a>
      ) : (
        <span>{url === null ? 'Unavailable' : 'Loading…'}</span>
      )}
    </section>
  );
}

export function ProjectInspector({
  projects,
  first,
  close,
  command,
  description,
}: {
  projects: Projects;
  first: Region | 'host';
  close: () => void;
  command: (name: string) => string;
  description: string;
}) {
  const names = Object.keys(projects) as Project[];
  return (
    <Dialog title="Federation config" close={close}>
      <p>{description}</p>
      <p>
        Split uses v1.4 for Production and v2.0 for Canary and Preview. Manage these demo channels
        under Account.
      </p>
      {[first, ...names.filter(name => name !== first)].map(name => (
        <ProjectDetails projects={projects} command={command} name={name} key={name} />
      ))}
    </Dialog>
  );
}
