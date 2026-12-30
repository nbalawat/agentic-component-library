import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type StepperFormProps = {
  steps?: unknown[];
  initialValues?: unknown;
  onComplete?: ((...args: any[]) => void);
  initialStep?: number;
  step?: number;
  onStepChange?: ((...args: any[]) => void);
  submitLabel?: string;
  submittingLabel?: string;
  success?: ((...args: any[]) => void);
  className?: string;
  StepperField?: unknown;
  StepperInput?: unknown;
  StepperTags?: unknown;
  StepperChoices?: unknown;
  StepperReview?: unknown;
  children?: React.ReactNode;
};

export function StepperForm(props: StepperFormProps) {
  return (
    <FamilyView
      name="Stepper Form"
      slug="stepper-form"
      family="list"
      summary="A multi-step flow for onboarding and setup \u2013 steps that fill and check off, sliding steps, a card that morphs to each step, inline validation and a success state"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default StepperForm;
