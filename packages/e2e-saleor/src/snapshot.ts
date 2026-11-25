import { baseComposeFile, composeCommand } from "./compose";
import { docker } from "./docker";
import { step } from "./progress";

/** The admin every snapshot carries. */
export const SALEOR_ADMIN = { email: "admin@e2e.local", password: "e2e-admin-password" };

const REPOSITORY = "saleor-e2e-db";
const POSTGRES_IMAGE = "postgres:15-alpine";
const TAG_LABEL = "saleor-e2e.saleor-tag";

export type Snapshot = {
  /** The floating Saleor tag, e.g. `3.23` or `unstable-main`. */
  tag: string;
  /** The migrated database image for the exact build the tag points at. */
  image: string;
};

/** `SALEOR_VERSION` picks the Saleor tag, as in CI's matrix; `3.23` otherwise. */
export const saleorTag = () => process.env.SALEOR_VERSION ?? "3.23";

/** The Dashboard publishes release lines only; `latest` is the newest one. */
export const dashboardTag = (tag: string) => (tag === "unstable-main" ? "latest" : tag);

/**
 * Named after the exact build (`3.23.45-e5b7e5f80f8b`), so a new patch or `main` commit
 * gets its own snapshot and an unchanged one is never migrated twice.
 */
export const snapshotImage = (version: string, revision: string) =>
  `${REPOSITORY}:${`${version}-${revision.slice(0, 12)}`.replace(/[^\w.-]/g, "-")}`;

/** Pulls the floating tag and names the snapshot after the build it resolves to. */
export const resolveSnapshot = async (tag: string): Promise<Snapshot> => {
  const saleorImage = `ghcr.io/saleor/saleor:${tag}`;

  try {
    await docker(["pull", "--quiet", saleorImage]);
  } catch (error) {
    // Offline: an image pulled earlier still names its own build.
    if (!(await imageExists(saleorImage))) throw error;
  }
  const [version, revision] = (
    await docker([
      "image",
      "inspect",
      "--format",
      '{{index .Config.Labels "org.opencontainers.image.version"}} {{index .Config.Labels "org.opencontainers.image.revision"}}',
      saleorImage,
    ])
  )
    .trim()
    .split(" ");

  if (!version || !revision) throw new Error(`${saleorImage} carries no version labels`);

  return { tag, image: snapshotImage(version, revision) };
};

/** Resolves the tag and builds its snapshot unless this machine already has it. */
export const ensureSnapshot = async (tag: string): Promise<Snapshot> => {
  const snapshot = await resolveSnapshot(tag);

  if (!(await imageExists(snapshot.image))) {
    await step(`migrating Saleor ${tag} into ${snapshot.image} (once per Saleor build)`, () =>
      buildSnapshot(snapshot),
    );
  }

  return snapshot;
};

const imageExists = async (image: string) => {
  try {
    await docker(["image", "inspect", image]);

    return true;
  } catch {
    return false;
  }
};

const buildSnapshot = async ({ tag, image }: Snapshot) => {
  const compose = composeCommand({
    project: `saleor-e2e-snapshot-${process.pid}`,
    files: [baseComposeFile()],
    env: { SALEOR_VERSION: tag, SALEOR_DB_IMAGE: POSTGRES_IMAGE },
  });
  const manage = (args: string[]) =>
    compose(["run", "--rm", "--no-deps", "api", "python3", "manage.py", ...args], {
      inherit: true,
    });

  try {
    await compose(["up", "-d", "--wait", "db", "cache"], { inherit: true });
    await manage(["migrate", "--noinput"]);
    await compose([
      "run",
      "--rm",
      "--no-deps",
      "-e",
      `DJANGO_SUPERUSER_PASSWORD=${SALEOR_ADMIN.password}`,
      "api",
      "python3",
      "manage.py",
      "createsuperuser",
      "--noinput",
      "--email",
      SALEOR_ADMIN.email,
    ]);
    // A clean shutdown, so the committed data directory needs no recovery on start.
    await compose(["stop", "db"]);
    const container = (await compose(["ps", "-aq", "db"])).trim();

    await docker(["commit", "--change", `LABEL ${TAG_LABEL}=${tag}`, container, image]);
  } finally {
    await compose(["down", "--volumes", "--remove-orphans"]);
  }
  await pruneOlderSnapshots({ tag, image });
};

/** Keeps one snapshot per tag: each is a few hundred megabytes. */
const pruneOlderSnapshots = async ({ tag, image }: Snapshot) => {
  const older = (
    await docker([
      "image",
      "ls",
      "--filter",
      `label=${TAG_LABEL}=${tag}`,
      "--format",
      "{{.Repository}}:{{.Tag}}",
    ])
  )
    .split("\n")
    .filter((name) => name && name !== image);

  if (older.length) await docker(["image", "rm", ...older]);
};
