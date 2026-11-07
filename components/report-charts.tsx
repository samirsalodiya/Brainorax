import type { GraduateProfile, NamedScore } from "@/lib/types";

function BarGroup({ title, note, items }: { title: string; note: string; items: Array<{ label: string; value: number; max: number }> }) {
  const visible = items.filter((item) => Number.isFinite(item.value)).slice(0, 8);
  const inferredMax = Math.max(1, ...visible.map((item) => item.value));
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
    <div className="mb-5"><h3 className="text-lg font-black text-slate-900">{title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-600">{note}</p></div>
    {visible.length ? <div className="space-y-4" role="img" aria-label={`${title}: ${visible.map((item) => `${item.label} ${item.value}`).join(", ")}`}>
      {visible.map((item) => <div key={item.label}>
        <div className="mb-1 flex items-baseline justify-between gap-3 text-xs"><span className="font-bold text-slate-800">{item.label}</span><span className="shrink-0 font-black tabular-nums text-indigo-700">{item.value}{item.max > 0 ? ` / ${item.max}` : ""}</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-cyan-500" style={{ width: `${Math.max(0, Math.min(100, (item.value / (item.max || inferredMax)) * 100))}%` }} /></div>
      </div>)}
    </div> : <p className="text-sm text-slate-500">No chartable response themes are available.</p>}
  </section>;
}

export function SchoolReportCharts({ miScores, streamScores, hinglish = false }: { miScores: NamedScore[]; streamScores: NamedScore[]; hinglish?: boolean }) {
  const scoreItems = (scores: NamedScore[]) => scores.map((score) => ({ label: hinglish ? score.labelHi : score.label, value: score.value, max: 100 }));
  return <div className="grid gap-4 lg:grid-cols-2">
    <BarGroup title={hinglish ? "Aapke response signals" : "Multiple-intelligence response signals"} note={hinglish ? "Selected answers se nikle descriptive signals; yeh ability score ya diagnosis nahi hain." : "Descriptive signals from selected answers. These are not ability scores or a diagnosis."} items={scoreItems(miScores)} />
    <BarGroup title={hinglish ? "Subject aur stream interest signals" : "Subject and stream interest signals"} note={hinglish ? "Interests ko explore karne ke prompts samjhein, final recommendation nahi." : "Use these as prompts for exploration, not as a final recommendation."} items={scoreItems(streamScores)} />
  </div>;
}

export function GraduateReportChart({ profile, hinglish = false, translateTheme }: { profile: GraduateProfile; hinglish?: boolean; translateTheme?: (label: string) => string }) {
  const themes = profile.modules.flatMap((module) => module.themes.map((theme) => ({ label: translateTheme?.(theme.label) || theme.label, value: theme.count, max: 0 })));
  const ranked = [...themes].sort((a, b) => b.value - a.value).slice(0, 8);
  return <BarGroup title={hinglish ? "Aapke selected answers mein themes" : "Themes reflected in your selected answers"} note={hinglish ? "Bars theme mapping ke response counts dikhate hain—yeh score, ranking, employability rating ya job prediction nahi." : "Bars show response counts mapped to themes. They are not scores, rankings, employability ratings, or job predictions."} items={ranked} />;
}
