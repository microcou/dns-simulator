import { create } from "zustand";
import type { ZoneFile } from "../model";
import { useZoneFileStore } from "./store";
import { isFqdn, isFqdnLabels, splitDomainName } from "../utils";

export type NameTreeNode = {
	label: string; // single label; "." for the root
	isZoneStart?: boolean;
	children?: NameTreeNode[];
	records?: { type: string; value: string }[];
};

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
	const root: NameTreeNode = { label: "", isZoneStart: true };

	for (const zoneFile of zoneFiles) {
		const zoneLabels = splitDomainName(zoneFile.origin);

		if (!isFqdnLabels(zoneLabels)) {
			console.log(`Zone file ignored : invalid origin: ${zoneFile.origin}`);
			continue;
		}

		const zoneOriginNode =
			zoneLabels.length == 1 ? root : findOrCreateChildNode(root, zoneLabels.slice(1));

		zoneOriginNode.isZoneStart = true; // delegation not supported yet : we simplify by assuming one zone start per zone file

		for (const record of zoneFile.records) {
			const recordLabels = computeRecordLabels(record.name, zoneLabels);

			if (!isFqdnLabels(recordLabels)) {
				console.log(`Record ignored : invalid name: ${record.name}`);
				continue;
			}

			if (!isRecordNameWithinZone(recordLabels, zoneLabels)) {
				console.log(`Record ignored : name not within zone: ${record.name} vs ${zoneFile.origin}`);
				continue;
			}

			const node = findOrCreateChildNode(zoneOriginNode, recordLabels.slice(zoneLabels.length));
			node.records ??= [];
			node.records.push({ type: record.type, value: record.value });
		}
	}
	return root;
}

function findOrCreateChildNode(root: NameTreeNode, labelsFromRoot: string[]): NameTreeNode {
	let currentNode = root;

	for (let i = 0; i < labelsFromRoot.length; i++) {
		const label = labelsFromRoot[i];
		currentNode = findOrCreateChild(currentNode, label);
	}

	return currentNode;
}

function findOrCreateChild(parent: NameTreeNode, label: string): NameTreeNode {
	parent.children ??= [];
	let child = parent.children.find((c) => c.label === label);
	if (!child) {
		child = { label: label };
		parent.children.push(child);
	}
	return child;
}

// Record names are relative to the zone origin, "@" is the origin itself,
// and a trailing dot makes the name absolute.
function computeRecordLabels(recordName: string, originLabels: string[]): string[] {
	if (recordName === "@") return originLabels;
	if (recordName.endsWith(".")) return splitDomainName(recordName);
	return [...originLabels, ...splitDomainName(recordName)];
}

function isRecordNameWithinZone(recordLabels: string[], zoneLabels: string[]): boolean {
	if (recordLabels.length < zoneLabels.length) {
		return false;
	}

	for (let i = 0; i < zoneLabels.length; i++) {
		if (recordLabels[i] !== zoneLabels[i]) {
			return false;
		}
	}

	return true;
}
