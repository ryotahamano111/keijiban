import {
  RuntimeConfig as UserRuntimeConfig,
  PublicRuntimeConfig as UserPublicRuntimeConfig,
} from 'nuxt/schema'
import { NuxtModule, ModuleDependencyMeta } from '@nuxt/schema'
interface SharedRuntimeConfig {
  app: {
    buildId: string

    baseURL: string

    buildAssetsDir: string

    cdnURL: string
  }

  nitro: {
    envPrefix: string
  }
}
interface SharedPublicRuntimeConfig {
  apiBase: string

  persistedState: {
    storage: string

    debug: boolean

    cookieOptions: any
  }
}
declare module '@nuxt/schema' {
  interface ModuleDependencies {
    ['pinia']?:
      | ModuleDependencyMeta<
          typeof import('@pinia/nuxt').default extends NuxtModule<infer O>
            ? O | false
            : Record<string, unknown>
        >
      | false
    ['@pinia-plugin-persistedstate/nuxt']?:
      | ModuleDependencyMeta<
          typeof import('@pinia-plugin-persistedstate/nuxt').default extends NuxtModule<infer O>
            ? O | false
            : Record<string, unknown>
        >
      | false
    ['@nuxt/devtools']?:
      | ModuleDependencyMeta<
          typeof import('@nuxt/devtools').default extends NuxtModule<infer O>
            ? O | false
            : Record<string, unknown>
        >
      | false
    ['@nuxt/telemetry']?:
      | ModuleDependencyMeta<
          typeof import('@nuxt/telemetry').default extends NuxtModule<infer O>
            ? O | false
            : Record<string, unknown>
        >
      | false
  }
  interface NuxtOptions {
    /**
     * Configuration for `@pinia/nuxt`
     */
    ['pinia']: typeof import('@pinia/nuxt').default extends NuxtModule<infer O, unknown, boolean>
      ? O | false
      : Record<string, any> | false
    /**
     * Configuration for `@pinia-plugin-persistedstate/nuxt`
     */
    ['piniaPersistedstate']: typeof import('@pinia-plugin-persistedstate/nuxt').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? O | false
      : Record<string, any> | false
    /**
     * Configuration for `@nuxt/devtools`
     */
    ['devtools']: typeof import('@nuxt/devtools').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? O | false
      : Record<string, any> | false
    /**
     * Configuration for `@nuxt/telemetry`
     */
    ['telemetry']: typeof import('@nuxt/telemetry').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? O | false
      : Record<string, any> | false
  }
  interface NuxtConfig {
    /**
     * Configuration for `@pinia/nuxt`
     */
    ['pinia']?: typeof import('@pinia/nuxt').default extends NuxtModule<infer O, unknown, boolean>
      ? Partial<O> | false
      : Record<string, any> | false
    /**
     * Configuration for `@pinia-plugin-persistedstate/nuxt`
     */
    ['piniaPersistedstate']?: typeof import('@pinia-plugin-persistedstate/nuxt').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? Partial<O> | false
      : Record<string, any> | false
    /**
     * Configuration for `@nuxt/devtools`
     */
    ['devtools']?: typeof import('@nuxt/devtools').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? Partial<O> | false
      : Record<string, any> | false
    /**
     * Configuration for `@nuxt/telemetry`
     */
    ['telemetry']?: typeof import('@nuxt/telemetry').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? Partial<O> | false
      : Record<string, any> | false
    modules?: (
      | undefined
      | null
      | false
      | NuxtModule<any>
      | string
      | [NuxtModule | string, Record<string, any>]
      | ['@pinia/nuxt', Exclude<NuxtConfig['pinia'], boolean>]
      | ['@pinia-plugin-persistedstate/nuxt', Exclude<NuxtConfig['piniaPersistedstate'], boolean>]
      | ['@nuxt/devtools', Exclude<NuxtConfig['devtools'], boolean>]
      | ['@nuxt/telemetry', Exclude<NuxtConfig['telemetry'], boolean>]
    )[]
  }
  interface RuntimeConfig extends UserRuntimeConfig {}
  interface PublicRuntimeConfig extends UserPublicRuntimeConfig {}
}
declare module 'nuxt/schema' {
  interface ModuleDependencies {
    ['pinia']?:
      | ModuleDependencyMeta<
          typeof import('@pinia/nuxt').default extends NuxtModule<infer O>
            ? O | false
            : Record<string, unknown>
        >
      | false
    ['@pinia-plugin-persistedstate/nuxt']?:
      | ModuleDependencyMeta<
          typeof import('@pinia-plugin-persistedstate/nuxt').default extends NuxtModule<infer O>
            ? O | false
            : Record<string, unknown>
        >
      | false
    ['@nuxt/devtools']?:
      | ModuleDependencyMeta<
          typeof import('@nuxt/devtools').default extends NuxtModule<infer O>
            ? O | false
            : Record<string, unknown>
        >
      | false
    ['@nuxt/telemetry']?:
      | ModuleDependencyMeta<
          typeof import('@nuxt/telemetry').default extends NuxtModule<infer O>
            ? O | false
            : Record<string, unknown>
        >
      | false
  }
  interface NuxtOptions {
    /**
     * Configuration for `@pinia/nuxt`
     * @see https://www.npmjs.com/package/@pinia/nuxt
     */
    ['pinia']: typeof import('@pinia/nuxt').default extends NuxtModule<infer O, unknown, boolean>
      ? O | false
      : Record<string, any> | false
    /**
     * Configuration for `@pinia-plugin-persistedstate/nuxt`
     * @see https://www.npmjs.com/package/@pinia-plugin-persistedstate/nuxt
     */
    ['piniaPersistedstate']: typeof import('@pinia-plugin-persistedstate/nuxt').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? O | false
      : Record<string, any> | false
    /**
     * Configuration for `@nuxt/devtools`
     * @see https://www.npmjs.com/package/@nuxt/devtools
     */
    ['devtools']: typeof import('@nuxt/devtools').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? O | false
      : Record<string, any> | false
    /**
     * Configuration for `@nuxt/telemetry`
     * @see https://www.npmjs.com/package/@nuxt/telemetry
     */
    ['telemetry']: typeof import('@nuxt/telemetry').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? O | false
      : Record<string, any> | false
  }
  interface NuxtConfig {
    /**
     * Configuration for `@pinia/nuxt`
     * @see https://www.npmjs.com/package/@pinia/nuxt
     */
    ['pinia']?: typeof import('@pinia/nuxt').default extends NuxtModule<infer O, unknown, boolean>
      ? Partial<O> | false
      : Record<string, any> | false
    /**
     * Configuration for `@pinia-plugin-persistedstate/nuxt`
     * @see https://www.npmjs.com/package/@pinia-plugin-persistedstate/nuxt
     */
    ['piniaPersistedstate']?: typeof import('@pinia-plugin-persistedstate/nuxt').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? Partial<O> | false
      : Record<string, any> | false
    /**
     * Configuration for `@nuxt/devtools`
     * @see https://www.npmjs.com/package/@nuxt/devtools
     */
    ['devtools']?: typeof import('@nuxt/devtools').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? Partial<O> | false
      : Record<string, any> | false
    /**
     * Configuration for `@nuxt/telemetry`
     * @see https://www.npmjs.com/package/@nuxt/telemetry
     */
    ['telemetry']?: typeof import('@nuxt/telemetry').default extends NuxtModule<
      infer O,
      unknown,
      boolean
    >
      ? Partial<O> | false
      : Record<string, any> | false
    modules?: (
      | undefined
      | null
      | false
      | NuxtModule<any>
      | string
      | [NuxtModule | string, Record<string, any>]
      | ['@pinia/nuxt', Exclude<NuxtConfig['pinia'], boolean>]
      | ['@pinia-plugin-persistedstate/nuxt', Exclude<NuxtConfig['piniaPersistedstate'], boolean>]
      | ['@nuxt/devtools', Exclude<NuxtConfig['devtools'], boolean>]
      | ['@nuxt/telemetry', Exclude<NuxtConfig['telemetry'], boolean>]
    )[]
  }
  interface RuntimeConfig extends SharedRuntimeConfig {}
  interface PublicRuntimeConfig extends SharedPublicRuntimeConfig {}
}
declare module 'vue' {
  interface ComponentCustomProperties {
    $config: UserRuntimeConfig
  }
}
