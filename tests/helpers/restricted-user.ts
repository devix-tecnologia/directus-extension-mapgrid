/** A person who signs in to the app and reads only what a test grants. */
import {
  apiRequest,
  type DirectusCollectionResponse,
  type DirectusSingleResponse,
  unwrapItems,
} from './directus-api';

export interface RestrictedUser {
  email: string;
  password: string;
}

export interface ReadGrant {
  collection: string;
  /** The fields read; `['*']` for all of them. */
  fields: string[];
}

const PASSWORD = 'restricted123';

const idOf = async (path: string): Promise<string | null> => {
  const [found] = unwrapItems(
    await apiRequest<DirectusCollectionResponse<{ id: string }>>('GET', path)
  );
  return found?.id ?? null;
};

const create = async (path: string, body: Record<string, unknown>): Promise<string> =>
  (await apiRequest<DirectusSingleResponse<{ id: string }>>('POST', path, body)).data.id;

/** Creates the person again from nothing, so a grant of an earlier run never lingers. */
export async function ensureRestrictedUser(
  name: string,
  grants: ReadGrant[]
): Promise<RestrictedUser> {
  const email = `${name}@example.com`;
  const label = `Test MapGrid ${name}`;
  const named = `filter[name][_eq]=${encodeURIComponent(label)}&fields=id&limit=1`;

  const user = await idOf(
    `/users?filter[email][_eq]=${encodeURIComponent(email)}&fields=id&limit=1`
  );
  if (user) await apiRequest('DELETE', `/users/${user}`);
  const role = await idOf(`/roles?${named}`);
  if (role) await apiRequest('DELETE', `/roles/${role}`);
  const policy = await idOf(`/policies?${named}`);
  if (policy) await apiRequest('DELETE', `/policies/${policy}`);

  const newPolicy = await create('/policies', {
    name: label,
    app_access: true,
    admin_access: false,
    permissions: grants.map((grant) => ({
      collection: grant.collection,
      action: 'read',
      permissions: {},
      fields: grant.fields,
    })),
  });
  const newRole = await create('/roles', { name: label, policies: [{ policy: newPolicy }] });
  await create('/users', { email, password: PASSWORD, role: newRole });
  return { email, password: PASSWORD };
}

/** The fields Directus tells this person a collection has. */
export async function fieldsSeenBy(user: RestrictedUser, collection: string): Promise<string[]> {
  const base = process.env.DIRECTUS_URL ?? 'http://localhost:8055';
  const session = (await (
    await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, password: user.password }),
    })
  ).json()) as { data: { access_token: string } };
  const fields = (await (
    await fetch(`${base}/fields/${collection}`, {
      headers: { Authorization: `Bearer ${session.data.access_token}` },
    })
  ).json()) as { data: { field: string }[] };
  return fields.data.map((field) => field.field);
}
