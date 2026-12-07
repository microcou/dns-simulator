import { createContext, useContext, useState } from "react";
import { useNameTreeStore, type NameTreeNode } from "../stores/nameTree";
import { generateId, unsafeHash } from "../utils";

const NameAsciiContext = createContext({
	showRecords: true,
	showFullName: true,
	colorSeed: generateId(8),
});

function sortChildren(children: NameTreeNode[]) {
	return [...children].sort(function (a, b) {
		// if (a.isZoneStart && !b.isZoneStart) return 1;
		// if (!a.isZoneStart && b.isZoneStart) return -1;

		// const aNumChildren = a.children ? a.children.length : 0;
		// const bNumChildren = b.children ? b.children.length : 0;

		// if (aNumChildren && !bNumChildren) return 1;
		// if (!aNumChildren && bNumChildren) return -1;

		return a.name.localeCompare(b.name);
	});
}

export function NameAsciiView() {
	const tree = useNameTreeStore((state) => state.tree);

	const [showRecords, setShowRecords] = useState(true);
	const [showFullName, setShowFullName] = useState(true);
	const [colorSeed, setColorSeed] = useState(() => generateId(8));

	let level = 0;

	return (
		<NameAsciiContext.Provider value={{ showRecords, showFullName, colorSeed }}>
			<div>
				<div style={{ display: "flex", gap: "1em", alignItems: "center", marginBottom: "0.5em" }}>
					<label>
						<input
							type="checkbox"
							checked={showRecords}
							onChange={(e) => setShowRecords(e.target.checked)}
						/>{" "}
						Show RR
					</label>
					<label>
						<input
							type="checkbox"
							checked={showFullName}
							onChange={(e) => setShowFullName(e.target.checked)}
						/>{" "}
						Show FQDN
					</label>
					<button type="button" onClick={() => setColorSeed(generateId(8))}>
						Change colors
					</button>
				</div>
				<div aria-label="Domain name tree" style={{ border: "1px solid black" }}>
					<DomainNameNode level={level} node={tree} parentZone="" parentDomainName="" />
				</div>
			</div>
		</NameAsciiContext.Provider>
	);
}

function domainNameToColor(str: string) {
	while (str.length < 10) str += str;
	const hash = unsafeHash(str);
	const hue = hash % 360;
	const saturation = 50 + (hash % 20);
	const lightness = 50 + (hash % 30);
	return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

function DomainNameNode({
	node,
	level,
	parentZone,
	parentDomainName,
}: {
	node: NameTreeNode;
	level: number;
	parentZone: string;
	parentDomainName: string;
}) {
	const context = useContext(NameAsciiContext);
	const name = node.name;
	const children = sortChildren(node.children ?? []);
	const records = node.records ?? [];

	const color = domainNameToColor((node.isZoneStart ? node.name : parentZone) + context.colorSeed);

	const fullName = !parentDomainName
		? "."
		: parentDomainName == "."
			? name + "."
			: name + "." + parentDomainName;

	return (
		<div
			style={{
				backgroundColor: color,
				border: node.isZoneStart ? "1px solid black" : "none",
				margin: node.isZoneStart ? `-1px -1px 0 -1px` : "0",
				paddingLeft: 20,
			}}
		>
			<div style={{ fontWeight: node.isZoneStart ? "bold" : "normal" }}>
				{context.showFullName ? fullName : name}

				{context.showRecords && (
					<span style={{ fontStyle: "italic", marginLeft: "1rem", color: "#555" }} >
						{records.map((record, index) => (
							<span key={index} style={{ marginRight: "1rem" }}>
								{record.type} {record.value}
							</span>
						))}
					</span>
				)}
			</div>



			{children.map((child) => (
				<DomainNameNode
					key={child.name}
					node={child}
					level={level + 1}
					parentZone={child.isZoneStart ? child.name : parentZone}
					parentDomainName={fullName}
				/>
			))}
		</div>
	);
}
