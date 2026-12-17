import Link from "next/link";
import type { SectionKey } from "@/lib/content/schema";
import type { PublicView } from "@/lib/site";
import { Chips, ExternalLink, Prose, Section, StatusBadge } from "./ui";

const linkClass = "underline decoration-border underline-offset-4 transition-colors hover:decoration-accent";

export function HomeView({ view, basePath }: { view: PublicView; basePath: string }) {
  const render: Record<SectionKey, () => React.ReactNode> = {
    hero: () => <Hero key="hero" view={view} />,
    projects: () => <Projects key="projects" view={view} basePath={basePath} />,
    skills: () => <Skills key="skills" view={view} />,
    achievements: () => <Achievements key="achievements" view={view} />,
    clubs: () => <Clubs key="clubs" view={view} />,
    beyond: () => <Beyond key="beyond" view={view} />,
    contact: () => <Contact key="contact" view={view} />,
  };
  return <>{view.sections.map((key) => render[key]())}</>;
}

function Hero({ view }: { view: PublicView }) {
  const { profile } = view;
  return (
    <section id="hero" aria-labelledby="hero-title" className="pb-14 pt-16 sm:pb-16 sm:pt-24">
      {profile.location && <p className="text-sm text-muted">{profile.location}</p>}
      <h1 id="hero-title" className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        {profile.name}
      </h1>
      {profile.tagline && <p className="mt-4 max-w-2xl text-xl leading-snug sm:text-2xl">{profile.tagline}</p>}
      {profile.about && <Prose text={profile.about} className="mt-5 max-w-2xl text-muted" />}
      {profile.education && <p className="mt-4 max-w-2xl text-sm text-muted">{profile.education}</p>}
      {view.heroButtons.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-3">
          {view.heroButtons.map((button, i) => (
            <ExternalLink
              key={`${button.href}-${i}`}
              href={button.href}
              className={
                i === 0
                  ? "inline-flex h-10 items-center rounded-card bg-accent px-5 text-sm font-medium text-on-accent transition-opacity hover:opacity-90"
                  : "inline-flex h-10 items-center rounded-card border border-border px-5 text-sm font-medium transition-colors hover:border-fg"
              }
            >
              {button.label}
            </ExternalLink>
          ))}
        </div>
      )}
      {view.currently && (
        <p className="mt-10 flex items-baseline gap-2 text-sm text-muted">
          <span aria-hidden="true" className="inline-block size-2 shrink-0 translate-y-[-1px] rounded-full bg-accent" />
          <span>
            <span className="font-medium text-fg">Currently:</span> {view.currently}
          </span>
        </p>
      )}
    </section>
  );
}

function Projects({ view, basePath }: { view: PublicView; basePath: string }) {
  const href = (slug: string) => `${basePath}/projects/${slug}`;
  return (
    <Section id="projects" title="Projects">
      {view.featured.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {view.featured.map((project) => (
            <li key={project.id}>
              <article className="relative flex h-full flex-col rounded-card border border-border p-5 transition-colors hover:border-muted focus-within:border-muted">
                {project.context && <p className="text-xs text-muted">{project.context}</p>}
                <h3 className="mt-1 font-display text-lg font-semibold leading-snug">
                  <Link href={href(project.slug)} className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none">
                    {project.title}
                  </Link>
                </h3>
                {project.summary && <p className="mt-2 text-sm leading-relaxed text-muted">{project.summary}</p>}
                <div className="mt-auto space-y-3 pt-4">
                  <Chips items={project.stack.slice(0, 6)} label={`${project.title} stack`} />
                  <div className="flex items-center justify-between text-xs">
                    <StatusBadge status={project.status} />
                    <span aria-hidden="true" className="text-accent">
                      Details →
                    </span>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
      {view.otherProjects.length > 0 && (
        <div className={view.featured.length > 0 ? "mt-10" : ""}>
          {view.featured.length > 0 && <h3 className="text-sm font-medium text-muted">More projects</h3>}
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {view.otherProjects.map((project) => (
              <li key={project.id}>
                <Link
                  href={href(project.slug)}
                  className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <span className="font-medium group-hover:text-accent">{project.title}</span>
                  <span className="text-sm text-muted sm:text-right">{project.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}

function Skills({ view }: { view: PublicView }) {
  return (
    <Section id="skills" title="Skills">
      <dl className="space-y-5">
        {view.skills.map((group) => (
          <div key={group.id} className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:gap-6">
            <dt className="text-sm font-medium">{group.name}</dt>
            <dd>
              <Chips items={group.items} label={group.name} />
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function Achievements({ view }: { view: PublicView }) {
  return (
    <Section id="achievements" title="Achievements">
      <ol className="ml-1 border-l border-border">
        {view.achievements.map((item) => (
          <li key={item.id} className="relative pb-7 pl-6 last:pb-0">
            <span aria-hidden="true" className="absolute -left-[5px] top-1.5 size-[9px] rounded-full border-2 border-bg bg-accent" />
            {item.when && <p className="text-xs font-medium uppercase tracking-wide text-muted">{item.when}</p>}
            <p className="mt-0.5 font-medium">{item.title}</p>
            {item.detail && <p className="mt-0.5 text-sm text-muted">{item.detail}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Clubs({ view }: { view: PublicView }) {
  return (
    <Section id="clubs" title="Clubs and leadership">
      <ul className="space-y-6">
        {view.clubs.map((club) => (
          <li key={club.id}>
            <p className="font-medium">{club.role}</p>
            {(club.org || club.period) && (
              <p className="text-sm text-muted">{[club.org, club.period].filter(Boolean).join(" · ")}</p>
            )}
            {club.detail && <Prose text={club.detail} className="mt-2 text-sm text-muted" />}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-border p-5">
      <h3 className="text-xs font-medium uppercase tracking-wide text-muted">{title}</h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Beyond({ view }: { view: PublicView }) {
  return (
    <Section id="beyond" title="Beyond code">
      <div className="grid gap-4 sm:grid-cols-2">
        {view.ventures.map((venture) => (
          <Card key={venture.id} title="Entrepreneurship">
            <p className="font-medium">{[venture.role, venture.org].filter(Boolean).join(", ")}</p>
            {venture.period && <p className="text-sm text-muted">{venture.period}</p>}
            {venture.detail && <Prose text={venture.detail} className="mt-2 text-sm text-muted" />}
          </Card>
        ))}
        {view.sports.length > 0 && (
          <Card title="Sports">
            <ul className="space-y-1.5">
              {view.sports.map((sport) => (
                <li key={sport.id}>
                  {sport.title}
                  {sport.detail && <span className="text-sm text-muted"> · {sport.detail}</span>}
                </li>
              ))}
            </ul>
          </Card>
        )}
        {view.hobbies.length > 0 && (
          <Card title="Hobbies and passions">
            <ul className="space-y-1.5">
              {view.hobbies.map((hobby) => (
                <li key={hobby.id}>
                  {hobby.title}
                  {hobby.detail && <span className="text-sm text-muted"> · {hobby.detail}</span>}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </Section>
  );
}

function Contact({ view }: { view: PublicView }) {
  const { profile } = view;
  return (
    <Section id="contact" title="Contact">
      {profile.email && (
        <p>
          <span className="text-muted">Email: </span>
          <a href={`mailto:${profile.email}`} className={`text-lg font-medium ${linkClass}`}>
            {profile.email}
          </a>
        </p>
      )}
      {profile.links.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
          {profile.links.map((link) => (
            <li key={link.url}>
              <ExternalLink href={link.url} className={linkClass}>
                {link.label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
