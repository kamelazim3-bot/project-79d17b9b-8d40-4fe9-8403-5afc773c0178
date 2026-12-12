import {
  CheckCircle2,
  MessageSquare,
  Send,
  ShieldAlert,
  Star,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_QUICK_TAGS,
  INITIAL_FEEDBACK_ENTRIES,
  type FeedbackCategory,
  type FeedbackEntry,
} from "@/data/fobtGuide";
import { cn } from "@/lib/utils";

const STORAGE_ENTRIES_KEY = "fobt-guide-feedback-entries-v1";
const STORAGE_HELPFUL_KEY = "fobt-guide-feedback-helpful-v1";
const MAX_MESSAGE_LENGTH = 500;

const RATING_LABELS: Record<number, string> = {
  1: "לא עזר לי",
  2: "עזר חלקית",
  3: "בסדר",
  4: "עזר מאוד",
  5: "מצוין וברור",
};

function getCategoryLabel(category: FeedbackCategory): string {
  return FEEDBACK_CATEGORIES.find((item) => item.id === category)?.label ?? "משוב";
}

function formatTodayHebrew(): string {
  try {
    return new Intl.DateTimeFormat("he-IL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
  } catch {
    return "היום";
  }
}

export function FeedbackSection() {
  const [userEntries, setUserEntries] = useState<FeedbackEntry[]>([]);
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  // Form state
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState<FeedbackCategory>("guide");
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  // Filter state
  const [activeFilter, setActiveFilter] = useState<"all" | FeedbackCategory>("all");

  // Hydrate persisted user comments & helpful votes on the client only
  useEffect(() => {
    try {
      const savedEntriesRaw = window.localStorage.getItem(STORAGE_ENTRIES_KEY);
      if (savedEntriesRaw) {
        const parsed: unknown = JSON.parse(savedEntriesRaw);
        if (Array.isArray(parsed)) {
          setUserEntries(parsed as FeedbackEntry[]);
        }
      }

      const savedHelpfulRaw = window.localStorage.getItem(STORAGE_HELPFUL_KEY);
      if (savedHelpfulRaw) {
        const parsedHelpful: unknown = JSON.parse(savedHelpfulRaw);
        if (Array.isArray(parsedHelpful)) {
          setHelpfulIds(parsedHelpful.filter((id): id is string => typeof id === "string"));
        }
      }
    } catch {
      // Ignore storage read failures (e.g., restricted browser storage)
    } finally {
      setHasLoadedStorage(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_ENTRIES_KEY, JSON.stringify(userEntries));
    } catch {
      // Ignore storage write failures
    }
  }, [hasLoadedStorage, userEntries]);

  useEffect(() => {
    if (!hasLoadedStorage) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_HELPFUL_KEY, JSON.stringify(helpfulIds));
    } catch {
      // Ignore storage write failures
    }
  }, [hasLoadedStorage, helpfulIds]);

  const allEntries = useMemo(
    () => [...userEntries, ...INITIAL_FEEDBACK_ENTRIES],
    [userEntries],
  );

  const filteredEntries = useMemo(() => {
    if (activeFilter === "all") {
      return allEntries;
    }
    return allEntries.filter((entry) => entry.category === activeFilter);
  }, [activeFilter, allEntries]);

  const averageRating = useMemo(() => {
    if (allEntries.length === 0) {
      return "0.0";
    }
    const sum = allEntries.reduce((acc, item) => acc + item.rating, 0);
    return (sum / allEntries.length).toFixed(1);
  }, [allEntries]);

  const displayedRating = hoveredRating ?? rating;

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedMessage = message.trim();

    if (trimmedMessage.length < 5) {
      setFormError("אנא כתבו תגובה או משוב קצר (לפחות 5 תווים) לפני השליחה.");
      return;
    }

    const newEntry: FeedbackEntry = {
      id: `user-${Date.now()}`,
      author: author.trim() || "מטופל/ת אנונימי/ת",
      category,
      rating,
      tags: selectedTags,
      message: trimmedMessage,
      dateLabel: formatTodayHebrew(),
      helpfulCount: 0,
      isUserCreated: true,
    };

    setUserEntries((prev) => [newEntry, ...prev]);
    setAuthor("");
    setMessage("");
    setSelectedTags([]);
    setRating(5);
    setFormError(null);
    setSubmittedNotice(true);
    setActiveFilter("all");
  };

  const handleToggleHelpful = (entryId: string) => {
    setHelpfulIds((prev) =>
      prev.includes(entryId) ? prev.filter((id) => id !== entryId) : [...prev, entryId],
    );
  };

  const handleDeleteEntry = (entryId: string) => {
    setUserEntries((prev) => prev.filter((entry) => entry.id !== entryId));
    setHelpfulIds((prev) => prev.filter((id) => id !== entryId));
  };

  return (
    <section id="feedback" className="scroll-mt-16 bg-surface-band py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              משוב ותגובות מטופלים
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              המדריך או סרטון ההדרכה עזרו לכם? חסר לכם הסבר נוסף? נשמח לשמוע את דעתכם, שאלותיכם
              וחווייתכם כדי להמשיך לשפר את ההדרכה.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-border bg-card px-5 py-3.5 shadow-2xs">
            <div className="flex items-center gap-1.5 text-attention">
              <Star className="h-6 w-6 fill-current" aria-hidden="true" />
              <span className="font-display text-3xl font-bold text-foreground">
                {averageRating}
              </span>
              <span className="text-sm text-muted-foreground">/ 5</span>
            </div>
            <div className="h-8 w-px bg-border" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-semibold text-foreground">{allEntries.length} תגובות ומשובים</p>
              <p className="text-muted-foreground">דירוג המדריך</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Feedback submission form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-7"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MessageSquare className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-card-foreground">הוסיפו משוב או תגובה</h3>
                  <p className="text-xs text-muted-foreground">ניתן לשלוח גם באופן אנונימי</p>
                </div>
              </div>

              {/* Star rating selector */}
              <div className="mt-6">
                <span className="block text-sm font-semibold text-foreground">
                  עד כמה המדריך עזר לך?
                </span>
                <div className="mt-2.5 flex items-center gap-3">
                  <div
                    role="radiogroup"
                    aria-label="דירוג המדריך מ-1 עד 5 כוכבים"
                    className="flex items-center gap-1"
                    onMouseLeave={() => setHoveredRating(null)}
                  >
                    {[1, 2, 3, 4, 5].map((value) => {
                      const active = value <= displayedRating;
                      return (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={rating === value}
                          aria-label={`${value} כוכבים — ${RATING_LABELS[value] ?? ""}`}
                          onMouseEnter={() => setHoveredRating(value)}
                          onClick={() => setRating(value)}
                          className="cursor-pointer rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Star
                            className={cn(
                              "h-7 w-7 transition-colors",
                              active
                                ? "fill-attention text-attention"
                                : "text-muted-foreground/35",
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-sm font-medium text-primary">
                    {RATING_LABELS[displayedRating] ?? ""}
                  </span>
                </div>
              </div>

              {/* Category selector */}
              <div className="mt-5">
                <span className="block text-sm font-semibold text-foreground">נושא הפנייה</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FEEDBACK_CATEGORIES.map((item) => {
                    const selected = category === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCategory(item.id)}
                        aria-pressed={selected}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick tags */}
              <div className="mt-5">
                <span className="block text-sm font-semibold text-foreground">
                  דגשים מהירים (אופציונלי)
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FEEDBACK_QUICK_TAGS.map((tag) => {
                    const selected = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleToggleTag(tag)}
                        aria-pressed={selected}
                        className={cn(
                          "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                          selected
                            ? "border-calm-ok-border bg-calm-ok-bg text-calm-ok"
                            : "border-border bg-background/70 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                        )}
                      >
                        {selected ? `✓ ${tag}` : `+ ${tag}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name input */}
              <div className="mt-5">
                <label htmlFor="feedback-author" className="block text-sm font-semibold text-foreground">
                  שם או כינוי (אופציונלי)
                </label>
                <Input
                  id="feedback-author"
                  type="text"
                  maxLength={50}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="למשל: דנה מ. — או השאירו ריק לשליחה אנונימית"
                  className="mt-1.5 bg-background"
                />
              </div>

              {/* Message textarea */}
              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="feedback-message"
                    className="block text-sm font-semibold text-foreground"
                  >
                    התגובה או המשוב שלך
                  </label>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {message.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <Textarea
                  id="feedback-message"
                  rows={4}
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (formError) {
                      setFormError(null);
                    }
                    if (submittedNotice) {
                      setSubmittedNotice(false);
                    }
                  }}
                  placeholder="שתפו מה עזר לכם, שאלה שתרצו שנרחיב עליה או הצעה לשיפור..."
                  className="mt-1.5 resize-none bg-background"
                />
              </div>

              {formError && (
                <p role="alert" className="mt-2.5 text-sm font-medium text-destructive">
                  {formError}
                </p>
              )}

              {submittedNotice && (
                <div
                  role="status"
                  className="mt-3 flex items-center gap-2 rounded-lg border border-calm-ok-border bg-calm-ok-bg px-3.5 py-2.5 text-sm font-medium text-calm-ok"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>תודה רבה! המשוב שלך פורסם ונשמר בהצלחה.</span>
                </div>
              )}

              <Button type="submit" size="lg" className="mt-5 w-full">
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>שליחת משוב ותגובה</span>
              </Button>

              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-attention" aria-hidden="true" />
                <span>
                  לשמירה על פרטיותכם, אנא הימנעו מכתיבת מספר תעודת זהות, טלפון או מידע רפואי
                  אישי מזהה. לפניות רפואיות אישיות יש לפנות לרופא המטפל.
                </span>
              </p>
            </form>
          </div>

          {/* Comments feed */}
          <div className="flex flex-col lg:col-span-7">
            {/* Filter tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="סינון תגובות לפי נושא"
                className="flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === "all"}
                  onClick={() => setActiveFilter("all")}
                  className={cn(
                    "cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                    activeFilter === "all"
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "border border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  הכול ({allEntries.length})
                </button>
                {FEEDBACK_CATEGORIES.map((item) => {
                  const count = allEntries.filter((e) => e.category === item.id).length;
                  const selected = activeFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveFilter(item.id)}
                      className={cn(
                        "cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                        selected
                          ? "bg-primary text-primary-foreground shadow-2xs"
                          : "border border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                      )}
                    >
                      {item.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comments cards */}
            <div className="mt-5 space-y-4">
              {filteredEntries.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
                  <p className="text-base font-semibold text-foreground">
                    עדיין אין תגובות בקטגוריה זו
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    היו הראשונים לשתף משוב או שאלה באמצעות הטופס לצד הרשימה.
                  </p>
                </div>
              ) : (
                filteredEntries.map((entry) => {
                  const isHelpful = helpfulIds.includes(entry.id);
                  const totalHelpful = entry.helpfulCount + (isHelpful ? 1 : 0);

                  return (
                    <article
                      key={entry.id}
                      className="rounded-xl border border-border bg-card p-5 shadow-2xs sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-base font-bold text-card-foreground">
                            {entry.author}
                          </span>
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                            {getCategoryLabel(entry.category)}
                          </span>
                          {entry.isUserCreated && (
                            <span className="rounded-full border border-calm-ok-border bg-calm-ok-bg px-2.5 py-0.5 text-xs font-medium text-calm-ok">
                              התגובה שלך
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <div
                            className="flex items-center gap-0.5"
                            aria-label={`דירוג ${entry.rating} מתוך 5`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={cn(
                                  "h-4 w-4",
                                  star <= entry.rating
                                    ? "fill-attention text-attention"
                                    : "text-muted-foreground/25",
                                )}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">{entry.dateLabel}</span>
                        </div>
                      </div>

                      <p className="mt-3 text-base leading-relaxed text-foreground/90">
                        {entry.message}
                      </p>

                      {entry.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {entry.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-border/80 bg-background px-2.5 py-0.5 text-xs text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                        <button
                          type="button"
                          onClick={() => handleToggleHelpful(entry.id)}
                          aria-pressed={isHelpful}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                            isHelpful
                              ? "bg-primary/12 text-primary"
                              : "text-muted-foreground hover:bg-accent hover:text-foreground",
                          )}
                        >
                          <ThumbsUp
                            className={cn("h-3.5 w-3.5", isHelpful && "fill-current")}
                            aria-hidden="true"
                          />
                          <span>הועיל לי ({totalHelpful})</span>
                        </button>

                        {entry.isUserCreated && (
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            aria-label="מחיקת התגובה שלך"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>מחיקה</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
