
import { NodeItem, SubConfig } from './types';
import { CONFIG } from './config';

export function buildLinks(nodes: NodeItem[], config: SubConfig): string[] {
	const links: string[] = [];

	nodes.forEach(node => {
		const isTls = CONFIG.CF_HTTPS_PROTS.includes(node.port);
		if (config.tlsOnly && !isTls) return;


		const nodeName = encodeURIComponent(`${node.name}-${node.port}`);
		const address = node.ip.includes(':') ? `[${node.ip}]` : node.ip;

		if (config.protocol === 'vless') {

			const params = new URLSearchParams({
				encryption: 'none',
				security: config.tls ? 'tls' : 'none',
				sni: config.domain,
				type: 'ws',
				host: config.domain,
				path: config.path,
			});

			links.push(`vless://${config.user}@${address}:${node.port}?${params.toString()}#${nodeName}`);
		}
		else if (config.protocol === 'trojan') {
			const params = new URLSearchParams({
				security: config.tls ? 'tls' : 'none',
				sni: config.domain,
				type: 'ws',
				host: config.domain,
				path: config.path,
			});

			links.push(`trojan://${config.user}@${address}:${node.port}?${params.toString()}#${nodeName}`);
		}
		else if (config.protocol === 'vmess') {

			const vmessObj = {
				v: '2',
				ps: nodeName,
				add: node.ip,
				port: node.port.toString(),
				id: config.user,
				aid: '0',
				scy: 'auto',
				net: 'ws',
				type: 'none',
				host: config.domain,
				path: config.path,
				tls: config.tls ? 'tls' : 'none',
				sni: config.tls ? config.domain : '',
			};

			const jsonStr = JSON.stringify(vmessObj);

			const vmessBase64 = btoa(
				encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g,
					(_, p1) => String.fromCharCode(parseInt(p1, 16)))
			);

			links.push(`vmess://${vmessBase64}`);
		}
	});
	return links;
}
