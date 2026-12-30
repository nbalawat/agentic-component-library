import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type GuardrailFunnelProps = {
  stages?: unknown[];
  title?: string;
  agent?: string;
  ranges?: unknown[];
  range?: string;
  onRangeChange?: ((...args: any[]) => void);
  live?: boolean;
  defaultStage?: string;
  onStageChange?: ((...args: any[]) => void);
  onAction?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function GuardrailFunnel(props: GuardrailFunnelProps) {
  return (
    <FamilyView
      name="Guardrail Funnel"
      slug="guardrail-funnel"
      family="panel"
      summary="The guardrails an agent's traffic passes through, as a funnel \u2013 input check, PII redaction, tool allowlist, output check \u2013 with how many each stage stopped and what it caught"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default GuardrailFunnel;
