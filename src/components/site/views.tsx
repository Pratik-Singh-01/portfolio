import Link from "next/link";
import { hackathonHasPage, hackathonSlug, type Content, type Hackathon, type Project, type Snippet } from "@/lib/content/schema";
import { projectLinks, publicView, type PublicView } from "@/lib/site";
import {
  CopyEmail,
  Counter,
  FlipCard,
  Gallery,
  HighlightProvider,
  ProjectCard,
  Rotator,
  SkillChips,
  TimelineItem,
  type CardProject,
} from "./interactive";
import { Reveal } from "./reveal";
import { ArrowLink, Chips, ExternalLink, Prose, Section } from "./ui";

export const card = (p: Project): CardProject => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  context: p.context,
  summary: p.summary,
  stack: p.stack,
  tags: p.tags,
  status: p.status,
});

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------

export function HomeView({ content, basePath }: { content: Content; basePath: string }) {
  const view = publicView(content);
  const sections: Record<string, () => React.ReactNode> = {
    hero: () => <Hero key="hero" view={view} />,
    stats: () => <Stats key="stats" view={view} />,
    projects: () => <FeaturedProjects key="projects" view={view} basePath={basePath} />,
    hackathons: () => <Hackathons key="hackathons" view={view} basePath={basePath} />,
    skills: () => <Skills key="skills" view={view} />,
    achievements: () => <JourneyPreview key="achievements" view={view} basePath={basePath} />,
    clubs: () => <Clubs key="clubs" view={view} />,
    beyond: () => <Beyond key="beyond" view={view} />,
    contact: () => (
      <Section key="contact" id="contact" eyebrow="Get in touch" title="Contact">
        <Reveal>
          <ContactBlock view={view} />
        </Reveal>
      </Section>
    ),
  };
  return <HighlightProvider>{view.sections.map((key) => sections[key]())}</HighlightProvider>;
}

