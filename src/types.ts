// 优选节点配置项
export interface NodeItem {
	ip: string;
	port: number;
	name: string;
	colo?: string;
	isp?: string;
}
// 订阅配置项
export interface SubConfig {
	user: string;
	domain: string;
	path: string;

	tlsOnly: boolean;
	useDomain: boolean;
	useDynamic: boolean;
	useGithub: boolean;

	protocol: 'vless' | 'vmess' | 'trojan';

	tls: boolean;
	customScu?: string;
}
// 环境变量配置项
export interface Env {
	CUSTOM_SCU?: string;
}

