<template>
  <div class="map-toolbar">
    <v-button
      v-tooltip="withKey('navFirst', 'first')"
      class="map-toolbar__button"
      data-control="first"
      icon
      rounded
      small
      secondary
      :disabled="cannotGoBack"
      @click="emit('first')"
    >
      <v-icon name="first_page" small />
    </v-button>

    <v-button
      v-tooltip="withKey('navPrevious', 'previous')"
      class="map-toolbar__button"
      data-control="previous"
      icon
      rounded
      small
      secondary
      :disabled="cannotGoBack"
      @click="emit('previous')"
    >
      <v-icon name="chevron_left" small />
    </v-button>

    <v-button
      v-tooltip="withKey(props.playing === true ? 'playbackStop' : 'playbackPlay', 'playback')"
      class="map-toolbar__button"
      data-control="playback"
      icon
      rounded
      small
      secondary
      :disabled="props.playing !== true && cannotGoForward"
      @click="togglePlayback"
    >
      <v-icon :name="props.playing === true ? 'stop' : 'play_arrow'" small />
    </v-button>

    <v-button
      v-tooltip="withKey('navNext', 'next')"
      class="map-toolbar__button"
      data-control="next"
      icon
      rounded
      small
      secondary
      :disabled="cannotGoForward"
      @click="emit('next')"
    >
      <v-icon name="chevron_right" small />
    </v-button>

    <v-button
      v-tooltip="withKey('navLast', 'last')"
      class="map-toolbar__button"
      data-control="last"
      icon
      rounded
      small
      secondary
      :disabled="cannotGoForward"
      @click="emit('last')"
    >
      <v-icon name="last_page" small />
    </v-button>

    <v-button
      v-tooltip="t(TRACKING_LABEL[tracking])"
      class="map-toolbar__button"
      data-control="tracking"
      icon
      rounded
      small
      secondary
      @click="emit('update:tracking', policy.cycle(tracking))"
    >
      <v-icon :name="TRACKING_ICON[tracking]" small />
    </v-button>

    <v-button
      v-tooltip="t('measure')"
      class="map-toolbar__button"
      :class="{ 'map-toolbar__button--active': props.measuring === true }"
      data-control="measure"
      icon
      rounded
      small
      secondary
      :aria-pressed="props.measuring === true"
      @click="emit('measure')"
    >
      <v-icon name="straighten" small />
    </v-button>

    <v-button
      v-tooltip="t('resetView')"
      class="map-toolbar__button"
      data-control="reset"
      icon
      rounded
      small
      secondary
      @click="emit('reset')"
    >
      <v-icon name="zoom_out_map" small />
    </v-button>

    <v-menu v-if="tourScripts.length > 1" placement="bottom-end" show-arrow>
      <template #activator="{ toggle }">
        <v-button
          v-tooltip="t('tourStart')"
          class="map-toolbar__button"
          data-control="tour"
          icon
          rounded
          small
          secondary
          @click="toggle"
        >
          <v-icon name="help_outline" small />
        </v-button>
      </template>
      <v-list>
        <v-list-item
          v-for="script in tourScripts"
          :key="script"
          clickable
          :data-tour-script="script"
          @click="emit('tour', script)"
        >
          {{ t(TOUR_SCRIPT_LABEL[script]) }}
        </v-list-item>
      </v-list>
    </v-menu>
    <v-button
      v-else
      v-tooltip="t('tourStart')"
      class="map-toolbar__button"
      data-control="tour"
      icon
      rounded
      small
      secondary
      @click="emit('tour', tourScripts[0] ?? 'use')"
    >
      <v-icon name="help_outline" small />
    </v-button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { type CameraTracking, CameraTrackingPolicy } from '../../../services/camera-tracking/index';
import type { NavigationAction } from '../../../services/keyboard-navigation/index';
import type { TourScriptId } from '../../../services/onboarding-tour/index';
import { MESSAGES } from '../../../shared/messages';
import type { MapToolbarEmits, MapToolbarProps } from './MapToolbar.types';

const props = defineProps<MapToolbarProps>();
const emit = defineEmits<MapToolbarEmits>();

const { t } = useI18n({ useScope: 'local', messages: MESSAGES });

const policy = new CameraTrackingPolicy();

const TRACKING_ICON: Record<CameraTracking, string> = {
  off: 'gps_off',
  follow: 'gps_not_fixed',
  center: 'gps_fixed',
};

const TRACKING_LABEL: Record<CameraTracking, 'trackingOff' | 'trackingFollow' | 'trackingCenter'> =
  {
    off: 'trackingOff',
    follow: 'trackingFollow',
    center: 'trackingCenter',
  };

const tracking = computed<CameraTracking>(() => policy.from(props.tracking));

const TOUR_SCRIPT_LABEL: Record<TourScriptId, 'tourScriptUse' | 'tourScriptAdjust'> = {
  use: 'tourScriptUse',
  adjust: 'tourScriptAdjust',
};

const tourScripts = computed<readonly TourScriptId[]>(() => props.tourScripts ?? ['use']);

/** The keyboard help, by control — the keys themselves live in `KeyboardNavigation`. */
const SHORTCUT_LABEL: Record<NavigationAction, string> = {
  first: 'shortcutFirst',
  last: 'shortcutLast',
  next: 'shortcutNext',
  playback: 'shortcutPlayback',
  previous: 'shortcutPrevious',
};

const withKey = (label: string, control: NavigationAction): string =>
  `${t(label)} (${t(SHORTCUT_LABEL[control])})`;

/** One button for the two controls: it shows, and asks for, whichever is possible now. */
const togglePlayback = (): void => {
  if (props.playing === true) emit('stop');
  else emit('play');
};

const cannotGoBack = computed(() => props.atStart === true || props.loading === true);
const cannotGoForward = computed(() => props.atEnd === true || props.loading === true);
</script>

<script lang="ts">
export default {
  name: 'MapToolbar',
};
</script>

<style scoped>
.map-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: var(--theme--background);
  border-radius: calc(var(--theme--border-radius) + 4px);
  box-shadow: var(--theme--elevation-2xl);
}

.map-toolbar__button {
  --v-button-background-color: var(--theme--background);
  --v-button-background-color-hover: var(--theme--background-accent);
}

.map-toolbar__button :deep(.v-icon) {
  --v-icon-color: var(--theme--primary);
}

.map-toolbar__button--active {
  --v-button-background-color: var(--theme--primary-background);
}

.map-toolbar__button :deep(button:disabled .v-icon) {
  --v-icon-color: var(--theme--foreground-subdued);
}
</style>
