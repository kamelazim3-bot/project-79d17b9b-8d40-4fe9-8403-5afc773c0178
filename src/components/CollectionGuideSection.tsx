import { CheckCircle2, Clock } from "lucide-react";

import fitKitGuide from "@/assets/fit-kit-guide.jpg";
import { VideoGuideBlock } from "@/components/VideoGuideBlock";
import { COLLECTION_STEPS, PREPARATION_POSTPONE, PREPARATION_READY } from "@/data/fobtGuide";

export function CollectionGuideSection() {
  return (
    <section id="how-to" className="scroll-mt-16 bg-surface-band py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              הדרכה מעשית: כך מבצעים את הבדיקה בבית
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              ההנחיות שלהלן מיועדות לבדיקה האימונוכימית (FIT) המקובלת בקופות החולים. התהליך
              נקי, מהיר ומבוצע בדגימה אחת בלבד.
            </p>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-calm-ok" aria-hidden="true" />
                  <span>מה חשוב לדעת לפני שמתחילים</span>
                </h3>
                <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-muted-foreground">
                  {PREPARATION_READY.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
                  <Clock className="h-5 w-5 shrink-0 text-attention" aria-hidden="true" />
                  <span>מתי כדאי לדחות בכמה ימים</span>
                </h3>
                <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-muted-foreground">
                  {PREPARATION_POSTPONE.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src={fitKitGuide}
              alt="ערכת בדיקת דם סמוי ביתית נקייה הכוללת מבחנה עם פקק ירוק-טורקיז ושקית אטומה"
              className="aspect-[4/3] w-full rounded-xl object-cover shadow-sm"
            />
          </div>
        </div>

        <VideoGuideBlock />

        <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTION_STEPS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col rounded-xl border border-border bg-card p-6"
            >
              <span className="font-display text-2xl font-bold text-primary">{step.number}</span>
              <h3 className="mt-2 text-xl font-bold text-card-foreground">{step.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">
                {step.description}
              </p>
              {step.tip && (
                <p className="mt-auto pt-4 text-sm font-medium text-primary">{step.tip}</p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}