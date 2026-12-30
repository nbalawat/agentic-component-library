import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ModelPickerProps = {
  models?: unknown[];
  value?: string;
  defaultValue?: string;
  onChange?: ((...args: any[]) => void);
  thinking?: boolean;
  defaultThinking?: boolean;
  onThinkingChange?: ((...args: any[]) => void);
  webSearch?: boolean;
  defaultWebSearch?: boolean;
  onWebSearchChange?: ((...args: any[]) => void);
  effort?: string;
  defaultEffort?: string;
  onEffortChange?: ((...args: any[]) => void);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  align?: string;
  side?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ModelPicker(props: ModelPickerProps) {
  return (
    <FamilyView
      name="Model Picker"
      slug="model-picker"
      family="chat"
      summary="The model menu of an AI chat \u2013 point at a model and its speed, quality and cost bars fill, switch on extended thinking and its effort unfolds, with first-token time and price"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ModelPicker;
