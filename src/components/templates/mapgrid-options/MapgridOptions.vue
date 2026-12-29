<template>
  <!--
    The configuration is the Directus layouts' own. Their panel mounts here
    bound to the SAME state that draws the area, because both are born in the
    `setup()` of `src/index.ts` — which Directus hands to the component and to
    the panel. Creating our own wrapper here would give separate state and one
    extra fetch.
  -->
  <!--
    The classes exist so the e2e has somewhere to start. Inside each section
    what draws is the Directus panel, whose labels change with locale and
    version; searching for "Map" in the page text would match half the screen.
    Same choice as the area panes, `.mapgrid-pane--map` and `.mapgrid-pane--grid`.
  -->
  <v-detail class="mapgrid-option mapgrid-option--map full" icon="map" :label="t('optionMapSection')">
    <div class="mapgrid-option__fields">
      <component :is="map?.optionsComponent" v-if="map?.optionsComponent" v-bind="map.state" />
      <p v-else class="no-panel">{{ t('optionPanelMissing') }}</p>
    </div>
  </v-detail>

  <v-detail
    class="mapgrid-option mapgrid-option--grid full"
    icon="table_rows"
    :label="t('optionGridSection')"
  >
    <div class="mapgrid-option__fields">
      <component :is="grid?.optionsComponent" v-if="grid?.optionsComponent" v-bind="grid.state" />
      <p v-else class="no-panel">{{ t('optionPanelMissing') }}</p>
    </div>
  </v-detail>

  <v-detail
    class="mapgrid-option mapgrid-option--zoom full"
    icon="zoom_in"
    :label="t('optionZoomOnClick')"
  >
    <div class="field">
      <v-checkbox v-model="zoomOnClick" :label="t('optionZoomOnClickLabel')" />
    </div>
  </v-detail>

  <v-detail
    class="mapgrid-option mapgrid-option--playback full"
    icon="play_circle"
    :label="t('optionPlayback')"
  >
    <div class="field">
      <v-input
        v-model="playbackInterval"
        type="number"
        min="1"
        step="1"
        :label="t('optionPlaybackInterval')"
      />
    </div>
    <div class="field">
      <p class="field-label">{{ t('optionPlaybackTiming') }}</p>
      <v-select v-model="playbackTiming" class="mapgrid-option__timing" :items="timingItems" />
    </div>
    <template v-if="playbackTiming === 'realtime'">
      <div class="field">
        <p class="field-label">{{ t('optionPlaybackSpeed') }}</p>
        <v-select v-model="playbackSpeed" class="mapgrid-option__speed" :items="speedItems" />
      </div>
    </template>
    <div class="field">
      <p class="field-label">{{ t('optionPlaybackTimeField') }}</p>
      <field-path-select
        v-model="playbackTimeField"
        class="mapgrid-option__time-field"
        :collection="props.collection"
        :fields="fields"
        :nodes-of="nodesFor(isTemporal)"
        :placeholder="t('optionNone')"
        clearable
      />
      <small v-if="!props.playbackTimeField" class="hint" data-time-field-hint>
        {{
          suggestedTimeField
            ? t('optionTimeFieldSuggested', { field: suggestedTimeField })
            : t('optionTimeFieldNone')
        }}
      </small>
    </div>
  </v-detail>

  <v-detail
    class="mapgrid-option mapgrid-option--heading full"
    icon="navigation"
    :label="t('optionHeading')"
  >
    <div class="field">
      <p class="field-label">{{ t('optionHeadingSource') }}</p>
      <v-select v-model="headingSource" class="mapgrid-option__heading-source" :items="headingItems" />
    </div>
    <div v-if="headingSource === 'field'" class="field">
      <p class="field-label">{{ t('optionHeadingField') }}</p>
      <field-path-select
        v-model="headingField"
        class="mapgrid-option__heading-field"
        :collection="props.collection"
        :fields="fields"
        :nodes-of="nodesFor(isNumeric)"
        :placeholder="t('optionNone')"
      />
    </div>
  </v-detail>

  <v-detail class="mapgrid-option mapgrid-option--routes full" icon="route" :label="t('optionRoutes')">
    <div class="field">
      <p class="field-label">{{ t('optionRouteField') }}</p>
      <field-path-select
        v-model="routeField"
        class="mapgrid-option__route-field"
        :collection="props.collection"
        :fields="fields"
        :nodes-of="nodesFor(isJoinable)"
        :placeholder="t('optionNone')"
        clearable
      />
      <small class="hint" data-route-field-hint>
        {{ t('optionRouteFieldHint') }}
        <template v-if="props.routeField && !props.playbackTimeField && !suggestedTimeField">
          {{ t('optionRouteFieldNoTime') }}
        </template>
      </small>
    </div>
  </v-detail>

  <v-detail class="mapgrid-option mapgrid-option--trail full" icon="timeline" :label="t('optionTrail')">
    <div class="field">
      <v-input
        v-model="trailLength"
        type="number"
        min="0"
        :max="MAX_TRAIL_LENGTH"
        step="1"
        :label="t('optionTrailLength')"
      />
    </div>
  </v-detail>

  <v-detail class="mapgrid-option mapgrid-option--card full" icon="badge" :label="t('optionCard')">
    <div class="field">
      <v-checkbox v-model="showCard" :label="t('optionShowCard')" />
    </div>
    <template v-if="showCard">
      <div class="field">
        <p class="field-label">{{ t('optionCardImageField') }}</p>
        <field-path-select
          v-model="cardImageField"
          class="mapgrid-option__card-image"
          :collection="props.collection"
          :fields="fields"
          :nodes-of="nodesFor(isFile)"
          :placeholder="t('optionNone')"
          clearable
        />
      </div>
      <div class="field">
        <p class="field-label">{{ t('optionCardFields') }}</p>
        <card-rows-editor
          v-model="cardRows"
          class="mapgrid-option__card-rows"
          :collection="props.collection"
          :label-for="labelFor"
        />
      </div>
    </template>
  </v-detail>

  <v-detail class="mapgrid-option mapgrid-option--tour full" icon="tour" :label="t('optionTour')">
    <div class="field">
      <v-checkbox v-model="tourOnFirstVisit" :label="t('optionTourOnFirstVisit')" />
    </div>
  </v-detail>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { HeadingSource, PlaybackTiming } from '../../../contract/index';
