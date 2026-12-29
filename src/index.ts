import {
  defineLayout,
  useApi,
  useCollection,
  useExtensions,
  useStores,
  useSync,
} from '@directus/extensions-sdk';
import type { Field, LayoutProps } from '@directus/types';
import { computed, reactive, ref, toRefs } from 'vue';
import DeleteAction from './components/atoms/delete-action/DeleteAction.vue';
import Layout from './components/templates/mapgrid-layout/MapgridLayout.vue';
import Options from './components/templates/mapgrid-options/MapgridOptions.vue';
import type { CameraTracking, GeoItem } from './contract/index';
import { useWritableLayoutQuery } from './contract/index';
import { CameraBounds } from './services/camera-bounds/index';
import { CameraTrackingPolicy } from './services/camera-tracking/index';
import { CardRows } from './services/card-rows/index';
import {
  EMBEDDED_LAYOUTS,
  type EmbeddedLayout,
  embedLayout,
} from './services/embedded-layout/index';
import { FieldAccess } from './services/field-access/index';
import { type CatalogField, FieldCatalog } from './services/field-catalog/index';
import { FieldPath } from './services/field-path/index';
import type { FieldTreeSource } from './services/field-tree/index';
import { useOptimisticWrite } from './services/optimistic-sync/index';
import type { LayoutOptions, LayoutQuery } from './types';

/**
 * Directus control fields. None of them works as a geometry, and picking one as
 * the default would only mean swapping it out in every new collection.
 */
const EXCLUDED_FIELDS = [
  'id',
  'sort',
  'status',
  'user_created',
  'date_created',
  'user_updated',
  'date_updated',
];

const detectGeometry = (fields: Field[]): string | undefined => {
  const mapField = fields.find((field) => field.meta?.interface === 'map');
  if (mapField) return mapField.field;

  const jsonField = fields.find(
    (field) => field.type === 'json' && !EXCLUDED_FIELDS.includes(field.field)
  );
  return jsonField?.field;
};

const cameraBounds = new CameraBounds();
const fieldPath = new FieldPath();
const cardLines = new CardRows();

type EmbeddedOptions = { value: Record<string, unknown> };

