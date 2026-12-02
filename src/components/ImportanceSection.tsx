import { IMPORTANCE_PILLARS } from "@/data/fobtGuide";

export function ImportanceSection() {
  return (
    <section id="importance" className="scroll-mt-16 bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            למה חשוב לבצע בדיקת דם סמוי בצואה?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            שינויים ראשוניים במעי הגס מתפתחים לעיתים קרובות ללא כל כאב או סימן מורגש. בדיקת
            הדם הסמוי מאתרת דימום מיקרוסקופי מוקדם ומאפשרת למנוע מחלה עוד לפני שהיא מתפתחת.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
          {IMPORTANCE_PILLARS.map((item) => (
            <div key={item.title} className="border-t-2 border-primary/35 pt-6">
              <p className="font-display text-3xl font-bold text-primary sm:text-4xl">
                {item.stat}
              </p>
              <h3 className="mt-3 text-xl font-bold text-foreground">{item.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <aside className="mt-12 border-r-4 border-primary bg-surface-band px-6 py-5">
          <h3 className="text-lg font-bold text-foreground">
            מתי יש לפנות ישירות לרופא ולא להמתין לבדיקת הסקר?
          </h3>
          <p className="mt-2 text-base leading-relaxed text-muted-foreground">
            בדיקת דם סמוי מיועדת לאנשים ללא תסמינים. אם מופיעים דם גלוי בצואה, שינוי מתמשך
            בהרגלי היציאות, כאבי בטן ממושכים, ירידה לא מוסברת במשקל, או אם יש קרוב משפחה
            מדרגה ראשונה שחלה בסרטן המעי הגס — יש להתייעץ עם רופא המשפחה לגבי בירור ישיר
            (לרוב קולונוסקופיה).
          </p>
        </aside>
      </div>
    </section>
  );
}