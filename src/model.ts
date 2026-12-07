export interface Server {
	id: string;
	ip: string;
}

export interface Name {
	id: string;
	name: string;
}

export interface ZoneFile {
	id: string;
	host: string; // id of the host server
	origin: string; // FQDN from root
	records: Array<Record>;
}

export interface Record {
	id: string;
	type: string;
	name: string; // relative to the zone file's origin
	value: string;
}
