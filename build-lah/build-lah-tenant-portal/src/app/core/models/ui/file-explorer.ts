import { FileNodeType } from './enum';

export interface FileNode {
	id: string;
	name: string;
	type: FileNodeType;
	checked?: boolean;
	size?: number; // in bytes, only for files
	downloadUrl?: string; // only for files
	displayUrl?: string; // only for files
	createdAt?: Date;
	createdByName?: string;
	isPinned?: boolean;
}
