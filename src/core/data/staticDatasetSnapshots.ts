import type { EnabledResearcher } from '@/core/api/openalex';
import type { OpenAlexWorkId } from '@/core/data/leaderboards';

export interface StaticDatasetSnapshot {
  workId: OpenAlexWorkId;
  generatedAt: string;
  calculatedOn: string;
  selection: string;
  publicationYear?: number | null;
  citedByCount?: number | null;
  researchers: EnabledResearcher[];
}

type SnapshotLoader = () => Promise<StaticDatasetSnapshot>;

const snapshotLoaders = import.meta.glob<StaticDatasetSnapshot>(
  './static-dataset-snapshots/*.generated.json',
  { import: 'default' },
) as Record<string, SnapshotLoader>;

function snapshotPath(workId: string) {
  return `./static-dataset-snapshots/${workId}.generated.json`;
}

export async function loadStaticDatasetSnapshot(workId: string): Promise<StaticDatasetSnapshot> {
  const loader = snapshotLoaders[snapshotPath(workId)];
  if (!loader) throw new Error(`No static dataset snapshot for ${workId}`);
  return loader();
}
