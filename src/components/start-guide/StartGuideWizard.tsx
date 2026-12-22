"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Bar } from "@/components/ui/Bar";
import { OptionCard } from "@/components/welcome/OnboardingWizard";
import {
  BUDGET_OPTIONS,
  DECISION_OPTIONS,
  isBusinessDecided,
  PREFERENCE_OPTIONS,
  STUCK_OPTIONS,
  suggestDecisionFromBusinessStage,
  WEEKLY_HOURS_OPTIONS,
  type BusinessDecision,
  type StartBudget,
  type StuckPoint,
  type WeeklyHours,
} from "@/lib/start-guide";
import type { SideBusinessType } from "@/lib/side-business-ideas";
import type { BusinessStage } from "@/lib/supabase/types";
import { StartGuideResult } from "./StartGuideResult";

const TOTAL_QUESTIONS = 4;

export function StartGuideWizard({
  businessStage,
  industry,
}: {
  businessStage: BusinessStage;
  industry: string | null;
}) {
  const [step, setStep] = useState(0);
  // 事業の段階から自動で選んでおく(画面でいつでも変更できる)
  const [decision, setDecision] = useState<BusinessDecision | "">(
    suggestDecisionFromBusinessStage(businessStage) ?? "",
  );
  const [hours, setHours] = useState<WeeklyHours | "">("");
  const [budget, setBudget] = useState<StartBudget | "">("");
  const [stuck, setStuck] = useState<StuckPoint | null>(null);
  const [preference, setPreference] = useState<SideBusinessType | null>(null);

  const decided = decision !== "" && isBusinessDecided(decision);

  /** Q1を変えたら、Q4の答えはリセットする(Q4の内容がQ1で変わるため) */
  function handleDecisionChange(value: BusinessDecision) {
    if (value === decision) return;
    setDecision(value);
    setStuck(null);
    setPreference(null);
  }

  function canProceed(): boolean {
    switch (step) {
      case 0:
        return decision !== "";
      case 1:
        return hours !== "";
      case 2:
        return budget !== "";
      case 3:
        return decided ? stuck !== null : preference !== null;
      default:
        return true;
    }
  }

  function handleBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  function handleNext() {
    if (!canProceed()) return;
    setStep((s) => Math.min(TOTAL_QUESTIONS, s + 1));
  }

  if (step === TOTAL_QUESTIONS && decision !== "" && hours !== "" && budget !== "") {
    return (
      <StartGuideResult
        answers={{
          decision,
          hours,
          budget,
          stuck: decided ? stuck : null,
          preference: decided ? null : preference,
        }}
        industry={industry}
        onRestart={() => setStep(0)}
      />
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>起業スタート診断</span>
          <span>
            {step + 1} / {TOTAL_QUESTIONS}
          </span>
        </div>
        <Bar value={step + 1} max={TOTAL_QUESTIONS} />
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        {step === 0 ? (
          <QuestionOptions
            legend="事業は決まってる？"
            options={DECISION_OPTIONS}
            value={decision}
            onChange={handleDecisionChange}
          />
        ) : null}

        {step === 1 ? (
          <QuestionOptions
            legend="週にどれくらい使える？"
            options={WEEKLY_HOURS_OPTIONS}
            value={hours}
            onChange={setHours}
          />
        ) : null}

        {step === 2 ? (
          <QuestionOptions
            legend="最初に使えるお金は？"
            options={BUDGET_OPTIONS}
            value={budget}
            onChange={setBudget}
          />
        ) : null}

        {step === 3 && decided ? (
          <QuestionOptions
            legend="今どこで止まってる？"
            options={STUCK_OPTIONS}
            value={stuck}
            onChange={setStuck}
          />
        ) : null}

        {step === 3 && !decided ? (
          <QuestionOptions
            legend="どれなら苦じゃない？"
            options={PREFERENCE_OPTIONS}
            value={preference}
            onChange={setPreference}
          />
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        {step > 0 ? (
          <button
            type="button"
            onClick={handleBack}
            aria-label="戻る"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-surface-muted"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
        ) : null}
        <button
          type="button"
          onClick={handleNext}
          disabled={!canProceed()}
          className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          次へ
        </button>
      </div>
    </div>
  );
}

function QuestionOptions<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T | "" | null;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-base font-semibold text-foreground">{legend}</legend>
      {options.map((option) => (
        <OptionCard
          key={option.value}
          label={option.label}
          selected={value === option.value}
          onClick={() => onChange(option.value)}
        />
      ))}
    </fieldset>
  );
}
