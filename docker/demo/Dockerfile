# The read-only MapGrid demo, as two images that start already loaded:
#
#   --target directus   Directus with the MapGrid extension and the demo's photos
#   --target database   PostGIS with the demo's database (linux/amd64 only, as PostGIS)
#
# Run `pnpm demo:bake` first: it fills docker/demo/build/. See docker/demo/README.md.
#
# Build both from the same bake, with `pnpm demo:image`: the files' records are
# in the database image and their bytes in the Directus one.
ARG DIRECTUS_VERSION=11.17.4

# Unpacked and checked on the machine that builds, so the Directus image has no
# step to run and builds for any platform without emulation.
FROM --platform=$BUILDPLATFORM alpine:3.22 AS files

ARG MAPGRID_VERSION=2.1.0

# the extension exactly as published on npm
ADD https://registry.npmjs.org/@devix-tecnologia/directus-extension-mapgrid/-/directus-extension-mapgrid-${MAPGRID_VERSION}.tgz /tmp/mapgrid.tgz
RUN mkdir -p /out/extensions/directus-extension-mapgrid \
 && tar -xzf /tmp/mapgrid.tgz --strip-components=1 -C /out/extensions/directus-extension-mapgrid
# the photos the baked database points to
COPY docker/demo/build/uploads /out/uploads
COPY docker/demo/build/photos.manifest /out/mapgrid-demo-photos.manifest
# every file the baked database points to has to be among them
RUN test -s /out/mapgrid-demo-photos.manifest \
 && while read -r file; do \
      test -f "/out/uploads/$file" \
        || { echo "[mapgrid] $file is in the baked database and not among the uploads: run pnpm demo:bake" >&2; exit 1; }; \
    done < /out/mapgrid-demo-photos.manifest

FROM directus/directus:${DIRECTUS_VERSION} AS directus

ARG MAPGRID_VERSION=2.1.0
ARG MAPGRID_BAKE_ID=unknown

LABEL br.com.devix.mapgrid.bake="${MAPGRID_BAKE_ID}" \
      org.opencontainers.image.title="Directus + MapGrid" \
      org.opencontainers.image.description="Directus with the directus-extension-mapgrid layout installed and a read-only demo collection configured to use it." \
      org.opencontainers.image.source="https://github.com/devix-tecnologia/directus-extension-mapgrid" \
      org.opencontainers.image.licenses="MIT"

COPY --from=files --chown=node:node /out/extensions /directus/extensions
COPY --from=files --chown=node:node /out/uploads /directus/uploads
COPY --from=files /out/mapgrid-demo-photos.manifest /directus/mapgrid-demo-photos.manifest
COPY --chmod=755 docker/demo/entrypoint.sh /directus/mapgrid-demo-entrypoint.sh
COPY docker/demo/build/mapgrid-demo-seed.mjs /directus/mapgrid-demo-seed.mjs

# ACCEPT_TERMS: the licence is accepted on bootstrap, so the app never shows the first-run setup form
ENV MAPGRID_BAKE_ID=${MAPGRID_BAKE_ID} \
    EXTENSIONS_PATH=/directus/extensions \
    ADMIN_EMAIL=admin@example.com \
    ACCEPT_TERMS=true \
    RATE_LIMITER_ENABLED=true \
    RATE_LIMITER_POINTS=100 \
    RATE_LIMITER_DURATION=1 \
    LOG_LEVEL=warn

CMD ["/directus/mapgrid-demo-entrypoint.sh"]

FROM postgis/postgis:15-3.3-alpine AS database

ARG MAPGRID_BAKE_ID=unknown

LABEL br.com.devix.mapgrid.bake="${MAPGRID_BAKE_ID}" \
      org.opencontainers.image.title="PostGIS with the MapGrid demo" \
      org.opencontainers.image.description="PostGIS with the read-only MapGrid demo database already loaded, for the directus-mapgrid image." \
      org.opencontainers.image.source="https://github.com/devix-tecnologia/directus-extension-mapgrid" \
      org.opencontainers.image.licenses="MIT"

# outside the base image's VOLUME, so the data lives in the image and a new container starts from it
ENV PGDATA=/var/lib/postgresql/mapgrid \
    POSTGRES_DB=directus \
    POSTGRES_USER=directus
COPY --chown=postgres:postgres --chmod=700 docker/demo/build/pgdata /var/lib/postgresql/mapgrid
COPY --chmod=755 docker/demo/database-entrypoint.sh /usr/local/bin/mapgrid-database-entrypoint.sh

ENTRYPOINT ["mapgrid-database-entrypoint.sh"]
