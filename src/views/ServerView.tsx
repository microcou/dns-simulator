import { useServerStore } from "../stores/store";
import { ServerList } from "../components/ServerList"
import { ServerEditor } from "../components/ServerEditor"

export function ServerView() {
	return (
		<div style={{ border: "1px solid black", padding: "1em" }}>
			<h1>Server View</h1>
			<ServerList />
			<ServerEditor />
		</div>
	);
}
