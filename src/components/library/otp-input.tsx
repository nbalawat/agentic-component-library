import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type OTPInputProps = {
  length?: number;
  separator?: unknown;
  numeric?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: ((...args: any[]) => void);
  onComplete?: ((...args: any[]) => void);
  status?: string;
  errorMessage?: React.ReactNode;
  clearOnError?: boolean;
  successLabel?: string;
  onResend?: ((...args: any[]) => void);
  resendIn?: number;
  align?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  label?: string;
  className?: string;
  children?: React.ReactNode;
};

export function OTPInput(props: OTPInputProps) {
  return (
    <FamilyView
      name="OTP Input"
      slug="otp-input"
      family="field"
      summary="The verification code field done right \u2013 a gliding focus ring, paste and SMS autofill, a calm shake on errors and a morph into Verified"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default OTPInput;
