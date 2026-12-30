import type { ComponentType } from 'react';
import { SCREEN_CATALOG } from '../../src/screens/catalog';
import * as Screens from '../../src/screens';

export const SCREEN_COMPONENTS = Object.fromEntries(
  SCREEN_CATALOG.map((item) => [item.slug, (Screens as Record<string, ComponentType<Record<string, unknown>>>)[item.exportName]]),
) as Record<string, ComponentType<Record<string, unknown>>>;

export const LOADING_EMPTY_SLUGS = SCREEN_CATALOG.filter(
  (item) => !['onboarding', 'onboarding-brand', 'onboarding-ready', 'onboarding-tone', 'onboarding-website'].includes(item.slug),
).map((item) => item.slug);
