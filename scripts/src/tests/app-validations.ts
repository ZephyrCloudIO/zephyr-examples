interface AppValidation {
  uniqueText: string[];
  required?: boolean;
}

// App-specific validation rules with unique content to verify correct deployment
export const APP_VALIDATIONS: Record<string, AppValidation> = {
  // Framework-specific apps
  "angular-vite-zephyr-template": {
    uniqueText: ["Angular", "Starter", "Zephyr Cloud"],
  },
  "react-vite-ts": {
    uniqueText: ["Vite", "Starter", "Zephyr Cloud"],
  },
  "ember-vite": {
    uniqueText: ["Ember", "Starter", "Zephyr Cloud"],
  },
  "solid-zephyr-template": {
    uniqueText: ["Solid", "Starter", "Zephyr Cloud"],
  },
  "svelte-zephyr-template": {
    uniqueText: ["Svelte", "Starter", "Zephyr Cloud"],
  },
  "modernjs": {
    uniqueText: ["ModernJS", "Starter", "Zephyr Cloud"],
  },
  "nitro-elysia": {
    uniqueText: ["Hello Zephyr from Elysia and Nitro!"],
  },
  "nitro-hello-world": {
    uniqueText: ["Hello Zephyr from Nitro!"],
  },
  "nitro-hono": {
    uniqueText: ["Hello Zephyr from Hono and Nitro!"],
  },
  // SSR examples: the Zephyr URL serves the client-rendered fallback of each app.
  "ssr-html-shell": {
    uniqueText: ["Zephyr SSR HTML Shell"],
  },
  "ssr-release-pinning": {
    uniqueText: ["Zephyr SSR Release Pinning"],
  },
  "ssr-snapshot-assets": {
    uniqueText: ["Zephyr SSR Snapshot Assets"],
  },
  "nx-ng": {
    uniqueText: ["Welcome", "Hello there"],
  },
  "parcel-react": {
    uniqueText: ["Parcel", "Starter", "Zephyr Cloud"],
  },
  "rspack-react-starter": {
    uniqueText: ["Rspack", "React"],
  },
  "rolldown-react": {
    uniqueText: ["Rolldown", "Starter", "Zephyr Cloud"],
  },
  "rollup-react-ts": {
    uniqueText: ["Rollup", "Starter", "Zephyr Cloud"],
  },
  "rspress-ssg": {
    uniqueText: ["My Site", "A cool website!"],
  },

  // Module Federation apps
  "create-mf-app-rspack-host": {
    uniqueText: ["with zephyr", "react", "TypeScript"],
  },
  "default-webpack-mf-first": {
    uniqueText: ["App1", "App 2"],
  },
  "default-webpack-mf-second": {
    uniqueText: ["App 2"],
  },
  host: {
    uniqueText: ["Hello there", "Welcome host", "Remote1", "Remote2"],
  },
  "rspack-remote1": {
    uniqueText: ["Hello there", "Welcome rspack_remote1"],
  },
  "rspack-remote2": {
    uniqueText: ["Hello there", "Welcome rspack_remote2"],
  },
  shell: {
    uniqueText: ["Hello there", "Welcome shell"],
  },
  remote1: {
    uniqueText: ["Remote 1", "Module Federation"],
  },
  remote2: {
    uniqueText: ["Remote 2", "Module Federation"],
  },
  "angular-vite-host": {
    uniqueText: [
      "Angular + Vite",
      "Remote loaded by the host",
      "Federated starter card",
      "angular_vite_remote",
    ],
  },
  "angular-vite-remote": {
    uniqueText: [
      "Federated starter card",
      "angular_vite_remote",
      "./PromoCard",
    ],
  },

  // Airbnb clone microfrontends
  "airbnb-react-host": {
    uniqueText: ["Airbnb", "your home"],
  },
  "airbnb-categories": {
    uniqueText: ["Beach", "Windmills"],
  },
  "airbnb-favorites": {
    uniqueText: ["Favorites", "favorited"],
  },
  "airbnb-home": {
    uniqueText: ["Americas", "Europe"],
  },
  "airbnb-properties": {
    uniqueText: ["Properties", "List of your properties"],
  },
  "airbnb-reservations": {
    uniqueText: ["Reservations", "Bookings on your properties"],
  },
  "airbnb-trips": {
    uniqueText: ["Trips", "Where you've been and where you're going"],
  },

  // Basehref examples
  "basehref-rspack-app": {
    uniqueText: ["Rspack", "React", "TypeScript"],
  },
  "basehref-vite-app": {
    uniqueText: ["BaseHref Vite Example", "Configuration Info"],
  },
  "basehref-webpack-app": {
    uniqueText: ["BaseHref Webpack Example", "Navigation"],
  },

  // Tractor v2 microfrontends
  "tractor-v2-app": {
    uniqueText: [
      "Machines",
      "Stores",
      "Classic Tractors",
      "Autonomous Tractors",
    ],
  },
  "tractor-v2-checkout": {
    uniqueText: ["Checkout Remote", "Cart Page"],
  },
  "tractor-v2-decide": {
    uniqueText: ["Decide Remote", "Product Page"],
  },
  "tractor-v2-explore": {
    uniqueText: ["Explore Remote", "Home Page"],
  },

  // Team microfrontends
  "team-blue": {
    uniqueText: ["basket", "item"],
  },
  "team-green": {
    uniqueText: ["Related", "Products"],
  },
  "team-red": {
    uniqueText: ["The Model Store", "Tractor"],
  },

  // Other
  "vite-host": {
    uniqueText: ["Zephyr Store", "Edge Hoodie", "Frequently Federated Together", "Your Cart", "Release channels"],
  },
  "vite-remote": {
    uniqueText: ["Account · Vite", "Release channels"],
  },
  "vite-rspack": {
    uniqueText: ["Catalog · Rspack", "Edge Hoodie"],
  },
  "vite-webpack": {
    uniqueText: ["Checkout · Webpack", "Your Cart"],
  },
  "vite-product": {
    uniqueText: ["Product · Rspack", "Add to cart"],
  },
  "vite-design": {
    uniqueText: ["Design system · Rspack", "Obsidian Emerald", "Aurora Precision"],
  },
  "-react-vite-nx-source": {
    uniqueText: ["Welcome react-vite-nx", "Hello there"],
  },
  "-mf-nx-rspack-host": {
    uniqueText: ["Welcome host", "Remote1", "Remote2"],
  },
  astro: {
    uniqueText: ["Astro", "Starter", "Zephyr Cloud"],
  },
  "mf-react-rsbuild-consumer": {
    uniqueText: ["Rsbuild with React", "Provider button"],
  },
  "mf-react-rsbuild-provider": {
    uniqueText: ["Basic Host-Remote", "Provider button"],
  },
  "angular-vite-store-host": {
    uniqueText: [
      "Zephyr Store",
      "NEVER LOCALHOST",
      "Sub-ms Mechanical Keyboard",
      "Frequently Federated Together",
      "Your Cart",
      "Release channels",
      "Inspect Config",
    ],
    required: true,
  },
  "angular-vite-catalog": {
    uniqueText: ["Catalog · Vite", "Edge Hoodie", "Sub-ms Mechanical Keyboard"],
    required: true,
  },
  "angular-vite-product": {
    uniqueText: ["Product · Vite", "Edge Hoodie", "Frequently Federated Together"],
    required: true,
  },
  "angular-vite-checkout": {
    uniqueText: ["Checkout · Vite", "Your Cart", "ZEPHYR20", "Proceed to Checkout"],
    required: true,
  },
  "angular-vite-account": {
    uniqueText: ["Account · Vite", "Ada Park", "Release channels", "Manage channels"],
    required: true,
  },
  "angular-vite-design": {
    uniqueText: ["Design system · Vite", "Obsidian Emerald v1.4", "Aurora Precision v2.0"],
    required: true,
  },
  "angular-rsbuild-store-host": {
    uniqueText: [
      "Zephyr Store",
      "NEVER LOCALHOST",
      "Sub-ms Mechanical Keyboard",
      "Frequently Federated Together",
      "Your Cart",
      "Release channels",
      "Inspect Config",
    ],
    required: true,
  },
  "angular-rsbuild-catalog": {
    uniqueText: ["Catalog · Rsbuild", "Edge Hoodie", "Sub-ms Mechanical Keyboard"],
    required: true,
  },
  "angular-rsbuild-product": {
    uniqueText: ["Product · Rsbuild", "Edge Hoodie", "Frequently Federated Together"],
    required: true,
  },
  "angular-rsbuild-checkout": {
    uniqueText: ["Checkout · Rsbuild", "Your Cart", "ZEPHYR20", "Proceed to Checkout"],
    required: true,
  },
  "angular-rsbuild-account": {
    uniqueText: ["Account · Rsbuild", "Ada Park", "Release channels", "Manage channels"],
    required: true,
  },
  "angular-rsbuild-design": {
    uniqueText: ["Design system · Rsbuild", "Obsidian Emerald v1.4", "Aurora Precision v2.0"],
    required: true,
  },
  "angular-rsbuild-host": {
    uniqueText: ["Angular + Rsbuild", "Remote loaded by the host"],
    required: true,
  },
  "angular-rsbuild-remote": {
    uniqueText: ["Federated starter card", "angular_rsbuild_remote"],
    required: true,
  },
  "tanstack-router-rsbuild-host": {
    uniqueText: ["TanStack Router + Rsbuild", "Zephyr Shop"],
    required: true,
  },
  "tanstack-router-rsbuild-catalog": {
    uniqueText: ["Catalog remote", "Edge Hoodie"],
    required: true,
  },
  "ssr-runtime-remotes-host": {
    uniqueText: ["Zephyr SSR Runtime Remotes", "Trail running shoe"],
    required: true,
  },
  "ssr-runtime-remotes-product": {
    uniqueText: ["Product card remote", "Trail running shoe"],
    required: true,
  },
  // TODO: pending checks for deployment
  // Snapshot assets have incorrect pathing
  // "react-components-starter": {
  //   uniqueText: [""],
  // },
  "tanstack-start": {
    uniqueText: ["TanStack Start", "Starter", "Zephyr Cloud"],
  },
  "rspack-react": {
    uniqueText: ["Rspack", "Starter", "Zephyr Cloud"],
  },
  "rspress": {
    uniqueText: ["My Site", "A cool website!"],
  },
  "vite-angular": {
    uniqueText: ["Angular", "Starter", "Zephyr Cloud"],
  },
  "vite-ember": {
    uniqueText: ["Ember", "Vite", "Zephyr Cloud"],
  },
  "vite-react": {
    uniqueText: ["Vite", "Starter", "Zephyr Cloud"],
  },
  "vite-svelte": {
    uniqueText: ["Svelte", "Starter", "Zephyr Cloud"],
  },
  "vite-solid": {
    uniqueText: ["Solid", "Starter", "Zephyr Cloud"],
  },
  "turbo-host": {
    uniqueText: ["Zephyr Cloud Starter", "Footer", "Documentation"],
  },
  "turbo-home": {
    uniqueText: ["Zephyr Cloud Starter", "Footer", "Documentation"],
  },
  "turbo-settings": {
    uniqueText: ["Zephyr Cloud Starter", "Footer", "Documentation"],
  },
  "tsdown-react-components": {
    uniqueText: ["tsdown", "Starter", "Zephyr Cloud"],
  },
  "zephyr-example-astro": {
    uniqueText: ["Astro", "Starter", "Zephyr Cloud"],
  }
};
