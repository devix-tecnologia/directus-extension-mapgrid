import type { MapRoutesType } from './MapRoutes.types';

export const generateMockData = (): MapRoutesType => ({
  props: {
    routes: [
      {
        key: 'RQP4C58',
        color: '#0072b2',
        current: true,
        legs: [
          [
            { x: 30, y: 140 },
            { x: 70, y: 115 },
            { x: 110, y: 90 },
          ],
          [
            { x: 110, y: 90 },
            { x: 200, y: 110 },
          ],
        ],
      },
      {
        key: 'MTA7B21',
        color: '#d55e00',
        current: false,
        legs: [
          [
            { x: 40, y: 30 },
            { x: 150, y: 50 },
            { x: 280, y: 150 },
          ],
        ],
      },
    ],
  },
  models: {},
  emits: {},
});
