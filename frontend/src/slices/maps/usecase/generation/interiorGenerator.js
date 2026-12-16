// Interior generator: floor plan with rooms, walls, doors, floors and furniture that fit the building type.
// Walls, doors and windows are lines (PATH_ROLE WALL, DOOR and WINDOW), so each keeps its own kind for the line of sight.
// Pure: the dialog gives the assets, the image aspects, the random source and the id factory.

import { ELEMENT_TYPE, PATH_ROLE } from '../mapDocument.js';
import { pathRole } from '../mapLabels.js';
import { createFurnishing, furnishRoom, keepDoorsFree, keepWindowsFree } from './interiorFurnishing.js';
import { openingLine, outerWalls, partitionBuilding, planDoors, planWindows, SNAP_M, wallPieces } from './interiorLayout.js';
import { maxRoomsOf, roomProgram } from './interiorRooms.js';
import { areaElement, preset } from './site.js';

const MAP_MARGIN_M = 1;
export const MIN_BUILDING_M = 4;
export const MAX_BUILDING_M = 40;
const AREA_PER_ROOM_M2 = 18;
const NOTE_INSET_M = 0.6;
const NOTE_COLOR = '#ffe58a';
const SYSTEM_PREFIX = 'system-';
const INTERIOR_KEY = /^in-([a-z]+)-(\d+)$/;

const snapDown = (value) => Math.floor(value / SNAP_M) * SNAP_M;
const snap = (value) => Math.round(value / SNAP_M) * SNAP_M;

/**
 * Interior stamps of the library by thing ("shelf") and by exact entry ("shelf-3").
 * itemOf(entry, random): { asset, w, h } in natural size, or null. A missing exact stamp falls back to the thing.
 */
export function createInteriorCatalog(assets, aspectOf) {
    const byThing = new Map();
    const byEntry = new Map();
    assets.filter((asset) => asset.section === 'INTERIOR').forEach((asset) => {
        const key = (asset.key ?? '').startsWith(SYSTEM_PREFIX) ? asset.key.slice(SYSTEM_PREFIX.length) : asset.key ?? '';
        const match = INTERIOR_KEY.exec(key);
        if (!match) return;
        byEntry.set(`${match[1]}-${match[2]}`, asset);
        byThing.set(match[1], [...(byThing.get(match[1]) ?? []), asset]);
    });
    const sizeOf = (asset) => {
        const longer = (asset.sizeMinMeters + asset.sizeMaxMeters) / 2;
        const ratio = aspectOf(asset) ?? asset.footprintCellsWide / asset.footprintCellsHigh;
        return ratio >= 1 ? { w: longer, h: longer / ratio } : { w: longer * ratio, h: longer };
    };
    return {
        isEmpty: byThing.size === 0,
        itemOf(entry, random) {
            const candidates = byThing.get(entry.replace(/-\d+$/, ''));
            const asset = byEntry.get(entry) ?? (candidates ? random.pick(candidates) : null);
            return asset ? { asset, ...sizeOf(asset) } : null;
        },
    };
}

/** The building fills the map up to a margin, snapped to half meters, at most MAX_BUILDING_M per side. */
export function buildingRect(widthM, heightM) {
    const w = Math.min(MAX_BUILDING_M, snapDown(widthM - 2 * MAP_MARGIN_M));
    const h = Math.min(MAX_BUILDING_M, snapDown(heightM - 2 * MAP_MARGIN_M));
    if (w < MIN_BUILDING_M || h < MIN_BUILDING_M) {
        throw new Error(`Die Karte ist zu klein für einen Grundriss (mindestens ${MIN_BUILDING_M + 2 * MAP_MARGIN_M} × ${MIN_BUILDING_M + 2 * MAP_MARGIN_M} m).`);
    }
    return { x: snap((widthM - w) / 2), y: snap((heightM - h) / 2), w, h };
}

/** Room count from the floor area, at most the rooms of the building type. */
export function autoRoomCount(building, buildingType) {
    return Math.min(maxRoomsOf(buildingType), Math.max(1, Math.round((building.w * building.h) / AREA_PER_ROOM_M2)));
}

function lineElement(newId, [x1, y1, x2, y2], roleId) {
    const role = pathRole(roleId);
    return {
        id: newId(), type: ELEMENT_TYPE.PATH, points: [x1, y1, x2, y2], closed: false, round: 0,
        style: { color: role.color, widthM: role.widthM, dash: false, role: role.id },
    };
}

function floorElement(newId, { rect, room }) {
    const { x, y, w, h } = rect;
    return areaElement({ newId }, [x, y, x + w, y, x + w, y + h, x, y + h], preset(room.floor), 0);
}

const roomNote = (newId, { rect, room }) => ({
    id: newId(), type: ELEMENT_TYPE.NOTE, x: rect.x + NOTE_INSET_M, y: rect.y + NOTE_INSET_M, text: room.label, color: NOTE_COLOR,
});

/**
 * choices: { buildingType, roomCount (null = from the floor area) }.
 * Result: { terrain: floors, objects: furniture, walls, doors and windows, notes: room names, report }.
 */
export function generateInterior({ widthM, heightM, choices, catalog, random, newId }) {
    const building = buildingRect(widthM, heightM);
    const roomCount = choices.roomCount ?? autoRoomCount(building, choices.buildingType);
    const plan = partitionBuilding(building, roomProgram(choices.buildingType, roomCount), random);
    const doors = planDoors(building, plan, random);
    const windows = planWindows(building, plan, doors, random);
    const walls = [...outerWalls(building), ...plan.cuts].flatMap((segment) => wallPieces(segment, [...doors, ...windows]))
        .map(({ x1, y1, x2, y2 }) => lineElement(newId, [x1, y1, x2, y2], PATH_ROLE.WALL));
    const doorElements = doors.map((entry) => lineElement(newId, openingLine(entry), PATH_ROLE.DOOR));
    const windowElements = windows.map((entry) => lineElement(newId, openingLine(entry), PATH_ROLE.WINDOW));
    const furnishing = createFurnishing({ catalog, random, newId });
    keepDoorsFree(furnishing, doors);
    keepWindowsFree(furnishing, windows);
    plan.cells.forEach((cell) => furnishRoom(furnishing, cell));
    return {
        terrain: plan.cells.map((cell) => floorElement(newId, cell)),
        // Walls over the furniture: a stamp at the wall must not hide the wall line.
        objects: [...furnishing.stamps, ...walls, ...doorElements, ...windowElements],
        notes: plan.cells.map((cell) => roomNote(newId, cell)),
        report: {
            buildingType: choices.buildingType,
            rooms: plan.cells.map((cell) => cell.room.label),
            dropped: plan.dropped.length,
            doors: doors.length,
            windows: windows.length,
            furniture: furnishing.stamps.length,
            missing: [...furnishing.missing].sort(),
            noStamps: catalog.isEmpty,
            building: { w: building.w, h: building.h },
        },
    };
}
