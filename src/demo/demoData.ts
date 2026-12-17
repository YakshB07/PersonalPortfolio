// Sample data for the motion demo: a production cell's shift console, so the motion reads like a real product.
import type { Person } from '../components/motion/AvatarFan';

export interface Task {
  id: string;
  title: string;
  owner: string;
  due: string;
}

export const HANDOVER_TASKS: Task[] = [
  { id: 't1', title: 'Reset Keyence GC-1000 after guard door test', owner: 'Priya', due: '06:30' },
  { id: 't2', title: 'Re-teach pick point P12 after gripper swap', owner: 'Marcus', due: '07:00' },
  { id: 't3', title: 'Clear sink-detection fault log on Station B', owner: 'Aisha', due: '07:15' },
  { id: 't4', title: 'Swap gauge bracket on the AU-870 fixture', owner: 'Tom', due: '08:00' },
  { id: 't5', title: 'Sign off CSA guarding inspection for Line 3', owner: 'Sofia', due: '09:30' },
];

export const CREW: Person[] = [
  { name: 'Priya Natarajan', color: '#2F6F5E' },
  { name: 'Marcus Chen', color: '#7A4B9B' },
  { name: 'Aisha Bello', color: '#B4541A' },
  { name: 'Tom Kowalski', color: '#2D5C8F' },
  { name: 'Sofia Reyes', color: '#8F2D4E' },
];

export interface Alert {
  id: string;
  station: string;
  message: string;
  time: string;
}

export const ALERTS: Alert[] = [
  { id: 'a1', station: 'Station B', message: 'Part sink 0.4 mm over tolerance, part rejected', time: '2 min ago' },
  { id: 'a2', station: 'Epson C8', message: 'Cycle paused by operator at HMI 2', time: '11 min ago' },
  { id: 'a3', station: 'Safety', message: 'Radar zone 2 breach, cell stopped and reset', time: '26 min ago' },
  { id: 'a4', station: 'Station A', message: 'Vacuum pressure low on end effector', time: '41 min ago' },
];

export interface Cell {
  id: string;
  name: string;
  robot: string;
  status: 'Running' | 'Paused' | 'Maintenance';
  cycle: string;
  uptime: string;
  hue: string;
}

export const CELLS: Cell[] = [
  { id: 'c1', name: 'Inspection cell', robot: 'Epson C8', status: 'Running', cycle: '~2.0 s', uptime: '98.6%', hue: '#E8590C' },
  { id: 'c2', name: 'Pick and place', robot: 'UR5e', status: 'Running', cycle: '4.8 s', uptime: '97.1%', hue: '#2D5C8F' },
  { id: 'c3', name: 'Press tending', robot: 'Fanuc LR Mate', status: 'Paused', cycle: '6.2 s', uptime: '91.4%', hue: '#7A4B9B' },
  { id: 'c4', name: 'Palletizing', robot: 'ABB IRB 460', status: 'Running', cycle: '9.5 s', uptime: '99.2%', hue: '#2F6F5E' },
  { id: 'c5', name: 'Vision sort', robot: 'Epson T6', status: 'Maintenance', cycle: '-', uptime: '84.0%', hue: '#8F2D4E' },
];

export interface WorkOrder {
  id: string;
  code: string;
  title: string;
  station: string;
}

export const WORK_ORDERS: WorkOrder[] = [
  { id: 'w1', code: 'WO-1182', title: 'Replace vacuum cup on end effector', station: 'Station A' },
  { id: 'w2', code: 'WO-1183', title: 'Recalibrate proximity sensor height', station: 'Station B' },
  { id: 'w3', code: 'WO-1186', title: 'Tighten loose conduit on safety controller', station: 'Cabinet 2' },
  { id: 'w4', code: 'WO-1190', title: 'Update HMI fault text for sort-type 3', station: 'HMI 1' },
  { id: 'w5', code: 'WO-1191', title: 'Inspect radar guard mounting bracket', station: 'Safety' },
];

export const TOAST_SAMPLES = [
  { title: 'Batch 4471 complete', description: '2,000 parts inspected, 3 rejected.' },
  { title: 'Fault on Station B', description: 'Part sink 0.4 mm over tolerance.' },
  { title: 'Shift report ready', description: 'Night shift, Line 3. Sent to Priya Natarajan.' },
  { title: 'Gripper swap logged', description: 'Marcus Chen re-taught P12 at 06:52.' },
];