export default defineLayout<LayoutOptions, LayoutQuery | null>({
  id: 'mapgrid',
  name: 'MapGrid',
  icon: 'map',
  component: Layout,
  slots: {
    options: Options,
    sidebar: () => undefined,
    actions: DeleteAction,
  },
  setup(props, { emit }) {
    /*
     * The three shared states go through the `useOptimisticWrite` mirror.
     * Without it, two writes in the same tick would both read the prop as it
     * was before either — and writing in the same tick is routine here, because
     * both embedded layouts write to the same three. The why is over there.
     */
    const layoutOptions = useOptimisticWrite(useSync(props, 'layoutOptions', emit));
    const layoutQuery = useOptimisticWrite(useSync(props, 'layoutQuery', emit));
    const selection = useOptimisticWrite(useSync(props, 'selection', emit));
    const api = useApi();

    const { collection, filter, search } = toRefs(props);
    const { fields: fieldsInCollection, primaryKeyField } = useCollection(collection);
    const { layouts } = useExtensions();

    type RelationRow = {
      collection?: string;
      field?: string;
      related_collection?: string | null;
      meta?: { one_field?: string | null } | null;
    };
    const stores = useStores();
    const fieldsStore = stores.useFieldsStore?.() as
      | { getFieldsForCollection: (collection: string) => CatalogField[] }
      | undefined;
    const relationsStore = stores.useRelationsStore?.() as
      | { getRelationsForField: (collection: string, field: string) => RelationRow[] }
      | undefined;
    /** The app's schema, as the field tree and the catalog read it: many-to-one and one-to-many relations. */
    const fieldTreeSource: FieldTreeSource = {
      fieldsOf: (name) => fieldsStore?.getFieldsForCollection(name) ?? [],
      relatedCollectionOf: (name, field) => {
        const relations = relationsStore?.getRelationsForField(name, field) ?? [];
        const manyToOne = relations.find(
          (relation) => relation.collection === name && relation.field === field
        );
        if (manyToOne?.related_collection) return manyToOne.related_collection;
        const oneToMany = relations.find(
          (relation) => relation.related_collection === name && relation.meta?.one_field === field
        );
        return oneToMany?.collection ?? null;
      },
    };
    const catalog = new FieldCatalog(fieldTreeSource);
    const fieldAccess = new FieldAccess(fieldTreeSource);
    const readableField = (path: string): boolean =>
      !collection.value || fieldAccess.canRead(collection.value, path);
    const showableFile = (path: string): boolean =>
      !collection.value || fieldAccess.canShowFile(collection.value, path);
    /** The Directus map asks for every field of its template: one it is refused, and no point is drawn. */
    const readableTemplate = (template: string): string | undefined =>
      collection.value
        ? (fieldAccess.readableTemplate(collection.value, template) ?? undefined)
        : template;

    /** The Directus app store: where the right sidebar's open state lives. */
    const appStore = (useStores().useAppStore?.() ?? null) as { sidebarOpen?: boolean } | null;
    const collapseSidebar = (): void => {
      if (appStore) appStore.sidebarOpen = false;
    };

    const writableQuery = useWritableLayoutQuery(layoutQuery);
    const detectedGeometry = computed(() => detectGeometry(fieldsInCollection.value ?? []));

    /*
     * Each embedded layout keeps its configuration under its own key of our
     * `layoutOptions`: the map the geometry field and the basemap, the grid the
     * spacing and the alignment. Under a single key, one would overwrite the
     * other.
     */
    const gridOptions = computed<Record<string, unknown>>({
      get: () => ({ ...((layoutOptions.value?.tabular ?? {}) as object) }),
      set: (value) => {
        layoutOptions.value = { ...layoutOptions.value, tabular: value };
      },
    });

    /*
     * The detected geometry field only enters on the read side. Writing it
     * would pin a choice the composition merely detected into the preset, and
     * changing the collection's field would stop having any effect.
     */
    const mapOptions = computed<Record<string, unknown>>({
      get: () => {
        const options = (layoutOptions.value?.map ?? {}) as Record<string, unknown>;
        const camera = cameraBounds.complete(options.cameraOptions);
        return {
          geometryField: detectedGeometry.value,
          ...options,
          ...(camera === undefined ? {} : { cameraOptions: camera }),
          ...(typeof options.displayTemplate === 'string'
            ? { displayTemplate: readableTemplate(options.displayTemplate) }
            : {}),
        };
      },
      set: (value) => {
        const stored = (layoutOptions.value?.map as Record<string, unknown> | undefined)
          ?.displayTemplate;
        // the map writes back what it was given: the fields left out for this person stay in the preset
        const untouched =
          typeof stored === 'string' && value.displayTemplate === readableTemplate(stored);
        layoutOptions.value = {
          ...layoutOptions.value,
          map: untouched ? { ...value, displayTemplate: stored } : value,
        };
      },
    });

    /*
     * The query is a single one, shared by both. Without this each layout runs
     * its own fetch, with different fields and sorting — measured in the spike.
     */
    const query = computed<Record<string, unknown>>({
      get: () => ({ ...(layoutQuery.value ?? {}) }),
      set: (value) => {
        layoutQuery.value = value as unknown as LayoutQuery;
      },
    });

    const propsFor = (options: EmbeddedOptions): LayoutProps =>
      reactive({
        collection,
        selection,
        layoutOptions: options,
        layoutQuery: query,
        layoutProps: ref({}),
        filter,
        filterUser: ref(null),
        filterSystem: ref(null),
        search,
        showSelect: ref('multiple'),
        selectMode: ref(false),
        readonly: ref(false),
        resetPreset: ref(undefined),
        clearFilters: ref(undefined),
      }) as unknown as LayoutProps;

    const emitFor =
      (options: EmbeddedOptions) =>
      (event: string, value: unknown): void => {
        if (event === 'update:layoutQuery') query.value = value as Record<string, unknown>;
        if (event === 'update:layoutOptions') options.value = value as Record<string, unknown>;
        if (event === 'update:selection') selection.value = value as (string | number)[];
      };

    const embed = (id: string, options: EmbeddedOptions): EmbeddedLayout | null =>
      embedLayout({
        id,
        registry: layouts.value,
        props: propsFor(options),
        emit: emitFor(options),
      });

    const grid = embed(EMBEDDED_LAYOUTS.grid, gridOptions);
    const map = embed(EMBEDDED_LAYOUTS.map, mapOptions);

    /** An option that comes from neither of them: it is the composition's. */
    const ownOption = <Key extends keyof LayoutOptions>(key: Key) =>
      computed<LayoutOptions[Key]>({
        get: () => layoutOptions.value?.[key],
        set: (value) => {
          layoutOptions.value = { ...layoutOptions.value, [key]: value };
        },
      });

    const zoomOnClick = ownOption('zoomOnClick');
    const playbackInterval = ownOption('playbackInterval');
    const playbackTiming = ownOption('playbackTiming');
    const playbackSpeed = ownOption('playbackSpeed');
    const playbackTimeField = ownOption('playbackTimeField');
    const headingSource = ownOption('headingSource');
    const headingField = ownOption('headingField');
    const routeField = ownOption('routeField');
    const trailLength = ownOption('trailLength');
    const showCard = ownOption('showCard');
    const cardImageField = ownOption('cardImageField');
    const cardFields = ownOption('cardFields');
    const cardRows = ownOption('cardRows');

    /**
     * The collection's fields and, by path, every field the options point to
     * through a relation, at any depth: the card's labels and the pickers'
     * names come from here.
     */
    const fieldsWithRelated = computed<CatalogField[]>(() => {
      const own = (fieldsInCollection.value ?? []) as unknown as CatalogField[];
      const name = collection.value;
      if (!fieldsStore || !name) return own;
      const chosen = [
        playbackTimeField.value,
        headingField.value,
        routeField.value,
        cardImageField.value,
        ...((cardFields.value as string[] | undefined) ?? []),
        ...cardLines.fieldsOf((cardRows.value ?? []).map((row) => row.template)),
        ...((writableQuery.fields.value as string[] | undefined) ?? []),
      ].filter((path): path is string => typeof path === 'string' && fieldPath.isRelated(path));
      const related = [...new Set(chosen)]
        .map((path) => catalog.describe(name, path))
        .filter((field): field is CatalogField => field !== null);
      return [...own, ...related];
    });
    const tourOnFirstVisit = ownOption('tourOnFirstVisit');
    const mapShare = ownOption('mapShare');
    const setMapShare = (value: number): void => {
      mapShare.value = value;
    };

    const trackingPolicy = new CameraTrackingPolicy();
    const cameraTracking = computed(() => trackingPolicy.from(layoutOptions.value?.cameraTracking));
    const setCameraTracking = (value: CameraTracking): void => {
      layoutOptions.value = { ...layoutOptions.value, cameraTracking: value };
    };

    // the same path the tabular's footer takes
    const goToPage = (page: number): void => {
      writableQuery.page.value = page;
    };

    // `page` stays out: turning the page walks the same sequence
    const queryKey = computed(() =>
      JSON.stringify([
        props.filter,
        props.search,
        writableQuery.sort.value,
        writableQuery.limit.value,
      ])
    );

    const fetchItems = async (
      keys: readonly unknown[],
      fields: readonly string[]
    ): Promise<Record<string, unknown>[]> => {
      const key = primaryKeyField.value?.field;
      if (!key || keys.length === 0) return [];
      const response = await api.get(`/items/${collection.value}`, {
        params: {
          fields: [...fields],
          filter: { [key]: { _in: [...keys] } },
          limit: keys.length,
        },
      });
      return (response.data?.data as Record<string, unknown>[] | undefined) ?? [];
    };

    /** The query's own filter, narrowed further by `extra` — the user's is never lost. */
    const queryFilter = (extra?: Record<string, unknown>): Record<string, unknown> | undefined => {
      const parts = [props.filter, extra].filter(
        (part): part is Record<string, unknown> =>
          typeof part === 'object' && part !== null && Object.keys(part).length > 0
      );
      if (parts.length === 0) return undefined;
      return parts.length === 1 ? parts[0] : { _and: parts };
    };

    const queryRows = async (
      params: Record<string, unknown>
    ): Promise<Record<string, unknown>[]> => {
      const response = await api.get(`/items/${collection.value}`, {
        params: { search: props.search || undefined, ...params },
      });
      return (response.data?.data as Record<string, unknown>[] | undefined) ?? [];
    };

    /** The first and last instants of the whole query, not only of the loaded page. */
    const fetchTimeRange = async (field: string): Promise<{ first: unknown; last: unknown }> => {
      // Directus does not aggregate through a relation: the ends come from sorting by it
      if (fieldPath.isRelated(field)) {
        const end = async (sort: string): Promise<unknown> => {
          const [row] = await queryRows({
            fields: [field],
            filter: queryFilter(fieldPath.filterAt(field, { _nnull: true })),
            sort: [sort],
            limit: 1,
          });
          return fieldPath.valueAt(row, field) ?? null;
        };
        const [first, last] = await Promise.all([end(field), end(`-${field}`)]);
        return { first, last };
      }
      const [row] = await queryRows({
        aggregate: { min: [field], max: [field] },
        filter: queryFilter(),
      });
      const read = (aggregate: unknown): unknown =>
        (aggregate as Record<string, unknown> | undefined)?.[field] ?? null;
      return { first: read(row?.min), last: read(row?.max) };
    };

    /**
     * The record at or right after an instant, and the page it is on. Only when
     * the query is sorted by that field: otherwise "the page of an instant" has
     * no meaning, and the answer is `null`.
     */
    const locateInstant = async (
      field: string,
      instant: number
    ): Promise<{ id: string | number; page: number } | null> => {
      const key = primaryKeyField.value?.field;
      const [first] = writableQuery.sort.value;
      const descending = first === `-${field}`;
      if (!key || (first !== field && !descending) || !Number.isFinite(instant)) return null;

      const iso = new Date(instant).toISOString();
      const [counted] = await queryRows({
        aggregate: { count: ['*'] },
        filter: queryFilter(fieldPath.filterAt(field, { [descending ? '_gt' : '_lt']: iso })),
      });
      const [target] = await queryRows({
        fields: [key],
        filter: queryFilter(fieldPath.filterAt(field, { [descending ? '_lte' : '_gte']: iso })),
        sort: [first],
        limit: 1,
      });
      const id = target?.[key] as string | number | undefined;
      if (id === undefined) return null;

      const before = Number(counted?.count ?? 0);
      const limit = writableQuery.limit.value;
      return { id, page: Math.floor((Number.isFinite(before) ? before : 0) / limit) + 1 };
    };

    /** Through the app's own base, so a Directus served under a path still finds its assets. */
    const assetUrl = (id: string, transformationKey?: string): string => {
      const base = String(api.defaults.baseURL ?? '/').replace(/\/$/, '');
      const size = transformationKey ? `?key=${encodeURIComponent(transformationKey)}` : '';
      return `${base}/assets/${encodeURIComponent(id)}${size}`;
    };

    /** The app reads these from here to draw pagination and the count. */
    const fromGrid = <T>(key: string, empty: T) =>
      computed<T>(() => (grid?.state[key] as T) ?? empty);

    const items = fromGrid<GeoItem[]>('items', []);

    const selectedItems = computed<GeoItem[]>(() =>
      items.value.filter((item) => selection.value.includes(item.id))
    );

    const deleteSelectedItems = async (): Promise<void> => {
      if (selection.value.length === 0) return;

      await api.delete(`/items/${collection.value}`, { data: [...selection.value] });
      selection.value = [];
      (grid?.state.refresh as (() => void) | undefined)?.();
      (map?.state.refresh as (() => void) | undefined)?.();
    };

    return {
      items,
      loading: fromGrid('loading', false),
      error: fromGrid<unknown>('error', null),
      totalPages: fromGrid('totalPages', 1),
      itemCount: fromGrid('itemCount', 0),
      totalCount: fromGrid('totalCount', 0),
      page: writableQuery.page,
      limit: writableQuery.limit,
      sort: writableQuery.sort,
      fieldsInCollection,
      fieldsWithRelated,
      fieldTreeSource: fieldsStore ? fieldTreeSource : null,
      readableField,
      showableFile,
      primaryKeyField,
      selectedItems,
      deleteSelectedItems,
      zoomOnClick,
      playbackInterval,
      playbackTiming,
      playbackSpeed,
      playbackTimeField,
      headingSource,
      headingField,
      routeField,
      trailLength,
      showCard,
      cardImageField,
      cardFields,
      cardRows,
      tourOnFirstVisit,
      mapShare,
      setMapShare,
      collapseSidebar,
      gridFields: writableQuery.fields,
      fetchTimeRange,
      locateInstant,
      assetUrl,
      cameraTracking,
      setCameraTracking,
      goToPage,
      queryKey,
      /*
       * Directus hands the return of this `setup()` to the component AND to the
       * options panel, which are siblings in the tree. That is why both
       * embedded layouts are born here: the area that draws and the panel that
       * configures come to see the same state, with no second wrapper and no
       * extra fetch.
       */
      grid,
      map,
      fetchItems,
    };
  },
});
