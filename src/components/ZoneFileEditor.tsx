import { useServerStore, useZoneFileStore } from "../stores/store";

export function ZoneFileEditor() {
	const servers = useServerStore((state) => state.servers);
	const addZoneFile = useZoneFileStore((state) => state.addZoneFile);

	return (
		<div>
			<h3>Create a zone file</h3>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					const form = event.currentTarget;
					const formData = new FormData(form);
					const hostValue = formData.get("host");
					const originValue = formData.get("origin");
					const host = typeof hostValue === "string" ? hostValue : "";
					const origin = typeof originValue === "string" ? originValue.trim() : "";
					if (host && origin) {
						addZoneFile({ host, origin, records: [] });
						form.reset();
						const originInput = form.elements.namedItem("origin");
						if (originInput instanceof HTMLInputElement) {
							originInput.focus();
						}
					}
				}}
			>
				<select name="host" aria-label="Host server" defaultValue="">
					<option value="" disabled>
						Select a server
					</option>
					{servers.map((server) => (
						<option key={server.id} value={server.id}>
							{server.ip}
						</option>
					))}
				</select>
				<input type="text" name="origin" aria-label="Zone origin" placeholder="example.com." />
				<button type="submit">Add zone file</button>
			</form>
		</div>
	);
}
