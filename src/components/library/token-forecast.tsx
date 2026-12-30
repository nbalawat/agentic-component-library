import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TokenForecastProps = {
  title?: string;
  points?: unknown[];
  events?: unknown[];
  periods?: unknown[];
  period?: string;
  onPeriodChange?: ((...args: any[]) => void);
  usedLabel?: string;
  forecastLabel?: string;
  likelyLabel?: string;
  possibleLabel?: string;
  unit?: string;
  format?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function TokenForecast(props: TokenForecastProps) {
  return (
    <FamilyView
      name="Token Forecast"
      slug="token-forecast"
      family="list"
      summary="What your agents used week by week and where it's heading \u2013 the line turning pink once a model joined, and a fan of the likely and possible forecast"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TokenForecast;
