#!/bin/sh
# Builds the two demo images from the bake in docker/demo/build/, always
# together and only when the bake passes its check: the files' records go in
# the database image and their bytes in the Directus one.
#
#   pnpm demo:image <namespace> <version>          # builds for this machine, to try
#   pnpm demo:image <namespace> <version> --push   # builds for publishing and pushes
#
# <version> is the extension's, as published on npm. Run `pnpm demo:bake` first.
# BUILDX_BUILDER picks another builder, as docker buildx reads it.
set -eu
cd "$(dirname "$0")/../.."

NAMESPACE="${1:?the Docker Hub namespace, as in sidartaveloso}"
VERSION="${2:?the extension version on npm, as in 2.1.0}"
MODE="${3:---load}"

# node alone, so a machine without pnpm builds too
BAKE_ID="$(node --disable-warning=ExperimentalWarning --experimental-strip-types scripts/demo-check.ts --id)"
echo "Bake $BAKE_ID, extension $VERSION"

if [ "$MODE" = '--push' ]; then
  DIRECTUS_PLATFORMS=linux/amd64,linux/arm64
else
  # the daemon's, which is not always the machine's: a VM may run another architecture
  DIRECTUS_PLATFORMS="linux/$(docker info --format '{{.Architecture}}' | sed 's/x86_64/amd64/; s/aarch64/arm64/')"
fi

for TAG in "$VERSION" latest; do
  DIRECTUS_TAGS="${DIRECTUS_TAGS:-} -t $NAMESPACE/directus-mapgrid:$TAG"
  DATABASE_TAGS="${DATABASE_TAGS:-} -t $NAMESPACE/directus-mapgrid-db:$TAG"
done

# shellcheck disable=SC2086
docker buildx build --platform "$DIRECTUS_PLATFORMS" -f docker/demo/Dockerfile --target directus \
  --build-arg MAPGRID_VERSION="$VERSION" --build-arg MAPGRID_BAKE_ID="$BAKE_ID" \
  $DIRECTUS_TAGS "$MODE" .
# shellcheck disable=SC2086
docker buildx build --platform linux/amd64 -f docker/demo/Dockerfile --target database \
  --build-arg MAPGRID_BAKE_ID="$BAKE_ID" \
  $DATABASE_TAGS "$MODE" .

echo "Built $NAMESPACE/directus-mapgrid and $NAMESPACE/directus-mapgrid-db, $VERSION, bake $BAKE_ID"
