import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import catalog from '../../src/library/catalog.json';
import * as Library from '../../src/components/library';

const registry = Library as unknown as Record<string, unknown>;

function exportName(name: string) {
  return name.split(/[^A-Za-z0-9]+/).filter(Boolean).map((part) => part[0].toUpperCase() + part.slice(1)).join('');
}

function isComponent(value: unknown) {
  return typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value);
}

const VOID = new Set(['Checkbox', 'Select', 'Text Field', 'Text Area', 'Switch', 'Button', 'Icon Button', 'Avatar', 'Badge', 'Spinner', 'Skeleton', 'Separator', 'Kbd']);

function propsFor(name: string) {
  const base: Record<string, unknown> = {
    title: 'Example',
    name: 'Example',
    label: 'Example',
    code: 'const x = 1;',
    columns: [{ key: 'name', label: 'Name' }],
    rows: [{ id: 'r1', name: 'Row' }],
    steps: [{ id: 's1', title: 'Step', status: 'done' }],
    agents: [{ id: 'a1', name: 'Researcher', status: 'running', task: 'Compare' }],
    tasks: [{ id: 't1', title: 'Task', status: 'running', agentId: 'a1', start: 1 }],
    items: [{ id: 'i1', title: 'Item', status: 'done' }],
    queue: [],
    root: { id: 'root', name: 'Root', task: 'Run', status: 'done', children: [{ id: 'c1', name: 'Child', task: 'Child', status: 'done' }] },
    data: [{ value: 3 }, { value: 5 }],
    now: 10_000,
    checked: false,
    onCheckedChange: () => undefined,
  };
  if (!VOID.has(name)) base.children = 'Example';
  if (name === 'Select') base.children = undefined;
  return base;
}

describe('catalog accessibility', () => {
  it('exports every catalog component', () => {
    for (const item of catalog) {
      expect(isComponent(registry[exportName(item.name)]), item.name).toBe(true);
    }
  });

  it.each(catalog.map((item) => [item.name, item.slug]))('renders %s without axe violations', async (name) => {
    const Comp = registry[exportName(name)] as (props: Record<string, unknown>) => JSX.Element;
    const { container } = render(<Comp {...propsFor(name)} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
