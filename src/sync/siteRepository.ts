import { jsonText } from '../domain/codecs';
import { parseSiteDocument } from '../domain/codecs';
import type {
  HandoverEntry,
  HazardRecord,
  SiteDocument,
  TaskRecord,
  ToolRecord,
  WorkerRecord,
} from '../domain/types';
import {
  COLLECTIONS,
  DataStore,
  SITE_DOCUMENT_ID,
} from '../mesh/sdk';

export class SiteRepository {
  constructor(
    private readonly store: DataStore,
    private readonly spaceId: string,
  ) {}

  async ensureDocument(): Promise<void> {
    await this.store.setInterest(this.spaceId, [SITE_DOCUMENT_ID]);
    await this.store.createDoc(this.spaceId, SITE_DOCUMENT_ID);
    await this.store.flush(this.spaceId, SITE_DOCUMENT_ID);
  }

  async load(): Promise<SiteDocument> {
    const raw = await this.store.docJson(this.spaceId, SITE_DOCUMENT_ID);
    return parseSiteDocument(raw);
  }

  private async mapSet(collection: string, key: string, value: unknown): Promise<void> {
    await this.store.mapSet(
      this.spaceId,
      SITE_DOCUMENT_ID,
      collection,
      key,
      jsonText(value),
    );
  }

  async setWorker(workerId: string, record: WorkerRecord): Promise<void> {
    await this.mapSet(COLLECTIONS.workers, workerId, record);
  }

  async setTask(taskId: string, record: TaskRecord): Promise<void> {
    await this.mapSet(COLLECTIONS.tasks, taskId, record);
  }

  async setTool(tag: string, record: ToolRecord): Promise<void> {
    await this.mapSet(COLLECTIONS.tools, tag, record);
  }

  async setHazard(zoneId: string, record: HazardRecord): Promise<void> {
    await this.mapSet(COLLECTIONS.hazards, zoneId, record);
  }

  async appendHandover(entry: HandoverEntry): Promise<void> {
    await this.store.listPush(
      this.spaceId,
      SITE_DOCUMENT_ID,
      COLLECTIONS.handover,
      jsonText(entry),
    );
  }

  async flush(): Promise<void> {
    await this.store.flush(this.spaceId, SITE_DOCUMENT_ID);
  }
}