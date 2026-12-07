import { useServerStore } from "../stores/store";


export function ServerList() {
	const servers = useServerStore((state) => state.servers);
	const deleteServer = useServerStore((state) => state.deleteServer);

	if (servers.length === 0) {
		return <p>No servers available</p>;
	}

	return (
		<ul>
			{servers.map((server) => (
				<li key={server.id}>
					{server.ip} <span style={{ marginLeft: "0.5em", color: "gray" }}>{server.id}</span>
					<button type="button" onClick={() => deleteServer(server.id)}>
						Delete
					</button>
				</li>
			))}
		</ul>
	)
}