function Hero({ view }: { view: PublicView }) {
  const { profile } = view;
  const firstName = profile.name.split(/\s+/)[0];
  return (
    <section id="hero" aria-labelledby="hero-title" className="relative pb-12 pt-16 sm:pb-16 sm:pt-24">
      {/* Decorative accent glow (static). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-16 -z-10 size-96 sm:size-[34rem]"
        style={{ background: "radial-gradient(closest-side, var(--accent-soft), transparent)" }}
      />
      {profile.location && (
        <p className="inline-flex items-center gap-2 rounded-full border border-accent-line/60 bg-accent-softer px-3 py-1 text-xs font-medium text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          {profile.location}
        </p>
      )}
      <h1 id="hero-title" className="mt-5 font-display text-5xl font-semibold tracking-tight sm:text-6xl">
        {profile.name}
      </h1>
      {profile.tagline && <p className="mt-5 max-w-2xl text-xl leading-snug sm:text-2xl">{profile.tagline}</p>}
      <Rotator prefix={firstName} phrases={view.phrases} />
      {profile.about && <Prose text={profile.about} className="mt-6 max-w-2xl text-muted" />}
      {profile.education && <p className="mt-4 max-w-2xl text-sm text-muted">{profile.education}</p>}
      {view.heroButtons.length > 0 && (
        <div className="mt-9 flex flex-wrap gap-3">
          {view.heroButtons.map((button, i) => (
            <ExternalLink
              key={`${button.href}-${i}`}
              href={button.href}
              className={
                i === 0
                  ? "inline-flex h-11 items-center rounded-card bg-accent px-6 text-sm font-medium text-on-accent shadow-[0_8px_24px_-12px_var(--accent)] transition hover:-translate-y-0.5"
                  : "inline-flex h-11 items-center rounded-card border border-border px-6 text-sm font-medium transition hover:-translate-y-0.5 hover:border-accent hover:text-accent"
              }
            >
              {button.label}
            </ExternalLink>
          ))}
        </div>
      )}
      {view.currently && (
        <p className="mt-10 inline-flex max-w-full items-baseline gap-2 rounded-card bg-accent-softer px-3 py-2 text-sm text-muted">
          <span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-full bg-accent" />
          <span>
            <span className="font-medium text-fg">Currently:</span> {view.currently}
          </span>
        </p>
      )}
    </section>
  );
}

function Stats({ view }: { view: PublicView }) {
  return (
    <section id="stats" aria-label="At a glance" className="pb-4">
      <dl className="grid gap-3 sm:grid-cols-3">
        {view.stats.map((stat) => (
          <div key={stat.label} className="rounded-card border border-border bg-accent-softer px-5 py-4">
            <dt className="text-sm text-muted">{stat.label}</dt>
            <dd className="mt-1 font-display text-3xl font-semibold text-accent">
              <Counter value={stat.value} suffix={stat.suffix} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function FeaturedProjects({ view, basePath }: { view: PublicView; basePath: string }) {
  const featured = view.featured.length ? view.featured : view.projects.slice(0, 4);
  const rest = view.featured.length ? view.otherProjects : view.projects.slice(4);
  return (
    <Section id="projects" eyebrow="Selected work" title="Projects" action={<ArrowLink href={`${basePath}/projects`}>View all projects</ArrowLink>}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((project, i) => (
          <li key={project.id}>
            <Reveal className="h-full" delay={i * 0.06}>
              <ProjectCard project={card(project)} href={`${basePath}/projects/${project.slug}`} large />
            </Reveal>
          </li>
        ))}
      </ul>
      {rest.length > 0 && (
        <Reveal className="mt-10">
          <h3 className="text-sm font-medium text-muted">More projects</h3>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {rest.map((project) => (
              <li key={project.id}>
                <Link
                  href={`${basePath}/projects/${project.slug}`}
                  className="group flex flex-col gap-1 py-4 transition-colors hover:bg-accent-softer sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:px-2"
                >
                  <span className="font-medium group-hover:text-accent">
                    {project.title} <span aria-hidden="true" className="inline-block opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100">→</span>
                  </span>
                  <span className="text-sm text-muted sm:text-right">{project.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Section>
  );
}

// ---------------------------------------------------------------------------
// Hackathons: a compact timeline on the home page; each entry opens its own page
// ---------------------------------------------------------------------------

const isWin = (result: string) => /\bwinner\b|\bwon\b|1st|first place/i.test(result);

function ResultBadge({ result }: { result: string }) {
  const win = isWin(result);
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${win ? "bg-accent text-on-accent" : "bg-accent-soft text-accent"}`}>
      {win && <span aria-hidden="true">🏆 </span>}
      {result}
    </span>
  );
}

function Hackathons({ view, basePath }: { view: PublicView; basePath: string }) {
  return (
    <Section id="hackathons" eyebrow="Competitions" title="Hackathons">
      <Reveal>
        <ol className="relative space-y-3 border-l border-border pl-6 sm:pl-8">
          {view.hackathons.map((h) => (
            <HackathonRow key={h.id} hackathon={h} basePath={basePath} />
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}

function HackathonRow({ hackathon: h, basePath }: { hackathon: Hackathon; basePath: string }) {
  const page = hackathonHasPage(h);
  const extras = [h.deckUrl && "PDF deck", h.photos.length > 0 && `${h.photos.length} photo${h.photos.length === 1 ? "" : "s"}`].filter(Boolean);
  const body = (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {h.year && <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{h.year}</span>}
          {h.result && <ResultBadge result={h.result} />}
        </div>
        <h3 className={`mt-1 font-display font-semibold tracking-tight ${page ? "text-xl group-hover:text-accent" : "text-lg"}`}>
          {h.name}
          {page && (
            <span aria-hidden="true" className="ml-1 inline-block transition group-hover:translate-x-1">
              →
            </span>
          )}
        </h3>
        {h.problemTitle && <p className="mt-1 text-sm text-muted">{h.problemTitle}</p>}
        {extras.length > 0 && <p className="mt-2 text-xs text-muted">{extras.join(" · ")}</p>}
      </div>
      {h.photos[0] && (
        // eslint-disable-next-line @next/next/no-img-element -- bundled or uploaded image
        <img src={h.photos[0].url} alt="" loading="lazy" decoding="async" className="hidden size-20 shrink-0 rounded-card object-cover sm:block" />
      )}
    </>
  );
  return (
    <li id={`hackathon-${h.id}`} className="relative scroll-mt-24">
      <span
        aria-hidden="true"
        className={`absolute top-5 size-3 rounded-full ring-4 ring-bg -left-[calc(1.5rem+6.5px)] sm:-left-[calc(2rem+6.5px)] ${page ? "bg-accent" : "border border-border bg-bg"}`}
      />
      {page ? (
        <Link
          href={`${basePath}/hackathons/${hackathonSlug(h)}`}
          className="group flex items-center gap-5 rounded-card border border-border p-4 transition hover:border-accent sm:p-5"
        >
          {body}
        </Link>
      ) : (
        <div className="flex items-center gap-5 px-4 py-2 sm:px-5">{body}</div>
      )}
    </li>
  );
}

/** A hackathon's own page: facts, summary, photos, and the deck as an embedded PDF. */
export function HackathonView({ content, hackathon: h, basePath }: { content: Content; hackathon: Hackathon; basePath: string }) {
  const home = basePath || "/";
  const project = content.projects.find((p) => p.visible && h.projectSlug && p.slug === h.projectSlug);
  const withPages = content.hackathons.filter((x) => x.visible && hackathonHasPage(x));
  const index = withPages.findIndex((x) => x.id === h.id);
  const prev = index > 0 ? withPages[index - 1] : null;
  const next = index >= 0 && index < withPages.length - 1 ? withPages[index + 1] : null;
  const facts = [
    { label: "Problem statement", value: h.problemId },
    { label: "Theme or track", value: h.theme },
    { label: "Team", value: h.team },
  ].filter((f) => f.value);
  // Only our own /decks files can be embedded; other links (e.g. Google Drive) open in a new tab.
  const embed = h.deckUrl.startsWith("/decks/");

  return (
    <article className="pb-8">
      <nav aria-label="Breadcrumb" className="pt-10 text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-muted">
          <li>
            <Link href={home} className="hover:text-accent">Home</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`${home}#hackathons`} className="hover:text-accent">Hackathons</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg">{h.name}</li>
        </ol>
      </nav>

      <header className="pb-10 pt-10">
        <div className="flex flex-wrap items-center gap-2">
          {h.year && <span className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">{h.year}</span>}
          {h.result && <ResultBadge result={h.result} />}
        </div>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{h.name}</h1>
        {h.problemTitle && <p className="mt-5 max-w-3xl text-xl leading-relaxed">{h.problemTitle}</p>}
        {facts.length > 0 && (
          <dl className="mt-8 grid max-w-4xl gap-x-8 gap-y-4 text-sm sm:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-xs uppercase tracking-wide text-muted">{f.label}</dt>
                <dd className="mt-0.5 font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {(project || h.deckUrl) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {project && (
              <Link href={`${basePath}/projects/${project.slug}`} className="inline-flex h-10 items-center rounded-card bg-accent px-4 text-sm font-medium text-on-accent transition hover:opacity-90">
                See the project: {project.title} →
              </Link>
            )}
            {h.deckUrl && (
              <a href={h.deckUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-card border border-border px-4 text-sm font-medium transition hover:border-accent hover:text-accent">
                Open the deck (PDF) ↗
              </a>
            )}
          </div>
        )}
      </header>

      <div className="space-y-10">
        {h.summary && (
          <CaseSection id="about" title="About">
            <Prose text={h.summary} />
          </CaseSection>
        )}
        {h.photos.length > 0 && (
          <CaseSection id="photos" title="Photos and certificates">
            <Gallery images={h.photos} title={`${h.name} photos`} photos />
          </CaseSection>
        )}
        {embed ? (
          <CaseSection id="deck" title="Pitch deck">
            <div className="hidden overflow-hidden rounded-card border border-border bg-surface sm:block">
              <iframe src={`${h.deckUrl}#view=FitH&navpanes=0`} title={`${h.name} pitch deck`} loading="lazy" className="block h-[80vh] max-h-[52rem] w-full" />
            </div>
            <p className="text-sm text-muted sm:mt-3">
              <a href={h.deckUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                Open the deck in a new tab ↗
              </a>
              <span className="hidden sm:inline"> if it doesn’t show above.</span>
            </p>
          </CaseSection>
        ) : (
          !h.deckUrl &&
          h.slides.length > 0 && (
            <CaseSection id="deck" title="Pitch deck">
              <Gallery images={h.slides} title={`${h.name} deck`} />
            </CaseSection>
          )
        )}
      </div>

      <div className="mt-14 border-t border-border pt-8">
        <Link href={`${home}#hackathons`} className="text-sm font-medium text-accent hover:underline">
          ← All hackathons
        </Link>
        <nav aria-label="More hackathons" className="mt-6 grid gap-4 sm:grid-cols-2">
          {prev ? (
            <Link href={`${basePath}/hackathons/${hackathonSlug(prev)}`} className="group rounded-card border border-border p-5 transition hover:border-accent">
              <span className="text-xs text-muted">← Earlier</span>
              <span className="mt-1 block font-medium group-hover:text-accent">{prev.name}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`${basePath}/hackathons/${hackathonSlug(next)}`} className="group rounded-card border border-border p-5 text-right transition hover:border-accent">
              <span className="text-xs text-muted">Later →</span>
              <span className="mt-1 block font-medium group-hover:text-accent">{next.name}</span>
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}

function Skills({ view }: { view: PublicView }) {
  return (
    <Section id="skills" eyebrow="Toolbox" title="Skills">
      <Reveal>
        <p className="-mt-4 mb-6 text-sm text-muted">Click a skill to highlight the projects that use it.</p>
        <SkillChips
          groups={view.skills.map((g) => ({ id: g.id, name: g.name, items: g.items }))}
          projects={view.projects.map((p) => ({ title: p.title, stack: p.stack }))}
        />
      </Reveal>
    </Section>
  );
}

function JourneyPreview({ view, basePath }: { view: PublicView; basePath: string }) {
  return (
    <Section id="journey" eyebrow="Milestones" title="Journey" action={<ArrowLink href={`${basePath}/journey`}>See the full journey</ArrowLink>}>
      <ol className="ml-2 border-l-2 border-accent-line/50">
        {view.achievements.slice(0, 5).map((item, i) => (
          <li key={item.id}>
            <Reveal delay={i * 0.05}>
              <div className="relative pb-7 pl-7">
                <span aria-hidden="true" className="absolute -left-[7px] top-1.5 size-3 rounded-full border-2 border-bg bg-accent" />
                {item.when && <p className="text-xs font-medium uppercase tracking-wide text-accent">{item.when}</p>}
                <p className="mt-0.5 font-medium">{item.title}</p>
                {item.detail && <p className="mt-0.5 text-sm text-muted">{item.detail}</p>}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Clubs({ view }: { view: PublicView }) {
  return (
    <Section id="clubs" eyebrow="Leadership" title="Clubs and leadership">
      <ul className="grid gap-4 sm:grid-cols-2">
        {view.clubs.map((club, i) => (
          <li key={club.id}>
            <Reveal className="h-full" delay={i * 0.06}>
              <div className="h-full rounded-card border border-border p-5 transition hover:border-accent-line">
                <p className="font-medium">{club.role}</p>
                {(club.org || club.period) && <p className="text-sm text-accent">{[club.org, club.period].filter(Boolean).join(" · ")}</p>}
                {club.detail && <Prose text={club.detail} className="mt-3 text-sm text-muted" />}
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Photo({ url, alt }: { url: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- admin-provided external URLs
    <img src={url} alt={alt} loading="lazy" decoding="async" width={480} height={270} className="mb-3 aspect-video w-full rounded-card object-cover" />
  );
}

function Beyond({ view }: { view: PublicView }) {
  const hobbyStories = view.hobbies.filter((h) => h.story || h.imageUrl);
  const cards = [
    ...view.sports.map((sport) => ({
      key: sport.id,
      node: (
        <FlipCard
          label="Sport"
          backLabel={`Read the story behind ${sport.title}`}
          front={
            <>
              <p className="font-display text-xl font-semibold">{sport.title}</p>
              {sport.detail && <p className="mt-1 text-sm text-muted">{sport.detail}</p>}
            </>
          }
          back={
            sport.story || sport.imageUrl ? (
              <>
                {sport.imageUrl && <Photo url={sport.imageUrl} alt={sport.title} />}
                {sport.story && <p className="whitespace-pre-line">{sport.story}</p>}
              </>
            ) : undefined
          }
        />
      ),
    })),
    ...view.ventures.map((venture) => ({
      key: venture.id,
      node: (
        <FlipCard
          label="Entrepreneurship"
          backLabel={`Read more about ${venture.org || venture.role}`}
          front={
            <>
              <p className="font-display text-xl font-semibold">{venture.org || venture.role}</p>
              <p className="mt-1 text-sm text-muted">{[venture.org ? venture.role : "", venture.period].filter(Boolean).join(" · ")}</p>
            </>
          }
          back={
            venture.detail || venture.imageUrl ? (
              <>
                {venture.imageUrl && <Photo url={venture.imageUrl} alt={venture.org || venture.role} />}
                {venture.detail && <p className="whitespace-pre-line">{venture.detail}</p>}
              </>
            ) : undefined
          }
        />
      ),
    })),
    ...(view.hobbies.length
      ? [
          {
            key: "hobbies",
            node: (
              <FlipCard
                label="Hobbies and passions"
                backLabel="Read more about hobbies"
                front={
                  <ul className="space-y-1.5">
                    {view.hobbies.map((h) => (
                      <li key={h.id}>
                        {h.title}
                        {h.detail && <span className="text-sm text-muted"> · {h.detail}</span>}
                      </li>
                    ))}
                  </ul>
                }
                back={
                  hobbyStories.length ? (
                    <ul className="space-y-3">
                      {hobbyStories.map((h) => (
                        <li key={h.id}>
                          {h.imageUrl && <Photo url={h.imageUrl} alt={h.title} />}
                          <p className="font-medium">{h.title}</p>
                          {h.story && <p className="whitespace-pre-line text-muted">{h.story}</p>}
                        </li>
                      ))}
                    </ul>
                  ) : undefined
                }
              />
            ),
          },
        ]
      : []),
  ];
  return (
    <Section id="beyond" eyebrow="Off the keyboard" title="Beyond code">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <li key={c.key}>
            <Reveal className="h-full" delay={i * 0.05}>
              {c.node}
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function ContactBlock({ view }: { view: PublicView }) {
  const { profile } = view;
  return (
    <div className="rounded-card border border-accent-line/60 bg-accent-softer p-6 sm:p-10">
      <p className="max-w-xl font-display text-2xl font-semibold sm:text-3xl">Email is the best way to reach me.</p>
      {profile.email && (
        <>
          <a href={`mailto:${profile.email}`} className="mt-4 inline-block break-all text-lg font-medium text-accent underline decoration-accent-line underline-offset-4 hover:decoration-accent sm:text-xl">
            {profile.email}
          </a>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`mailto:${profile.email}`} className="inline-flex h-11 items-center rounded-card bg-accent px-5 text-sm font-medium text-on-accent transition hover:-translate-y-0.5">
              Send an email
            </a>
            <CopyEmail email={profile.email} />
          </div>
        </>
      )}
      {profile.links.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-2">
          {profile.links.map((link) => (
            <li key={link.url}>
              <ExternalLink href={link.url} className="inline-flex h-9 items-center rounded-full border border-border bg-bg px-4 text-sm transition-colors hover:border-accent hover:text-accent">
                {link.label} ↗
              </ExternalLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Other pages
// ---------------------------------------------------------------------------

export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <header className="pb-10 pt-14 sm:pt-20">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{eyebrow}</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      {intro && <p className="mt-4 max-w-2xl text-muted">{intro}</p>}
    </header>
  );
}

function CaseSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section aria-labelledby={id} className="grid gap-3 border-t border-border pt-8 sm:grid-cols-[12rem_1fr] sm:gap-8">
        <h2 id={id} className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          {title}
        </h2>
        <div>{children}</div>
      </section>
    </Reveal>
  );
}

const SNIPPET_BADGES: Record<Snippet["kind"], string> = {
  sql: "SQL",
  terminal: "Terminal",
  json: "JSON",
  code: "Code",
  text: "Output",
};

/** Real output (query results, test runs, API responses) as plain preformatted text. */
function SnippetBlock({ snippet }: { snippet: Snippet }) {
  return (
    <figure className="overflow-hidden rounded-card border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2.5">
        <span className="text-sm font-medium">{snippet.title}</span>
        <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent">{SNIPPET_BADGES[snippet.kind]}</span>
      </div>
      <pre tabIndex={0} aria-label={`${snippet.title} (${SNIPPET_BADGES[snippet.kind]})`} className="max-h-[32rem] overflow-auto bg-bg p-4 font-mono text-xs leading-relaxed">
        <code>{snippet.content}</code>
      </pre>
      {snippet.caption && <figcaption className="border-t border-border px-4 py-2.5 text-xs leading-relaxed text-muted">{snippet.caption}</figcaption>}
    </figure>
  );
}

export function CaseStudyView({ content, project, basePath }: { content: Content; project: Project; basePath: string }) {
  const visible = content.projects.filter((p) => p.visible);
  const index = visible.findIndex((p) => p.id === project.id);
  const prev = index > 0 ? visible[index - 1] : null;
  const next = index < visible.length - 1 ? visible[index + 1] : null;
  const links = projectLinks(project);
  const home = basePath || "/";
  const hackathons = content.hackathons.filter((h) => h.visible && h.projectSlug === project.slug);

  return (
    <article className="pb-8">
      <nav aria-label="Breadcrumb" className="pt-10 text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-muted">
          <li>
            <Link href={home} className="hover:text-accent">Home</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`${basePath}/projects`} className="hover:text-accent">Projects</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg">{project.title}</li>
        </ol>
      </nav>

      <header className="pb-10 pt-10">
        {project.context && <p className="text-sm text-accent">{project.context}</p>}
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{project.title}</h1>
        {project.summary && <p className="mt-5 max-w-3xl text-xl leading-relaxed">{project.summary}</p>}
        {(project.tags.length > 0 || project.status) && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {project.status && (
              <li className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-on-accent">
                {{ live: "Live", "in-progress": "In progress", private: "Private" }[project.status]}
              </li>
            )}
            {project.tags.map((t) => (
              <li key={t} className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">{t}</li>
            ))}
          </ul>
        )}
        {project.note && (
          <p role="note" className="mt-8 max-w-3xl rounded-card border-l-4 border-accent bg-accent-softer px-4 py-3 text-sm leading-relaxed">
            {project.note}
          </p>
        )}
        {hackathons.length > 0 && (
          <div className="mt-6 max-w-3xl rounded-card border border-border bg-surface px-4 py-3 text-sm leading-relaxed">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Hackathons</p>
            <ul className="mt-2 space-y-2">
              {hackathons.map((hackathon) => (
                <li key={hackathon.id}>
                  <strong>{hackathon.name}</strong>
                  {hackathon.result && ` (${hackathon.result})`}
                  {hackathon.problemId && `, problem statement ${hackathon.problemId}`}
                  {hackathon.problemTitle && `: “${hackathon.problemTitle}”`}
                  {hackathon.team && `, as ${hackathon.team}`}.{" "}
                  {hackathonHasPage(hackathon) ? (
                    <Link href={`${basePath}/hackathons/${hackathonSlug(hackathon)}`} className="font-medium text-accent hover:underline">
                      {hackathon.deckUrl ? "See the deck and photos →" : "See it →"}
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      {project.gallery.length > 0 && (
        <section aria-label="Screenshots" className="mb-12">
          <Gallery images={project.gallery} title={project.title} cover />
        </section>
      )}

      <div className="space-y-10">
        {project.problem && (
          <CaseSection id="problem" title="Problem">
            <Prose text={project.problem} />
          </CaseSection>
        )}
        {project.description && (
          <CaseSection id="built" title="What I built">
            <Prose text={project.description} />
          </CaseSection>
        )}
        {project.role && (
          <CaseSection id="role" title="My role">
            <Prose text={project.role} />
          </CaseSection>
        )}
        {project.stack.length > 0 && (
          <CaseSection id="stack" title="Stack">
            <Chips items={project.stack} />
          </CaseSection>
        )}
        {project.snippets.length > 0 && (
          <CaseSection id="output" title="Output and data">
            <div className="space-y-6">
              {project.snippets.map((snippet) => (
                <SnippetBlock key={snippet.id} snippet={snippet} />
              ))}
            </div>
          </CaseSection>
        )}
        {project.challenges && (
          <CaseSection id="challenges" title="Challenges and what I learned">
            <Prose text={project.challenges} />
          </CaseSection>
        )}
        {links.length > 0 && (
          <CaseSection id="links" title="Links">
            <ul className="flex flex-wrap gap-3">
              {links.map((link) => (
                <li key={link.url}>
                  <ExternalLink href={link.url} className="inline-flex h-10 items-center rounded-card border border-border px-4 text-sm font-medium transition hover:border-accent hover:text-accent">
                    {link.label} ↗
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </CaseSection>
        )}
      </div>

      <div className="mt-14 border-t border-border pt-8">
        <Link href={`${basePath}/projects`} className="text-sm font-medium text-accent hover:underline">
          ← Back to projects
        </Link>
        <nav aria-label="More projects" className="mt-6 grid gap-4 sm:grid-cols-2">
          {prev ? (
            <Link href={`${basePath}/projects/${prev.slug}`} className="group rounded-card border border-border p-5 transition hover:border-accent">
              <span className="text-xs text-muted">← Previous project</span>
              <span className="mt-1 block font-medium group-hover:text-accent">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`${basePath}/projects/${next.slug}`} className="group rounded-card border border-border p-5 text-right transition hover:border-accent">
              <span className="text-xs text-muted">Next project →</span>
              <span className="mt-1 block font-medium group-hover:text-accent">{next.title}</span>
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}

export function JourneyView({ content }: { content: Content }) {
  const view = publicView(content);
  return (
    <>
      <PageHeader eyebrow="Journey" title="Milestones and leadership" intro="Select an item with a + to read more." />
      <div className="grid gap-14 lg:grid-cols-2">
        {view.achievements.length > 0 && (
          <section aria-labelledby="milestones">
            <h2 id="milestones" className="mb-6 font-display text-2xl font-semibold">Achievements</h2>
            <ol className="ml-2 border-l-2 border-accent-line/50">
              {view.achievements.map((a, i) => (
                <li key={a.id}>
                  <Reveal delay={i * 0.04}>
                    <TimelineItem id={a.id} when={a.when} title={a.title} subtitle={a.more ? undefined : a.detail} details={a.more ? [a.detail, a.more] : []} />
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>
        )}
        {view.clubs.length > 0 && (
          <section aria-labelledby="leadership">
            <h2 id="leadership" className="mb-6 font-display text-2xl font-semibold">Clubs and leadership</h2>
            <ol className="ml-2 border-l-2 border-accent-line/50">
              {view.clubs.map((c, i) => (
                <li key={c.id}>
                  <Reveal delay={i * 0.04}>
                    <TimelineItem id={c.id} when={c.period} title={c.role} subtitle={c.org} details={[c.detail, c.more]} />
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </>
  );
}

export function ContactView({ content }: { content: Content }) {
  const view = publicView(content);
  return (
    <>
      <PageHeader eyebrow="Get in touch" title="Contact" />
      <ContactBlock view={view} />
    </>
  );
}
