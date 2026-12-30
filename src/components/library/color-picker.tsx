import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ColorPickerProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: ((...args: any[]) => void);
  alpha?: boolean;
  presets?: unknown;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  label?: string;
  showValue?: boolean;
  size?: string;
  side?: string;
  align?: string;
  name?: string;
  button?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function ColorPicker(props: ColorPickerProps) {
  return (
    <FamilyView
      name="Color Picker"
      slug="color-picker"
      family="field"
      summary="A swatch button that opens a color card \u2013 saturation, brightness, hue and optional opacity, a hex field that also reads rgb(), and named presets"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ColorPicker;
