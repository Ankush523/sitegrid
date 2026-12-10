/**
 * Sole import site for `@offline-protocol/mesh-sdk`.
 * Every other module must import mesh types and classes from here.
 */
import OfflineProtocol, {
  DataStore,
  MeshServices,
  MessagePriority,
  type ProtocolConfig,
  type ProtocolEvent,
  type DataValue,
} from '@offline-protocol/mesh-sdk';

export {
  OfflineProtocol,
  DataStore,
  MeshServices,
  MessagePriority,
  type ProtocolConfig,
  type ProtocolEvent,
  type DataValue,
};

export const SITEGRID_APP_ID = 'com.sitegrid.app';
export const SITE_DOCUMENT_ID = 'site';

export const COLLECTIONS = {
  workers: 'workers',
  tasks: 'tasks',
  handover: 'handover',
  tools: 'tools',
  hazards: 'hazards',
} as const;

export default OfflineProtocol;