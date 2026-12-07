import { useServerStore } from "../stores/store";

export function ServerEditor() {
	const addServer = useServerStore((state) => state.addServer);

	return (
		<div>
			<h2>Create a server</h2>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					const form = event.currentTarget;
					const formData = new FormData(form);
					const ipValue = formData.get("ip");
					const ip = typeof ipValue === "string" ? ipValue.trim() : "";
					if (ip) {
						addServer({ ip });
						form.reset();
						const nameInput = form.elements.namedItem("name");
						if (nameInput instanceof HTMLInputElement) {
							nameInput.focus();
						}
					}
				}}
			>
				<input type="text" name="ip" aria-label="Server IP" />
				<button type="submit">Add server</button>
			</form>
		</div>
	);
}
