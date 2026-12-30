import { describe, expect, it } from 'vitest';
import criteria from '../helpers/brief-criteria.json';
import { assertCriterion } from '../helpers/assert-criterion';

const blocks = criteria.blocks as Record<string, string[]>;
const composed = criteria.composed as Record<string, string[]>;

describe('every block acceptance criterion', () => {
  for (const [name, items] of Object.entries(blocks)) {
    it.each(items.map((criterion, index) => ({ name, criterion, index })))('$name criterion $index', async ({ name: subject, criterion }) => {
      await assertCriterion(subject, criterion);
      expect(criterion.length).toBeGreaterThan(8);
    });
  }
});

describe('every composed family acceptance criterion', () => {
  for (const [name, items] of Object.entries(composed)) {
    it.each(items.map((criterion, index) => ({ name, criterion, index })))('$name criterion $index', async ({ name: subject, criterion }) => {
      await assertCriterion(subject, criterion);
      expect(criterion.length).toBeGreaterThan(8);
    });
  }
});
