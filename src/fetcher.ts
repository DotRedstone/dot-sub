
import { NodeItem, SubConfig } from './types';
import { CONFIG } from './config';

function getStaticDomain(): NodeItem[] {
	return CONFIG.DIRECT_DOMAINS.map(item => ({
		ip: item.domain,
		port: 443,
		name: `优选域名 - ${item.name}`
	}));
}

async function fetchGitHubIPs(): Promise<NodeItem[]> {
	const nodeList: NodeItem[] = [];
	try {
		const response = await fetch(CONFIG.DEFAULT_IP_URL);
		if (!response.ok) return [];
		const text = await response.text();
		const lines = text.split('\n').filter(line => line.trim() !== '');

		for (const line of lines) {
			const [mainPart, name] = line.split('#');
			const [ip, portStr] = mainPart.split(':');
			if (ip) {
				nodeList.push({
					ip: ip.trim().replace(/^\[|\]$/g, ''),
					port: portStr ? parseInt(portStr) : 443,
					name: name ? name.trim() : ip.trim()
				});
			}
		}
	} catch (error) {
		console.error('Error fetching GitHub IPs:', error);
	}
	return nodeList;
}

async function FetchWetestIPs(url: string): Promise<NodeItem[]> {
	const nodeList: NodeItem[] = [];
	try {
		const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
		if (!response.ok) return [];
		const html = await response.text();

		const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/g;

		const cellRegex = /td data-label="线路名称">(.+?)<\/td>[\s\S]*?<td data-label="优选地址">([\d.:a-fA-F]+)<\/td>[\s\S]*?<td data-label="数据中心">(.+?)<\/td>/;

		let match;
		while ((match = rowRegex.exec(html)) !== null) {
			const rowHtml = match[0];
			const cellMatch = rowHtml.match(cellRegex);

			if (cellMatch && cellMatch[1] && cellMatch[2]) {
				const isp = cellMatch[1].trim().replace(/<.*?>/g, '');
				const ip = cellMatch[2].trim();
				const colo = cellMatch[3] ? cellMatch[3].trim().replace(/<.*?>/g, '') : '';

				nodeList.push({
					ip: ip,
					port: 443,
					name: `动态-${isp}`,
					isp: isp,
					colo: colo
				});
			}
		}
	} catch (e) {
		console.error(`error fetching dynamic IPs (${url}): ${e}`);
	}
	return nodeList;
}
export async function fetchAllNodes(config: SubConfig): Promise<NodeItem[]> {
	let allNodes: NodeItem[] = [];

	if (config.useDomain) {
		allNodes = allNodes.concat(getStaticDomain());
	}

	const fetchPromises: Promise<NodeItem[]>[] = [];

	if (config.useGithub) {
		fetchPromises.push(fetchGitHubIPs());
	}

	if (config.useDynamic) {
		fetchPromises.push(FetchWetestIPs(CONFIG.WETEST_V4_URL));
		fetchPromises.push(FetchWetestIPs(CONFIG.WETEST_V6_URL));
	}

	const results = await Promise.all(fetchPromises);

	results.forEach(nodes => {
		allNodes = allNodes.concat(nodes);
	})

	return allNodes;
}
