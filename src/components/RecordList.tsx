import { useZoneFileStore } from "../stores/store";
import type { ZoneFile } from "../model";

export function RecordList({ zoneFile }: { zoneFile: ZoneFile }) {
	const deleteRecord = useZoneFileStore((state) => state.deleteRecord);

	if (zoneFile.records.length === 0) {
		return <p>No records available</p>;
	}

	return (
		<ul>
			{zoneFile.records.map((record) => (
				<li key={record.id}>
					{record.name} {record.type} {record.value}
					<button type="button" onClick={() => deleteRecord(zoneFile.id, record.id)}>
						Delete
					</button>
				</li>
			))}
		</ul>
	);
}
