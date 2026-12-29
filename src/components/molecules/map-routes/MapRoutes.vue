<template>
  <svg class="map-routes" data-routes :data-routes-count="props.routes.length" aria-hidden="true">
    <defs>
      <marker
        v-for="(route, index) in props.routes"
        :id="arrowId(index)"
        :key="route.key"
        viewBox="-6 -6 12 12"
        markerWidth="10"
        markerHeight="10"
        markerUnits="userSpaceOnUse"
        orient="auto"
      >
        <path d="M-3 -4 L4 0 L-3 4 Z" :fill="route.color" class="map-routes__arrow" />
      </marker>
    </defs>

    <g
      v-for="(route, index) in props.routes"
      :key="route.key"
      class="map-routes__route"
      :class="{
        'map-routes__route--current': route.current,
        'map-routes__route--aside': someCurrent && !route.current,
      }"
      :data-route="route.key"
    >
      <template v-for="(leg, legIndex) in route.legs" :key="legIndex">
        <polyline class="map-routes__halo" :points="pointsOf(leg)" />
        <polyline class="map-routes__line" :points="pointsOf(leg)" :stroke="route.color" />
        <polyline
          class="map-routes__arrows"
          :points="pointsOf(leg)"
          :marker-mid="`url(#${arrowId(index)})`"
        />
      </template>
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ScreenPoint } from '../../../services/current-point/index';
import type { MapRoutesProps } from './MapRoutes.types';

const props = defineProps<MapRoutesProps>();

/** One set of markers per instance: two MapGrids on a page must not share an id. */
const instance = Math.random().toString(36).slice(2, 10);
const arrowId = (index: number): string => `mapgrid-route-arrow-${instance}-${index}`;

const someCurrent = computed(() => props.routes.some((route) => route.current));

const pointsOf = (leg: ScreenPoint[]): string =>
  leg.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
</script>

<script lang="ts">
export default {
  name: 'MapRoutes',
};
</script>

<style scoped>
.map-routes {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  z-index: 1;
  overflow: visible;
  pointer-events: none;
}

.map-routes polyline {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.map-routes__halo {
  stroke: var(--white, #fff);
  stroke-width: 6px;
  opacity: 0.7;
}

.map-routes__line {
  stroke-width: 3px;
}

.map-routes__arrows {
  stroke: none;
}

.map-routes__arrow {
  stroke: var(--white, #fff);
  stroke-width: 1.5px;
  paint-order: stroke fill;
}

.map-routes__route--aside {
  opacity: 0.4;
}
</style>
