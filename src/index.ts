
import { Env, SubConfig } from './types';
import { fetchAllNodes } from './fetcher';
import { buildLinks } from './builder';
import { CONFIG } from './config';

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		const path = url.pathname;

		const match = path.match(/^\/([^\/]+)\/sub$/);
		if (!match) {
			return new Response('Invalid Path: Please use /UUID/sub', { status: 400 });
		}

		const uuid = match[1];

		const config: SubConfig = {
			user: uuid,
			domain: url.searchParams.get('domain') || 'icook.hk',
			path: url.searchParams.get('path') || '/',

			useDomain: url.searchParams.get('epd') !== 'no',
			useDynamic: url.searchParams.get('epi') !== 'no',
			useGithub: url.searchParams.get('egi') !== 'no',

			protocol: (url.searchParams.get('protocol') as any) || 'vless',

			tls: url.searchParams.get('tls') !== 'false',

			tlsOnly: url.searchParams.get('dkby') === 'yes',

			customScu: env.CUSTOM_SCU || CONFIG.DEFAULT_SUB_URL || 'https://url.v1.mk/sub'
		};

		const target = url.searchParams.get('target');

		try {

			if (target === 'clash') {

				const rawUrl = new URL(request.url);
				rawUrl.searchParams.delete('target');

				const encodedUrl = encodeURIComponent(rawUrl.toString());
				const scuUrl = `${config.customScu}?target=clash&url=${encodedUrl}&insert=false`;
				const response = await fetch(scuUrl);
				return response;
			}
			const nodes = await fetchAllNodes(config);
			const links = buildLinks(nodes, config);
			const base64Subscription = btoa(links.join('\n'));

			return new Response(base64Subscription, {
				headers: {
					'content-type': 'text/plain; charset=utf-8',
					'Cache-Control': 'no-cache'
				}
			});
		} catch (error) {
			return new Response('Error processing request', { status: 500 });
		}
	}
};

