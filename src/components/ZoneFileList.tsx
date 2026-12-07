import { useZoneFileStore } from "../stores/store";
import type { ZoneFile } from "../model";
import { RecordEditor } from "./RecordEditor";
import { RecordList } from "./RecordList";

export function ZoneFileList() {
	const zoneFiles = useZoneFileStore((state) => state.zoneFiles);

	if (zoneFiles.length === 0) {
		return <p>No zone files available</p>;
	}

	return (
		<>
			{zoneFiles.map((zoneFile) => (<ZoneFileComp zoneFile={zoneFile} key={zoneFile.id} />))}
		</>
	)
}

function ZoneFileComp({ zoneFile }: { zoneFile: ZoneFile }) {
	const deleteZoneFile = useZoneFileStore((state) => state.deleteZoneFile);

	return (
		<details style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "10px" }}>
			<summary>{zoneFile.origin || "."}</summary>
			<div>
				ID: {zoneFile.id}
				<button type="button" onClick={() => deleteZoneFile(zoneFile.id)}>
					Delete
				</button>
			</div>
			<RecordList zoneFile={zoneFile} />
			<RecordEditor zoneFileId={zoneFile.id} />
		</details>
	);
}
