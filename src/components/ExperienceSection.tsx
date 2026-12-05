import { ArrowUpRight } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { getPortfolioData } from '../data/portfolio';
import { LangCrossfade } from './LangCrossfade';

export function ExperienceSection() {
  const { lang } = usePreferences();
  const data = getPortfolioData(lang);
  const { parcoursSection } = data;

  return (
    <section
      id="parcours"
      className="border-b border-zinc-200/80 py-20 transition-colors duration-300 dark:border-zinc-800/80 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div
          className="max-w-2xl"
        >
          <LangCrossfade>
            <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
              {parcoursSection.kicker}
            </p>
            <h2 data-gsap="title" className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
              {parcoursSection.title}
            </h2>
          </LangCrossfade>
        </div>

        {/* Professional Experience */}
        <div className="relative mt-12 pt-10">
          <span
            data-gsap="rule"
            aria-hidden="true"
            className="absolute inset-x-0 top-0 block h-px bg-zinc-200/80 dark:bg-zinc-800/80"
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div
              className="lg:col-span-4"
            >
              <LangCrossfade>
                <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                  {parcoursSection.expTitle}
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {parcoursSection.expSubtitle}
                </p>
              </LangCrossfade>
            </div>

            <div className="space-y-8 lg:col-span-8">
              {parcoursSection.experiences.map((exp, idx) => (
                <div
                  key={exp.id}
                  data-gsap="reveal"
                  className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs transition-[translate,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/80 dark:bg-[#0A0A0D] dark:shadow-none dark:hover:border-zinc-700 sm:p-8"
                >
                  <LangCrossfade>
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                      <h4 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
                        {exp.role}
                      </h4>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-blue-600 dark:text-blue-400">
                        {exp.period}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {exp.organization} · {exp.location}
                    </p>

                    <ul className="mt-5 space-y-3 border-t border-zinc-200/80 pt-5 dark:border-zinc-800/80">
                      {exp.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-blue-600 dark:bg-blue-500"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </LangCrossfade>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Academic Education */}
        <div className="relative mt-12 pt-10">
          <span
            data-gsap="rule"
            aria-hidden="true"
            className="absolute inset-x-0 top-0 block h-px bg-zinc-200/80 dark:bg-zinc-800/80"
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div
              className="lg:col-span-4"
            >
              <LangCrossfade>
                <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                  {parcoursSection.eduTitle}
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {parcoursSection.eduSubtitle}
                </p>
              </LangCrossfade>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
              {parcoursSection.educations.map((edu, idx) => (
                <div
                  key={edu.id}
                  data-gsap="reveal"
                  className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs transition-[translate,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/80 dark:bg-[#0A0A0D] dark:shadow-none dark:hover:border-zinc-700"
                >
                  <LangCrossfade className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {edu.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{edu.period}</span>
                      </div>
                      <h4 className="font-display mt-3 text-lg font-semibold leading-snug text-zinc-950 dark:text-white">
                        {edu.degree}
                      </h4>
                    </div>

                    <p className="mt-5 border-t border-zinc-200/80 pt-4 text-sm text-zinc-700 dark:border-zinc-800/80 dark:text-zinc-300">
                      {edu.institution} · {edu.location}
                    </p>
                  </LangCrossfade>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Engagements, Hackathons & Languages */}
        <div className="relative mt-12 pt-10">
          <span
            data-gsap="rule"
            aria-hidden="true"
            className="absolute inset-x-0 top-0 block h-px bg-zinc-200/80 dark:bg-zinc-800/80"
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div
              className="lg:col-span-4"
            >
              <LangCrossfade>
                <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                  {parcoursSection.engTitle}
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {parcoursSection.engSubtitle}
                </p>

                <div className="mt-6 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
                  <p className="text-xs font-medium text-zinc-500">
                    {parcoursSection.languagesTitle}
                  </p>
                  <div className="mt-2 space-y-1.5 text-sm text-zinc-800 dark:text-zinc-300">
                    {parcoursSection.languages.map((spokenLang) => (
                      <div key={spokenLang.name} className="flex items-center justify-between">
                        <span>{spokenLang.name}</span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {spokenLang.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </LangCrossfade>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
              {parcoursSection.engagements.map((item, idx) => (
                <div
                  key={item.id}
                  data-gsap="reveal"
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs transition-[translate,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/80 dark:bg-[#0A0A0D] dark:shadow-none dark:hover:border-zinc-700"
                >
                  <LangCrossfade className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                          {item.date}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.place}</span>
                      </div>

                      <h4 className="font-display mt-3 text-lg font-semibold text-zinc-950 dark:text-white">
                        {item.title}
                      </h4>

                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {item.description}
                      </p>
                    </div>

                    {item.url && (
                      <div className="mt-5 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 transition-colors hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          <span>{item.urlLabel}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    )}
                  </LangCrossfade>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