import { type CardRowOption, CardRows } from '../../../services/card-rows/index';
import type { CatalogField } from '../../../services/field-catalog/index';
import { FieldTree, type FieldTreeNode } from '../../../services/field-tree/index';
import {
  PLAYBACK_SPEEDS,
  PLAYBACK_TIMINGS,
  PlaybackTempo,
} from '../../../services/playback-tempo/index';
import { HEADING_SOURCES, RecordHeading } from '../../../services/record-heading/index';
import { RecordInstants, TEMPORAL_FIELD_TYPES } from '../../../services/record-instants/index';
import { MAX_TRAIL_LENGTH, TrailPath } from '../../../services/trail-path/index';
import { MESSAGES } from '../../../shared/messages';
import { CardRowsEditor } from '../../molecules/card-rows-editor/index';
import { type FieldPathOption, FieldPathSelect } from '../../molecules/field-path-select/index';
import type { MapgridOptionsEmits, MapgridOptionsProps } from './MapgridOptions.types';

const props = defineProps<MapgridOptionsProps>();

const emit = defineEmits<MapgridOptionsEmits>();

const { t } = useI18n({ useScope: 'local', messages: MESSAGES });

const grid = computed(() => props.grid);
const map = computed(() => props.map);

const zoomOnClick = computed<boolean | undefined, unknown>({
  get: () => props.zoomOnClick,
  set: (value) => emit('update:zoomOnClick', Boolean(value)),
});

/** A second is the floor: below it a step outruns the map's camera animation. */
const DEFAULT_PLAYBACK_SECONDS = 2;

const playbackInterval = computed<number, unknown>({
  get: () => props.playbackInterval ?? DEFAULT_PLAYBACK_SECONDS,
  set: (value) => emit('update:playbackInterval', Math.max(1, Math.round(Number(value) || 0))),
});

const tempo = new PlaybackTempo();
const heading = new RecordHeading();
const trail = new TrailPath();

const TIMING_LABEL: Record<PlaybackTiming, 'timingFixed' | 'timingRealtime'> = {
  fixed: 'timingFixed',
  realtime: 'timingRealtime',
};
const timingItems = computed(() =>
  PLAYBACK_TIMINGS.map((value) => ({ text: t(TIMING_LABEL[value]), value }))
);
const playbackTiming = computed<PlaybackTiming, unknown>({
  get: () => tempo.timingFrom(props.playbackTiming),
  set: (value) => emit('update:playbackTiming', tempo.timingFrom(value)),
});

const speedItems = PLAYBACK_SPEEDS.map((value) => ({ text: `${value}×`, value }));
const playbackSpeed = computed<number, unknown>({
  get: () => tempo.speedFrom(props.playbackSpeed),
  set: (value) => emit('update:playbackSpeed', tempo.speedFrom(Number(value))),
});

const fields = computed(() => props.fieldsWithRelated ?? props.fieldsInCollection ?? []);

