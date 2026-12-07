import "./HomePage.css";
import { ServerView } from "../views/ServerView";
import { NameAsciiView } from "../views/NameAsciiView";
import { ZoneFileView } from "../views/ZoneFileView";

export function HomePage() {
	return (
		<main>
			<h1>DNS Simulator</h1>
			<div className="home-layout">
				<div className="home-layout__column">
					<NameAsciiView />
				</div>
				<div className="home-layout__column">
					<ZoneFileView />
					<ServerView />
				</div>
			</div>
		</main>
	);
}
