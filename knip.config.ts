import type { KnipConfig } from "knip";

/**
 * Knip configuration.
 * @see https://knip.dev/reference/configuration
 */
const knipConfig: KnipConfig = {
  entry: ["scripts/**/*.ts", "tests/**/*.ts"],
  project: ["scripts/**/*.ts", "tests/**/*.ts"],
  ignore: ["target/**", "node_modules/**"],
  // `anchor` is the Anchor CLI, installed outside npm
  ignoreBinaries: ["anchor"],
  // The release workflow runs the `changeset` CLI through changesets/action
  ignoreDependencies: ["@changesets/cli"],
  ignoreExportsUsedInFile: {
    interface: true,
    type: true,
  },
};

export default knipConfig;
