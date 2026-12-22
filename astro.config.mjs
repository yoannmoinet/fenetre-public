import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
    site: 'https://getfenet.re',
    trailingSlash: 'ignore',
    build: { format: 'directory' },
    integrations: [sitemap()]
});
