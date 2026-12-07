import { useZoneFileStore } from "../stores/store";

const recordTypes = ["A", "AAAA", "CNAME", "MX", "NS", "TXT"];

export function RecordEditor({ zoneFileId }: { zoneFileId: string }) {
	const addRecord = useZoneFileStore((state) => state.addRecord);

	return (
		<div>
			<h4>Create a record</h4>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					const form = event.currentTarget;
					const formData = new FormData(form);
					const typeValue = formData.get("type");
					const nameValue = formData.get("name");
					const valueValue = formData.get("value");
					const type = typeof typeValue === "string" ? typeValue : "";
					const name = typeof nameValue === "string" ? nameValue.trim() : "";
					const value = typeof valueValue === "string" ? valueValue.trim() : "";
					if (type && name && value) {
						addRecord(zoneFileId, { type, name, value });
						form.reset();
						const nameInput = form.elements.namedItem("name");
						if (nameInput instanceof HTMLInputElement) {
							nameInput.focus();
						}
					}
				}}
			>
				<input type="text" name="name" aria-label="Record name" placeholder="www" />
				<select name="type" aria-label="Record type" defaultValue="A">
					{recordTypes.map((type) => (
						<option key={type} value={type}>
							{type}
						</option>
					))}
				</select>
				<input type="text" name="value" aria-label="Record value" placeholder="127.0.0.1" />
				<button type="submit">Add record</button>
			</form>
		</div>
	);
}
