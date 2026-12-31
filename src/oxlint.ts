import { fileURLToPath } from "node:url";

import { definePlugin, defineRule } from "@oxlint/plugins";
import type { OxlintConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import { jsPluginSettings, selectJsPlugins } from "ultracite/oxlint/js-plugins";
import nextJs from "ultracite/oxlint/next";
import react from "ultracite/oxlint/react";
import shadcn from "ultracite/oxlint/shadcn";
import tanstackRules from "ultracite/oxlint/tanstack";
import tanstackJsPlugins from "ultracite/oxlint/tanstack/js-plugins";

const consistentReactImports = defineRule({
  meta: {
    type: "suggestion",
    messages: {
      noTypeImport:
        "Use the global React namespace (e.g. React.ReactNode) instead of importing types from react.",
      noWholeImport:
        "Import what you need by name from react (e.g. { useState }).",
    },
  },
  create: (context) => ({
    ImportDeclaration: (node) => {
      if (node.source.value !== "react") {
        return;
      }

      if (node.importKind === "type") {
        context.report({ node, messageId: "noTypeImport" });

        return;
      }

      for (const specifier of node.specifiers) {
        if (specifier.type !== "ImportSpecifier") {
          context.report({ node: specifier, messageId: "noWholeImport" });
        } else if (specifier.importKind === "type") {
          context.report({ node: specifier, messageId: "noTypeImport" });
        }
      }
    },
  }),
});

type JsPlugin = NonNullable<OxlintConfig["jsPlugins"]>[number];

const isSpecifier = (plugin: JsPlugin): plugin is string =>
  typeof plugin === "string";

const resolveOwn = (specifier: string) =>
  fileURLToPath(import.meta.resolve(specifier));

// Oxlint loads a preset's JS plugins from the consuming project, which
// doesn't depend on them, so point it at this package's copies instead.
const withOwnJsPlugins = <T extends OxlintConfig>(preset: T): T => ({
  ...preset,
  jsPlugins: preset.jsPlugins?.map((plugin) =>
    isSpecifier(plugin)
      ? resolveOwn(plugin)
      : { ...plugin, specifier: resolveOwn(plugin.specifier) }
  ),
});

const reactDoctor = withOwnJsPlugins(selectJsPlugins(["react-doctor"]));

/** `@shadcn/lint` settings, for components and tokens that live in a package. */
interface DesignSystemSettings {
  /** Import prefixes of your own components, e.g. `@/ds`. */
  ui?: string | string[];
  /** Regex patterns of packages whose components shouldn't be restyled. */
  componentImports?: string | string[];
  /** Regex patterns of component imports to skip. */
  ignoreImports?: string | string[];
  /** Regex patterns of stylesheets whose tokens count as your theme. */
  themeImports?: string | string[];
  /** Extra functions that merge class names, besides `cn`, `clsx`, etc. */
  mergeFunctions?: string | string[];
  /** Extra functions that define variants, besides `cva` and `tv`. */
  variantFunctions?: string | string[];
  /** Text appended to every design system error. */
  note?: string;
}

interface LintOptions {
  next?: boolean;
  tanstack?: boolean;
  /** Turns on rules that need type information, and type checking. */
  typeAware?: boolean;
  designSystem?: DesignSystemSettings;
}

type LintConfig = OxlintConfig & {
  jsPlugins: NonNullable<OxlintConfig["jsPlugins"]>;
  rules: NonNullable<OxlintConfig["rules"]>;
};

const lint = ({
  next = false,
  tanstack = false,
  typeAware = false,
  designSystem,
}: LintOptions = {}): LintConfig => ({
  extends: [
    core,
    react,
    ...(next ? [nextJs] : []),
    reactDoctor,
    antiSlop,
    withOwnJsPlugins(shadcn),
    ...(tanstack ? [tanstackRules, withOwnJsPlugins(tanstackJsPlugins)] : []),
  ],
  ignorePatterns: core.ignorePatterns,
  // Oxlint only reads settings and options from the root config.
  settings: { ...jsPluginSettings, shadcn: designSystem },
  options: { typeAware, typeCheck: typeAware },
  jsPlugins: [
    {
      name: "mikeploythai",
      specifier: "@mikeploythai/style-guide/oxlint",
    },
  ],
  rules: {
    "mikeploythai/consistent-react-imports": "error",
    "import/no-relative-parent-imports": "error",
  },
});

export default definePlugin({
  meta: { name: "mikeploythai" },
  rules: { "consistent-react-imports": consistentReactImports },
});

export { lint };
