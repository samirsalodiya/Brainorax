"use client";

export function RetestModal({
  open,
  schoolStudent = false,
  onView,
  onRetest,
  onBack,
}: {
  open: boolean;
  schoolStudent?: boolean;
  onView: () => void;
  onRetest: () => void;
  onBack: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-zinc-900">
        <p className="text-xs font-bold uppercase tracking-widest text-violet-500">Already completed</p>
        <h2 className="mt-2 text-2xl font-extrabold">You are already test de diya hai</h2>
        <p className="mt-2 text-sm text-violet-900/70 dark:text-zinc-300">
          {schoolStudent
            ? "Result ready hai. School account se naya 100-question test dene ke liye ₹149 retest fee pay karein, ya apna report dekhein."
            : "Result ready hai. Wapas naya 100-question test dena ho to Rs 39 (was Rs 139) pay karo, ya apna report dekho."}
        </p>
        <div className="mt-5 grid gap-2">
          <button onClick={onView} className="btn-primary py-3">
            Apna result dekho
          </button>
          <button
            onClick={onRetest}
            className="rounded-full border border-violet-200 bg-white py-3 font-bold text-violet-800 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
          >
            {schoolStudent ? "Wapas test ke liye pay kijiye · ₹149" : "Wapas test ke liye pay kijiye · Rs 39"}
          </button>
          <button
            onClick={onBack}
            className="rounded-full border border-slate-200 bg-slate-50 py-3 font-bold text-slate-700 transition hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          >
            ← Dashboard par wapas jaayein
          </button>
        </div>
      </div>
    </div>
  );
}
