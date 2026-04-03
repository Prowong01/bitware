import type { PackageModel } from "./package-model";

export interface SessionTypeModel {
    id: string;
    name: string;
    description: string | null;
    isOnline: boolean;
    isInPerson: boolean;
}

export interface SessionTypePackageModel {
    id: string;
    name: string;
    description: string | null;
    isOnline: boolean;
    isInPerson: boolean;
    packages: PackageModel[];
}

export interface SessionTypeDropdownModel {
    id: string;
    name: string;
    isOnline: boolean;
    isInPerson: boolean;
}

export interface SessionTypeSelectionModel {
    id: string;
    name: string;
    isSelected: boolean;
    isOnline: boolean;
    isInPerson: boolean;
}