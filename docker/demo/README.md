# Directus + MapGrid

[Directus](https://directus.io) 11 with the
[MapGrid](https://www.npmjs.com/package/@devix-tecnologia/directus-extension-mapgrid)
layout extension installed, and a read-only demo configured on start: a
collection of licence plate readings in Grande Vitória, with photos, shown
in MapGrid. The map, the grid, the capture card, the trail, the playback and
the guided tour are all switched on.

## Run

```bash
KEY=$(openssl rand -hex 32) SECRET=$(openssl rand -hex 32) \
ADMIN_PASSWORD=change-me PUBLIC_URL=https://your.domain \
docker compose up -d
```

using the [`docker-compose.yml`](docker-compose.yml) beside this file. The
database is `sidartaveloso/directus-mapgrid-db`, PostGIS with the demo
already loaded (linux/amd64 only, as PostGIS). The photos are inside the
Directus image. Give neither container a volume: a new container starts from
the loaded demo in seconds.

Visitors sign in as `publico@example.com` / `senha-publica`. The login page
shows these credentials. Visitors can read but not change, add or upload
anything, and anonymous access is closed. Nothing is kept on disk: each
restart goes back to the demo as it was loaded. The seed runs on every start
of Directus and deletes the comments and bookmarks the visitor left. Directus
grants those to every app user, and no permission takes them away.

| Variable | |
|---|---|
| `ADMIN_PASSWORD` | Required. The admin's password, set on every start; the image refuses to start without it. |
| `POSTGRES_PASSWORD` | Required by the database image, set on every start; Directus' `DB_PASSWORD` must match. |
| `ADMIN_EMAIL` | The admin's email, `admin@example.com` by default. |
| `DEMO_USER_EMAIL`, `DEMO_USER_PASSWORD` | The visitor's credentials. |
| `PUBLIC_URL`, `KEY`, `SECRET`, `DB_*` | As in any [Directus](https://directus.io/docs/configuration/general). |

## Build

```bash
pnpm demo:bake                          # seeds a throwaway stack; keeps its database and uploads in docker/demo/build/
pnpm demo:image <namespace> 2.1.0       # builds both images for this machine, to try
pnpm demo:image <namespace> 2.1.0 --push
```

The extension comes from npm at the version given. Bake again whenever the
seed changes. The passwords used in baking are thrown away.

The two images are always built together, from the same bake: the files'
records are in the database image and their bytes in the Directus one, and a
database beside the uploads of another bake shows every photo broken. Three
checks keep them together:

- `pnpm demo:check` compares the uploads with the files the baked database
  points to; the bake and `pnpm demo:image` run it and stop when they differ.
- The Directus image's build fails when a file of the database is not among
  its uploads.
- On every start the seed asks for each reading's photo as the visitor, and
  logs a failed seed when one does not load.

Both images carry the bake's id in the `br.com.devix.mapgrid.bake` label:

```bash
docker image inspect --format '{{ index .Config.Labels "br.com.devix.mapgrid.bake" }}' <namespace>/directus-mapgrid:2.1.0
```
