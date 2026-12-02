import { createFileRoute } from "@tanstack/react-router";

import { CollectionGuideSection } from "@/components/CollectionGuideSection";
import { FollowupSection } from "@/components/FollowupSection";
import { GuideHero } from "@/components/GuideHero";
import { ImportanceSection } from "@/components/ImportanceSection";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "גילוי מוקדם · מדריך למטופל לבדיקת דם סמוי בצואה" },
      {
        name: "description",
        content:
          "הדרכה שלב אחר שלב לבדיקת דם סמוי בצואה (FIT), הסבר על חשיבות הגילוי המוקדם והנחיות ברורות למשמעות התוצאות וטיפול ההמשך.",
      },
      { property: "og:title", content: "גילוי מוקדם · מדריך למטופל לבדיקת דם סמוי בצואה" },
      {
        property: "og:description",
        content:
          "הדרכה שלב אחר שלב לבדיקת דם סמוי בצואה (FIT), חשיבות הבדיקה ומשמעות התוצאות וטיפול ההמשך.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <GuideHero />
      <main>
        <ImportanceSection />
        <CollectionGuideSection />
        <FollowupSection />
      </main>
    </div>
  );
}
