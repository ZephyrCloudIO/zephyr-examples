import { defineConfig } from "vite-plus";
import { remoteConfig } from "../../remote-config";

export default defineConfig(remoteConfig("checkout"));
