import { describe, expect, it } from 'vitest';
import type { CatalogField } from '../field-catalog/index';
import { FieldAccess } from './field-access';

const field = (name: string): CatalogField => ({ field: name, type: 'string' });

const SCHEMA: Record<string, CatalogField[]> = {
  lpr: [field('id'), field('plate'), field('photo'), field('vehicle'), field('reader')],
  vehicles: [field('id'), field('brand'), field('owner')],
  people: [field('id'), field('name')],
  directus_files: [field('id'), field('type')],
};
const RELATIONS: Record<string, string> = {
  'lpr.photo': 'directus_files',
  'lpr.vehicle': 'vehicles',
  'lpr.reader': 'readers',
  'vehicles.owner': 'people',
};

const accessOver = (schema: Record<string, CatalogField[]> = SCHEMA) =>
  new FieldAccess({
    fieldsOf: (collection) => schema[collection] ?? [],
    relatedCollectionOf: (collection, name) => RELATIONS[`${collection}.${name}`] ?? null,
  });

describe('FieldAccess', () => {
  it('reads a field the collection has for this person', () => {
    expect(accessOver().canRead('lpr', 'plate')).toBe(true);
  });

  it('does not read a field Directus left out of the schema', () => {
    expect(accessOver().canRead('lpr', 'speed')).toBe(false);
  });

  it('follows the relations, and stops at the first step that is not read', () => {
    const access = accessOver();

    expect(access.canRead('lpr', 'vehicle.brand')).toBe(true);
    expect(access.canRead('lpr', 'vehicle.owner.name')).toBe(true);
    expect(access.canRead('lpr', 'vehicle.colour')).toBe(false);
    expect(access.canRead('lpr', 'vehicle.owner.email')).toBe(false);
  });

  it('does not read through a relation into a collection the person has nothing of', () => {
    expect(accessOver().canRead('lpr', 'reader.label')).toBe(false);
  });

  it('shows a file when the field and the files are both read', () => {
    expect(accessOver().canShowFile('lpr', 'photo')).toBe(true);
  });

  it('does not show a file the person reads the key of but not the files', () => {
    const { directus_files: _, ...withoutFiles } = SCHEMA;

    expect(accessOver(withoutFiles).canRead('lpr', 'photo')).toBe(true);
    expect(accessOver(withoutFiles).canShowFile('lpr', 'photo')).toBe(false);
  });

  it('does not show a file whose field is not read', () => {
    expect(accessOver().canShowFile('lpr', 'mugshot')).toBe(false);
  });

  it('takes the fields that are not read out of a template, with the separator before them', () => {
    const access = accessOver();

    expect(access.readableTemplate('lpr', '{{plate}} · {{speed}} · {{vehicle.brand}}')).toBe(
      '{{plate}} · {{vehicle.brand}}'
    );
    expect(access.readableTemplate('lpr', '{{speed}} · {{plate}} km')).toBe('{{plate}} km');
    expect(access.readableTemplate('lpr', 'Plate {{plate}} at {{speed}} km/h')).toBe(
      'Plate {{plate}}'
    );
  });

  it('leaves a template the person reads all of as it is', () => {
    expect(accessOver().readableTemplate('lpr', '{{ plate }} — {{vehicle.brand}}!')).toBe(
      '{{plate}} — {{vehicle.brand}}!'
    );
  });

  it('has no template when no field of it is read', () => {
    expect(accessOver().readableTemplate('lpr', '{{speed}} km/h')).toBeNull();
  });

  it('refuses nothing while the schema is unknown', () => {
    const access = accessOver({});

    expect(access.canRead('lpr', 'anything')).toBe(true);
    expect(access.canShowFile('lpr', 'photo')).toBe(true);
  });
});
