import { create } from "zustand";
import type { Name, Record, Server, ZoneFile } from "../model";
import { generateId } from "../utils";

interface NameStore {
	names: Name[];
	addName: (name: string) => void;
	deleteName: (id: string) => void;
}

interface ServerStore {
	servers: Server[];
	addServer: (server: Omit<Server, "id">) => void;
	deleteServer: (id: string) => void;
}

interface ZoneFileStore {
	zoneFiles: ZoneFile[];
	addZoneFile: (zoneFile: Omit<ZoneFile, "id">) => void;
	deleteZoneFile: (id: string) => void;
	addRecord: (zoneFileId: string, record: Omit<Record, "id">) => void;
	deleteRecord: (zoneFileId: string, recordId: string) => void;
	updateRecord: (
		zoneFileId: string,
		recordId: string,
		updates: Partial<Omit<Record, "id">>,
	) => void;
}

const initialNames = ["lorem", "ipsum", "dolor"].map((name) => ({ id: generateId(32), name }));

const rootServer: Server = { id: generateId(32), ip: "198.41.0.4" }; // a.root-servers.net

const initialServers: Server[] = [rootServer];

const initialZoneFiles: ZoneFile[] = [
	{
		id: generateId(32),
		host: rootServer.id,
		origin: ".",
		records: [{ id: generateId(32), type: "A", name: "a.root-servers.net", value: rootServer.ip }],
	},
];

export const useNameStore = create<NameStore>((set) => ({
	names: initialNames,
	addName: (name) =>
		set((state) => ({
			names: state.names.concat({ id: generateId(32), name }),
		})),
	deleteName: (id) =>
		set((state) => ({
			names: state.names.filter((name) => name.id !== id),
		})),
}));

export const useServerStore = create<ServerStore>((set) => ({
	servers: initialServers,
	addServer: (server) =>
		set((state) => ({
			servers: state.servers.concat({ ...server, id: generateId(32) }),
		})),
	deleteServer: (id) =>
		set((state) => ({
			servers: state.servers.filter((server) => server.id !== id),
		})),
}));

export const useZoneFileStore = create<ZoneFileStore>((set) => ({
	zoneFiles: initialZoneFiles,
	addZoneFile: (zoneFile) =>
		set((state) => ({
			zoneFiles: state.zoneFiles.concat({ ...zoneFile, id: generateId(32) }),
		})),
	deleteZoneFile: (id) =>
		set((state) => ({
			zoneFiles: state.zoneFiles.filter((zoneFile) => zoneFile.id !== id),
		})),
	addRecord: (zoneFileId, record) =>
		set((state) => ({
			zoneFiles: state.zoneFiles.map((zoneFile) =>
				zoneFile.id === zoneFileId
					? {
							...zoneFile,
							records: zoneFile.records.concat({ ...record, id: generateId(32) }),
						}
					: zoneFile,
			),
		})),
	deleteRecord: (zoneFileId, recordId) =>
		set((state) => ({
			zoneFiles: state.zoneFiles.map((zoneFile) =>
				zoneFile.id === zoneFileId
					? {
							...zoneFile,
							records: zoneFile.records.filter((record) => record.id !== recordId),
						}
					: zoneFile,
			),
		})),
	updateRecord: (zoneFileId, recordId, updates) =>
		set((state) => ({
			zoneFiles: state.zoneFiles.map((zoneFile) =>
				zoneFile.id === zoneFileId
					? {
							...zoneFile,
							records: zoneFile.records.map((record) =>
								record.id === recordId ? { ...record, ...updates } : record,
							),
						}
					: zoneFile,
			),
		})),
}));
