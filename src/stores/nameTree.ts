import { create } from "zustand";
import type { ZoneFile } from "../model";
import { useZoneFileStore } from "./store";
import { fqdnToLabelsFromRoot } from "../utils";

export type NameTreeNode = {
	name: string; // single label; "." for the root
	isZoneStart?: boolean;
	children?: NameTreeNode[];
	records?: { type: string; value: string }[];
};

function findOrCreateChild(parent: NameTreeNode, label: string): NameTreeNode {
	parent.children ??= [];
	let child = parent.children.find((c) => c.name === label);
	if (!child) {
		child = { name: label };
		parent.children.push(child);
	}
	return child;
}

function findOrCreateNode(root: NameTreeNode, labelsFromRoot: string[]): NameTreeNode {
	return labelsFromRoot.reduce(findOrCreateChild, root);
}

// Record names are relative to the zone origin, "@" is the origin itself,
// and a trailing dot makes the name absolute.
function recordNameToLabelsFromRoot(recordName: string, originLabels: string[]): string[] {
	if (recordName === "@") return originLabels;
	if (recordName.endsWith(".")) return fqdnToLabelsFromRoot(recordName);
	return [...originLabels, ...fqdnToLabelsFromRoot(recordName)];
}

interface NameTreeStore {
	tree: NameTreeNode;
}

export const useNameTreeStore = create<NameTreeStore>(() => ({
	tree: deriveNameTreeFromZoneFiles(useZoneFileStore.getState().zoneFiles),
}));

// Recompute the tree on every zone file mutation (the store replaces `zoneFiles` on each change).
useZoneFileStore.subscribe((state, previousState) => {
	if (state.zoneFiles !== previousState.zoneFiles) {
		useNameTreeStore.setState({ tree: deriveNameTreeFromZoneFiles(state.zoneFiles) });
	}
});

// Pure function: the name tree is entirely derived from the zone files.
function deriveNameTreeFromZoneFiles(zoneFiles: ZoneFile[]): NameTreeNode {
	const root: NameTreeNode = { name: ".", isZoneStart: true };

	for (const zoneFile of zoneFiles) {
		const originLabels = fqdnToLabelsFromRoot(zoneFile.origin);
		findOrCreateNode(root, originLabels).isZoneStart = true;

		for (const record of zoneFile.records) {
			const node = findOrCreateNode(root, recordNameToLabelsFromRoot(record.name, originLabels));
			node.records ??= [];
			node.records.push({ type: record.type, value: record.value });
		}
	}

	return root;
}
