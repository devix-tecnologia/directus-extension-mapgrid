import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect } from 'storybook/test';
import { generateMockData } from './MapRoutes.mock';
import MapRoutes from './MapRoutes.vue';

const meta: Meta<typeof MapRoutes> = {
  title: '02 - Molecules/MapRoutes',
  component: MapRoutes,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The routes of the loaded page: the records that share a value of the joining field, joined in time order, one colour per route and arrows along it. The route of the current record stands out.',
      },
    },
  },
  decorators: [
    () => ({
      template:
        '<div style="position: relative; width: 320px; height: 180px; background: #dfe7ef;"><story /></div>',
    }),
  ],
} satisfies Meta<typeof MapRoutes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoRoutes: Story = {
  args: { ...generateMockData().props },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelectorAll('[data-route]')).toHaveLength(2);
  },
};

export const NoCurrentRoute: Story = {
  args: {
    routes: generateMockData().props.routes.map((route) => ({ ...route, current: false })),
  },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelectorAll('.map-routes__route--aside')).toHaveLength(0);
  },
};
