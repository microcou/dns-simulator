import { ZoneFileEditor } from "../components/ZoneFileEditor";
import { ZoneFileList } from "../components/ZoneFileList";

export function ZoneFileView() {

	return (
		<div style={{ border: "1px solid black", padding: "1em" }}>
			<h1>Zone Files</h1>
			<ZoneFileList />
			<ZoneFileEditor />
		</div>
	);
}