/** Without the app's schema (a story, a test), the collection's own fields and no relations. */
const tree = computed(
  () =>
    new FieldTree(
      props.fieldTreeSource ?? {
        fieldsOf: () => (props.fieldsInCollection ?? []) as CatalogField[],
        relatedCollectionOf: () => null,
      }
    )
);
const nodesFor =
  (accept: (field: FieldPathOption) => boolean) =>
  (collection: string, parent?: FieldTreeNode): FieldTreeNode[] =>
    tree.value.children(collection, { accept: accept as (field: CatalogField) => boolean }, parent);

const isTemporal = (field: FieldPathOption): boolean => TEMPORAL_FIELD_TYPES.includes(field.type);
const NUMERIC_TYPES = ['integer', 'bigInteger', 'float', 'decimal'];
const isNumeric = (field: FieldPathOption): boolean => NUMERIC_TYPES.includes(field.type);
/** What tells one vehicle, one trip, one person from another: a text, a number or a key. */
const JOINABLE_TYPES = ['string', 'integer', 'bigInteger', 'uuid'];
const isJoinable = (field: FieldPathOption): boolean =>
  JOINABLE_TYPES.includes(field.type) && !isFile(field);
const isFile = (field: FieldPathOption): boolean =>
  field.type === 'uuid' &&
  (field.meta?.special?.includes('file') === true || field.meta?.interface === 'file-image');
/** Shown, never written: the clock only reads the sort when nothing was chosen. */
const suggestedTimeField = computed(() =>
  new RecordInstants({
    peek: () => undefined,
    load: async () => new Map(),
    clear: () => {},
  }).suggestedField(props.sort, fields.value)
);

const playbackTimeField = computed<string | null, unknown>({
  get: () => props.playbackTimeField || null,
  set: (value) => emit('update:playbackTimeField', typeof value === 'string' ? value : ''),
});

const HEADING_LABEL: Record<HeadingSource, 'headingOff' | 'headingField' | 'headingComputed'> = {
  off: 'headingOff',
  field: 'headingField',
  computed: 'headingComputed',
};
const headingItems = computed(() =>
  HEADING_SOURCES.map((value) => ({ text: t(HEADING_LABEL[value]), value }))
);
const headingSource = computed<HeadingSource, unknown>({
  get: () => heading.sourceFrom(props.headingSource),
  set: (value) => emit('update:headingSource', heading.sourceFrom(value)),
});
const headingField = computed<string | null, unknown>({
  get: () => props.headingField || null,
  set: (value) => emit('update:headingField', typeof value === 'string' ? value : ''),
});

const routeField = computed<string | null, unknown>({
  get: () => props.routeField || null,
  set: (value) => emit('update:routeField', typeof value === 'string' ? value : ''),
});

const trailLength = computed<number, unknown>({
  get: () => trail.lengthFrom(props.trailLength),
  set: (value) => emit('update:trailLength', trail.lengthFrom(Number(value))),
});

const showCard = computed<boolean, unknown>({
  get: () => props.showCard === true,
  set: (value) => emit('update:showCard', Boolean(value)),
});
const cardImageField = computed<string | null, unknown>({
  get: () => props.cardImageField || null,
  set: (value) => emit('update:cardImageField', typeof value === 'string' ? value : ''),
});
const tourOnFirstVisit = computed<boolean, unknown>({
  get: () => props.tourOnFirstVisit === true,
  set: (value) => emit('update:tourOnFirstVisit', Boolean(value)),
});

const cardLines = new CardRows();
/** A preset from before the lines shows its fields as lines; editing writes the lines. */
const cardRows = computed<CardRowOption[], CardRowOption[]>({
  get: () => cardLines.optionsFrom({ cardRows: props.cardRows, cardFields: props.cardFields }),
  set: (value) => emit('update:cardRows', value),
});
const labelFor = (template: string): string => {
  const [first] = cardLines.fieldsOf([template]);
  if (!first) return '';
  return fields.value.find((field) => field.field === first)?.name?.trim() || first;
};
</script>

<style scoped>
.field {
  margin-top: var(--form-vertical-gap);
}

/* the same grid as the Directus panel, so their `.field`s fit in the section */
.mapgrid-option__fields {
  display: grid;
  grid-template-columns: [start] minmax(0, 1fr) [half] minmax(0, 1fr) [full];
  gap: var(--theme--form--row-gap) var(--theme--form--column-gap);
  margin-top: var(--theme--form--row-gap);
}

.field-label {
  margin-block-end: 4px;
  color: var(--theme--foreground-subdued);
}

.hint {
  display: block;
  margin-block-start: 4px;
  color: var(--theme--foreground-subdued);
}

.no-panel {
  color: var(--theme--foreground-subdued);
  font-style: italic;
}
</style>
