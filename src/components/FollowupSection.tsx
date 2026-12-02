import { AlertCircle, CheckCircle2 } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FOLLOWUP_PATHWAY, PATIENT_FAQS } from "@/data/fobtGuide";

export function FollowupSection() {
  return (
    <>
      <section id="followup" className="scroll-mt-16 bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              משמעות התוצאות וטיפול ההמשך
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              תוצאות הבדיקה מתקבלות לרוב תוך מספר ימים באתר או באפליקציית קופת החולים. כך
              מתקדמים בהתאם לתוצאה שהתקבלה.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <article className="rounded-xl border border-calm-ok-border bg-calm-ok-bg p-7">
              <h3 className="flex items-center gap-2.5 text-2xl font-bold text-calm-ok">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span>תוצאה שלילית (תקינה)</span>
              </h3>
              <p className="mt-3 text-base leading-relaxed text-foreground">
                לא נמצאו עקבות של דם סמוי בדגימה שנבדקה. זוהי תוצאה מרגיעה המאפשרת להמשיך
                בשגרת החיים הרגילה.
              </p>
              <p className="mt-4 text-base font-medium text-foreground">
                המשך המעקב: חוזרים על בדיקת הדם הסמוי בעוד שנה אחת. אם מופיעים תסמינים חדשים
                במהלך השנה, פונים לרופא המשפחה ללא המתנה.
              </p>
            </article>

            <article className="rounded-xl border border-attention-border bg-attention-bg p-7">
              <h3 className="flex items-center gap-2.5 text-2xl font-bold text-attention">
                <AlertCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span>תוצאה חיובית (נמצא דם סמוי)</span>
              </h3>
              <p className="mt-3 text-base leading-relaxed text-foreground">
                קודם כול — אין סיבה להיבהל. מעל 90% מהתוצאות החיוביות נובעות ממצבים שפירים כמו
                פוליפ, טחורים או דלקת מקומית, ולא מסרטן.
              </p>
              <p className="mt-4 text-base font-medium text-foreground">
                טיפול ההמשך: פונים לרופא המשפחה לקבלת הפניה לבדיקת קולונוסקופיה. אין חוזרים על
                בדיקת הדם הסמוי — הקולונוסקופיה היא הבדיקה המבררת והמטפלת.
              </p>
            </article>
          </div>

          <div className="mt-16">
            <h3 className="text-2xl font-bold text-foreground sm:text-3xl">
              מה כולל טיפול ההמשך לאחר תוצאה חיובית?
            </h3>
            <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FOLLOWUP_PATHWAY.map((item) => (
                <li key={item.step} className="border-t-2 border-primary/35 pt-5">
                  <span className="font-display text-2xl font-bold text-primary">
                    שלב {item.step}
                  </span>
                  <h4 className="mt-2 font-display text-xl font-bold text-foreground">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-20 max-w-3xl">
            <h3 className="text-2xl font-bold text-foreground sm:text-3xl">שאלות נפוצות</h3>
            <Accordion type="single" collapsible className="mt-6 border-t border-border">
              {PATIENT_FAQS.map((faq, idx) => (
                <AccordionItem key={faq.question} value={`faq-${idx}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-surface-band py-10">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-sm leading-relaxed text-muted-foreground">
            המידע באתר נועד להדרכה כללית למטופלים בלבד ואינו מחליף ייעוץ רפואי אישי, אבחנה או
            הנחיה מפורטת מצוות המרפאה או הרופא המטפל. בכל שאלה או הופעת תסמין חדש יש לפנות
            לרופא המשפחה.
          </p>
        </div>
      </footer>
    </>
  );
}