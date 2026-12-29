// @vitest-environment happy-dom
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { generateMockData } from './MapRoutes.mock';
import MapRoutes from './MapRoutes.vue';

const drawn = (routes = generateMockData().props.routes) => mount(MapRoutes, { props: { routes } });

describe('MapRoutes', () => {
  it('draws one group per route, named by the value its records share', () => {
    const groups = drawn().findAll('[data-route]');

    expect(groups.map((group) => group.attributes('data-route'))).toEqual(['RQP4C58', 'MTA7B21']);
  });

  it('draws every leg of a route in its own colour', () => {
    const [first, second] = drawn().findAll('[data-route]');

    expect(first?.findAll('.map-routes__line')).toHaveLength(2);
    expect(first?.get('.map-routes__line').attributes('stroke')).toBe('#0072b2');
    expect(second?.get('.map-routes__line').attributes('stroke')).toBe('#d55e00');
  });

  it('repeats an arrow of the route colour along each leg', () => {
    const wrapper = drawn();
    const arrows = wrapper.get('[data-route="MTA7B21"] .map-routes__arrows');
    const marker = arrows.attributes('marker-mid')?.match(/^url\(#(.+)\)$/)?.[1];

    expect(marker).toBeTruthy();
    expect(wrapper.get(`[id="${marker}"] path`).attributes('fill')).toBe('#d55e00');
  });

  it('steps the other routes back when the current record is on one', () => {
    const wrapper = drawn();

    expect(wrapper.get('[data-route="RQP4C58"]').classes()).toContain('map-routes__route--current');
    expect(wrapper.get('[data-route="MTA7B21"]').classes()).toContain('map-routes__route--aside');
  });

  it('steps no route back while the current record is on none', () => {
    const routes = generateMockData().props.routes.map((route) => ({ ...route, current: false }));

    expect(drawn(routes).findAll('.map-routes__route--aside')).toHaveLength(0);
  });

  it('draws nothing without routes', () => {
    expect(drawn([]).findAll('[data-route]')).toHaveLength(0);
  });
});
