import heroPatientCare from "@/assets/hero-patient-care.jpg";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "#importance", label: "חשיבות הבדיקה" },
  { href: "#how-to", label: "הדרכה לביצוע" },
  { href: "#video", label: "סרטון הדרכה" },
  { href: "#followup", label: "תוצאות וטיפול המשך" },
  { href: "#feedback", label: "משוב ותגובות" },
];

export function GuideHero() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3.5 sm:px-8">
          <a
            href="#"
            className="whitespace-nowrap font-display text-xl font-bold tracking-tight text-foreground"
          >
            גילוי מוקדם
          </a>
          <nav
            aria-label="ניווט ראשי"
            className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm sm:gap-x-7"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <section className="relative flex min-h-[540px] items-center overflow-hidden md:min-h-[620px] lg:min-h-[660px]">
        <img
          src={heroPatientCare}
          alt="רופאת משפחה מסבירה בנחת למטופלים במרפאה מוארת"
          className="absolute inset-0 h-full w-full object-cover object-[20%_28%] md:object-[15%_28%]"
        />
        <div className="hero-scrim absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="max-w-lg lg:max-w-xl">
            <p className="text-sm font-medium tracking-wide text-hero-muted">
              מדריך למטופל · בדיקת דם סמוי בצואה (FIT)
            </p>
            <h1 className="mt-4 text-5xl font-bold leading-[1.08] tracking-tight text-hero-ink sm:text-6xl lg:text-7xl">
              בדיקה ביתית פשוטה שמצילה חיים
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-hero-muted sm:text-xl">
              כל מה שחשוב לדעת על חשיבות הגילוי המוקדם, איך לאסוף את הדגימה בבית בקלות ומהו
              טיפול ההמשך לאחר קבלת התוצאות.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild variant="hero" size="xl">
                <a href="#how-to">להדרכה שלב אחר שלב</a>
              </Button>
              <Button asChild variant="heroOutline" size="xl">
                <a href="#followup">קיבלתי תוצאה — מה עושים?</a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}