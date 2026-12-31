# @mikeploythai/style-guide

My personal Oxlint, Oxfmt, and TypeScript configurations.

```sh
pnpm add -D @mikeploythai/style-guide oxlint oxfmt
```

```ts
// oxlint.config.ts
import { lint } from "@mikeploythai/style-guide/oxlint";
import { defineConfig } from "oxlint";

export default defineConfig(lint());
```

Pass `lint({ next: true })` in a Next.js app to add the Next.js rules, or `lint({ tanstack: true })` for TanStack.

Pass `lint({ typeAware: true })` to type-check and turn on the rules that need type information, like `no-floating-promises`. If you don't use Vite+, install `oxlint-tsgolint` too.

If your components come from a package, name it in `designSystem`. Otherwise, restyling them isn't reported:

```ts
lint({
  designSystem: {
    componentImports: ["^@acme/ui(/|$)"],
    themeImports: ["^@acme/ui/"],
  },
});
```

```ts
// oxfmt.config.ts
import { fmt } from "@mikeploythai/style-guide/oxfmt";
import { defineConfig } from "oxfmt";

export default defineConfig(fmt());
```

```jsonc
// tsconfig.json
{ "extends": "@mikeploythai/style-guide/tsconfig" }
```

Next.js apps extend the Next.js preset instead. It adds the Next.js TypeScript plugin and the `include` Next.js expects, since Next.js leaves a `tsconfig.json` that extends another config untouched:

```jsonc
// tsconfig.json
{ "extends": "@mikeploythai/style-guide/tsconfig/next" }
```

The preset maps `@/*` to your project's `src/*` through `${configDir}`. The shadcn CLI doesn't expand `${configDir}`, so a project that installs components with it sets the alias itself:

```jsonc
// tsconfig.json
{
  "extends": "@mikeploythai/style-guide/tsconfig",
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] },
  },
}
```

---

MIT
