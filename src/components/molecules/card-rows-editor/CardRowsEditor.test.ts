// @vitest-environment happy-dom
import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { directusComponentStubs } from '../../../mocks/directus-mocks';
import type { CardRowOption } from '../../../services/card-rows/index';
import CardRowsEditor from './CardRowsEditor.vue';

const ROWS: CardRowOption[] = [
  { template: '{{smartphone.brand}} {{smartphone.model}}', label: 'Device' },
  { template: '{{tracked_at}}' },
];

const editor = (rows: CardRowOption[] = ROWS) =>
  mount(CardRowsEditor, {
    props: { collection: 'tracking', modelValue: rows, labelFor: () => 'Tracked at' },
    global: { components: directusComponentStubs },
  });

const written = (wrapper: ReturnType<typeof editor>) =>
  wrapper.emitted('update:modelValue')?.slice(-1)[0]?.[0];

describe('CardRowsEditor', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a line per row, the label empty showing the one it would get', () => {
    const wrapper = editor();

    expect(wrapper.findAll('[data-card-row]')).toHaveLength(2);
    const label = wrapper.findAll('[data-card-row-label] input')[1];
    expect(label?.attributes('placeholder')).toBe('Tracked at');
  });

  it('edits a line template and its label', async () => {
    const wrapper = editor();

    await wrapper.findAll('[data-card-row-template]')[1]?.setValue('{{speed_kmh}} km/h');
    vi.advanceTimersByTime(400);
    expect(written(wrapper)).toEqual([ROWS[0], { template: '{{speed_kmh}} km/h' }]);

    await wrapper.findAll('[data-card-row-label] input')[1]?.setValue('Speed');
    vi.advanceTimersByTime(400);
    expect(written(wrapper)).toEqual([ROWS[0], { template: '{{tracked_at}}', label: 'Speed' }]);
  });

  it('writes once when the typing rests, not at every key', async () => {
    const wrapper = editor();
    const label = wrapper.findAll('[data-card-row-label] input')[1];

    await label?.setValue('S');
    vi.advanceTimersByTime(399);
    await label?.setValue('Sp');
    vi.advanceTimersByTime(399);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    vi.advanceTimersByTime(1);
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1);
    expect(written(wrapper)).toEqual([ROWS[0], { template: '{{tracked_at}}', label: 'Sp' }]);
  });

  it('rests for as long as it is told to', async () => {
    const wrapper = editor();
    await wrapper.setProps({ writeDelayMs: 50 });

    await wrapper.findAll('[data-card-row-label] input')[1]?.setValue('Speed');
    vi.advanceTimersByTime(50);

    expect(wrapper.emitted('update:modelValue')).toHaveLength(1);
  });

  it('keeps what was being typed when a line is moved before the rest ends', async () => {
    const wrapper = editor();

    await wrapper.findAll('[data-card-row-label] input')[1]?.setValue('Speed');
    await wrapper.findAll('[data-card-row-down]')[0]?.trigger('click');

    expect(written(wrapper)).toEqual([{ template: '{{tracked_at}}', label: 'Speed' }, ROWS[0]]);
  });

  it('adds, removes and moves lines', async () => {
    const wrapper = editor();

    await wrapper.get('[data-card-row-add]').trigger('click');
    expect(written(wrapper)).toEqual([...ROWS, { template: '' }]);

    await wrapper.findAll('[data-card-row-down]')[0]?.trigger('click');
    expect(written(wrapper)).toEqual([ROWS[1], ROWS[0]]);

    await wrapper.findAll('[data-card-row-remove]')[0]?.trigger('click');
    expect(written(wrapper)).toEqual([ROWS[1]]);
  });
});
