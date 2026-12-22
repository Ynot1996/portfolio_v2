"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { FiChevronDown, FiPause, FiPlay } from "react-icons/fi";
import type { Architecture } from "../data";
import { editAttr } from "../lib/editRef";

const STEP_MS = 2600;

/**
 * How the system fits together: its parts in layers, one thing followed through
 * them step by step, and the choices behind the design. The walk-through plays
 * once when it comes on screen; picking a step or a part takes it over.
 */
export default function ArchitectureDiagram({
  architecture,
  projectId,
}: {
  architecture: Architecture;
  projectId?: number;
}) {
  const edit = (path: string) => editAttr("projects", projectId, `architecture.${path}`);
  const { summary, layers, flow, decisions } = architecture;
  const steps = flow?.steps ?? [];

  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [at, setAt] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!seen || reduced || !steps.length) return;
    setAt(0);
    setPlaying(true);
  }, [seen, reduced, steps.length]);

  useEffect(() => {
    if (!playing || at === null) return;
    const t = setTimeout(() => (at < steps.length - 1 ? setAt(at + 1) : setPlaying(false)), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, at, steps.length]);

  const pick = (i: number) => {
    setPlaying(false);
    setAt(i);
  };
  const play = () => {
    if (playing) return setPlaying(false);
    setAt(at === null || at === steps.length - 1 ? 0 : at);
    setPlaying(true);
  };

  return (
    <div ref={ref}>
      {summary && (
        <p {...edit("summary")} className="mb-6 max-w-2xl leading-relaxed text-ink/80">
          {summary}
        </p>
      )}

      <div className={`grid gap-4 ${steps.length ? "lg:grid-cols-[1.35fr_1fr]" : ""}`}>
        {/* the parts */}
        <div className="bg-dots rounded-3xl border border-line bg-panel2/40 p-4 sm:p-6">
          {layers.map((layer, li) => (
            <Fragment key={li}>
              <div className="grid gap-2 sm:grid-cols-[6.5rem_1fr] sm:items-center sm:gap-4">
                <div {...edit(`layers.${li}.title`)} className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  {layer.title}
                </div>
                <div className="flex flex-wrap items-stretch gap-2.5">
                  {layer.nodes.map((node, ni) => {
                    const step = steps.findIndex((s) => s.box === node.label);
                    const lit = at !== null && steps[at]?.box === node.label;
                    const passed = at !== null && step > -1 && step < at;
                    const Box = step > -1 ? "button" : "div";
                    return (
                      <Box
                        key={ni}
                        {...(step > -1 ? { type: "button" as const, onClick: () => pick(step) } : {})}
                        className={[
                          "relative flex min-w-[8rem] flex-1 flex-col justify-center rounded-2xl border bg-panel px-4 py-3 text-left outline-none transition-[border-color,box-shadow,transform] duration-300 focus-visible:ring-2 focus-visible:ring-accent",
                          lit
                            ? "-translate-y-0.5 border-accent shadow-[0_0_0_3px_rgb(var(--accent)/0.2),0_14px_34px_-12px_rgb(var(--accent)/0.7)]"
                            : passed
                              ? "border-accent/45"
                              : "border-line",
                          step > -1 && !lit ? "hover:border-accent/60" : "",
                        ].join(" ")}
                      >
                        <span {...edit(`layers.${li}.nodes.${ni}.label`)} className="text-sm font-semibold text-ink">
                          {node.label}
                        </span>
                        {node.sub && (
                          <span {...edit(`layers.${li}.nodes.${ni}.sub`)} className="mt-0.5 text-xs text-muted">
                            {node.sub}
                          </span>
                        )}
                        {step > -1 && (
                          <span
                            aria-hidden
                            className={`absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full font-mono text-[10px] font-semibold transition-colors ${lit || passed ? "bg-accent text-white dark:text-bg" : "border border-line bg-panel2 text-muted"}`}
                          >
                            {step + 1}
                          </span>
                        )}
                      </Box>
                    );
                  })}
                </div>
              </div>
              {li < layers.length - 1 && (
                <div className="flex justify-center py-1 sm:pl-[7.5rem]" aria-hidden>
                  <FiChevronDown className="h-4 w-4 text-accent/50" />
                </div>
              )}
            </Fragment>
          ))}
        </div>

        {/* one thing, followed through them */}
        {flow && steps.length > 0 && (
          <div className="self-start rounded-3xl border border-line bg-panel p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <h3 {...edit("flow.title")} className="font-display text-lg font-semibold tracking-tight text-ink">
                {flow.title}
              </h3>
              <button
                type="button"
                onClick={play}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink outline-none transition-colors hover:border-accent/50 focus-visible:ring-2 focus-visible:ring-accent"
              >
                {playing ? <FiPause className="h-3.5 w-3.5" aria-hidden /> : <FiPlay className="h-3.5 w-3.5" aria-hidden />}
                {playing ? "Pause" : "Play"}
              </button>
            </div>
            <ol className="mt-3 grid gap-0.5">
              {steps.map((s, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    aria-current={at === i ? "step" : undefined}
                    className={`flex w-full gap-3 rounded-xl px-2.5 py-2 text-left text-sm leading-relaxed outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${at === i ? "bg-accent/10 text-ink" : "text-muted hover:text-ink"}`}
                  >
                    <span className={`font-mono text-xs leading-[1.6rem] ${at === i ? "text-accent" : ""}`}>{i + 1}</span>
                    <span {...edit(`flow.steps.${i}.text`)}>{s.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {/* why it is built this way */}
      {decisions && decisions.length > 0 && (
        <div className="mt-10">
          <h3 className="font-display text-lg font-semibold tracking-tight text-ink">Design choices</h3>
          <div className="mt-3 divide-y divide-line border-y border-line">
            {decisions.map((d, i) => (
              <div key={i} className="grid gap-x-8 gap-y-2 py-4 md:grid-cols-3">
                <p {...edit(`decisions.${i}.choice`)} className="font-medium leading-relaxed text-ink">
                  {d.choice}
                </p>
                <p className="text-sm leading-relaxed text-ink/80">
                  <span className="mb-0.5 block text-xs font-medium text-accent">Why</span>
                  <span {...edit(`decisions.${i}.why`)}>{d.why}</span>
                </p>
                <p className="text-sm leading-relaxed text-ink/80">
                  <span className="mb-0.5 block text-xs font-medium text-muted">What it costs</span>
                  <span {...edit(`decisions.${i}.cost`)}>{d.cost}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
