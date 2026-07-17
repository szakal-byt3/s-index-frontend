import generatedResearcherSnapshot from './researcherLeaderboard.generated.json';

export const LEADERBOARD_DOMAINS = [
  'All Domains',
  'Life Sciences',
  'Physical Sciences',
  'Health Sciences',
  'Social Sciences',
  'Unclassified',
] as const;

export type LeaderboardDomain = (typeof LEADERBOARD_DOMAINS)[number];
export type RankedDomain = Exclude<LeaderboardDomain, 'All Domains'>;
export type OpenAlexAuthorId = `A${number}`;
export type OpenAlexWorkId = `W${number}`;

export interface ResearcherLeaderboardEntry {
  openalexId: OpenAlexAuthorId;
  name: string;
  sIndex: number;
  hIndex: number;
  citedByCount: number;
  numDatasets: number;
  domain: RankedDomain;
}

export type LeaderboardBuckets<T> = Record<LeaderboardDomain, T[]>;

export interface ResearcherLeaderboardSnapshot {
  sourceRowCount: number;
  rankingSize: number;
  buckets: LeaderboardBuckets<ResearcherLeaderboardEntry>;
  hiddenStewards: ResearcherLeaderboardEntry[];
}

export interface FeaturedDataset {
  title: string;
  openalexId: OpenAlexWorkId;
  sIndex: number;
  domain: RankedDomain;
  doi?: string;
  summary?: string;
  staticSnapshot?: true;
}

export const researcherLeaderboardSnapshot =
  generatedResearcherSnapshot as ResearcherLeaderboardSnapshot;

export const hiddenStewards = researcherLeaderboardSnapshot.hiddenStewards;

// An editorially selected cross-domain set for exploration while dataset rankings are in development.
// These are examples, not ranked entries. Each points to a canonical OpenAlex record for the dataset
// or its primary release/descriptor paper so it can be explored with the same S-index workflow.
export const featuredDatasets: FeaturedDataset[] = [
  {
    title: 'ImageNet',
    openalexId: 'W2108598243',
    sIndex: 39321,
    domain: 'Unclassified',
    doi: '10.1109/CVPR.2009.5206848',
    summary:
      'A large-scale labeled image collection that became a defining computer-vision benchmark.',
    staticSnapshot: true,
  },
  {
    title: 'Human Genome Project',
    openalexId: 'W2168909179',
    sIndex: 44612,
    domain: 'Life Sciences',
    doi: '10.1038/35057062',
    summary:
      'The international collaboration that produced and openly shared a draft human genome sequence.',
    staticSnapshot: true,
  },
  {
    title: 'UK Biobank',
    openalexId: 'W2082704080',
    sIndex: 46939,
    domain: 'Health Sciences',
    doi: '10.1371/journal.pmed.1001779',
    summary: 'A large prospective cohort combining health, genetic, lifestyle, and imaging data.',
    staticSnapshot: true,
  },
  {
    title: 'Gaia Data Release 3',
    openalexId: 'W4281694390',
    sIndex: 22749,
    domain: 'Physical Sciences',
    doi: '10.1051/0004-6361/202243940',
    summary:
      'Precision measurements of nearly two billion sources that map the structure of the Milky Way.',
    staticSnapshot: true,
  },
  {
    title: 'World Values Survey · Wave 7',
    openalexId: 'W6923535430',
    sIndex: 126,
    domain: 'Social Sciences',
    doi: '10.14281/18241.24',
    summary:
      'Cross-national survey data charting social, political, economic, and cultural values.',
  },
  {
    title: 'Human Microbiome Project',
    openalexId: 'W1505343478',
    sIndex: 1456,
    domain: 'Life Sciences',
    doi: '10.1038/nature11234',
    summary:
      'A multi-site catalogue of microbial communities and genes across healthy human body habitats.',
  },
  {
    title: 'Online Encyclopedia of Integer Sequences · OEIS',
    openalexId: 'W4394648318',
    sIndex: 142,
    domain: 'Unclassified',
    doi: '10.48550/arXiv.math/0312448',
    summary:
      'A community-curated pure-mathematics database of integer sequences, formulas, and references.',
  },
  {
    title: 'ERA5',
    openalexId: 'W6945020821',
    sIndex: 10803,
    domain: 'Physical Sciences',
    doi: '10.24381/cds.adbb2d47',
    summary:
      'A global hourly reanalysis of atmospheric, land, and ocean-climate variables from 1940 onward.',
    staticSnapshot: true,
  },
  {
    title: 'Human Connectome Project',
    openalexId: 'W2024729467',
    sIndex: 16543,
    domain: 'Health Sciences',
    doi: '10.1016/j.neuroimage.2013.05.041',
    summary:
      'High-quality neuroimaging and behavioral data created to map human brain connectivity.',
    staticSnapshot: true,
  },
  {
    title: 'European Social Survey · Round 10',
    openalexId: 'W6944983371',
    sIndex: 59,
    domain: 'Social Sciences',
    doi: '10.21338/ess10e03_2',
    summary:
      'Comparative survey data on attitudes, beliefs, and behavior across European countries.',
  },
  {
    title: 'Protein Data Bank',
    openalexId: 'W2130479394',
    sIndex: 41188,
    domain: 'Life Sciences',
    doi: '10.1093/nar/28.1.235',
    summary:
      'The global archive of experimentally determined 3D structures of biological macromolecules.',
    staticSnapshot: true,
  },
  {
    title: 'Humanity’s Last Exam',
    openalexId: 'W4406840771',
    sIndex: 60,
    domain: 'Unclassified',
    doi: '10.1038/s41586-025-09962-4',
    summary:
      'Multimodal expert-level questions across academic fields for evaluating frontier AI systems.',
  },
  {
    title: 'Materials Project',
    openalexId: 'W1992985800',
    sIndex: 36920,
    domain: 'Physical Sciences',
    doi: '10.1063/1.4812323',
    summary:
      'Computed properties of known and predicted materials for screening and materials design.',
    staticSnapshot: true,
  },
  {
    title: 'Penn World Table',
    openalexId: 'W2161041152',
    sIndex: 6952,
    domain: 'Social Sciences',
    doi: '10.1257/aer.20130954',
    summary:
      'Comparable national accounts, income, productivity, and price measures across countries and time.',
  },
  {
    title: 'DEST · Drosophila Evolution over Space and Time',
    openalexId: 'W3198625378',
    sIndex: 365,
    domain: 'Life Sciences',
    doi: '10.1093/molbev/msab259',
    summary:
      'Population-genomic variation from Drosophila sampled across locations, seasons, and years.',
  },
  {
    title: 'ChEMBL',
    openalexId: 'W2900090807',
    sIndex: 11142,
    domain: 'Health Sciences',
    doi: '10.1093/nar/gky1075',
    summary:
      'Curated bioactivity measurements connecting drug-like molecules, biological targets, and assays.',
    staticSnapshot: true,
  },
  {
    title: 'Universal Dependencies',
    openalexId: 'W2915977242',
    sIndex: 855,
    domain: 'Social Sciences',
    doi: '10.1162/coli_a_00402',
    summary:
      'Consistently annotated syntax and morphology treebanks spanning more than 100 languages.',
  },
  {
    title: 'Global Forest Change',
    openalexId: 'W1981213426',
    sIndex: 33717,
    domain: 'Physical Sciences',
    doi: '10.1126/science.1244693',
    summary:
      'Landsat-based global maps of forest loss, gain, and changing tree cover at 30-meter resolution.',
    staticSnapshot: true,
  },
  {
    title: 'Nasonia–Wolbachia incompatibility data',
    openalexId: 'W2117126647',
    sIndex: 1190,
    domain: 'Life Sciences',
    doi: '10.1038/35055543',
    summary:
      'Experimental data on Wolbachia-induced reproductive incompatibility among Nasonia wasps.',
  },
  {
    title: 'MovieLens',
    openalexId: 'W2219888463',
    sIndex: 6122,
    domain: 'Unclassified',
    doi: '10.1145/2827872',
    summary:
      'A long-running collection of user ratings used to study and benchmark recommender systems.',
  },
  {
    title: 'Allen Mouse Brain Atlas',
    openalexId: 'W2123491442',
    sIndex: 28782,
    domain: 'Health Sciences',
    doi: '10.1038/nature05453',
    summary: 'A spatial gene-expression atlas covering the adult mouse brain.',
    staticSnapshot: true,
  },
  {
    title: 'TRY Plant Trait Database',
    openalexId: 'W2162584119',
    sIndex: 11081,
    domain: 'Life Sciences',
    doi: '10.1111/j.1365-2486.2011.02451.x',
    summary:
      'A community database combining plant traits from species, sites, and research programs worldwide.',
    staticSnapshot: true,
  },
  {
    title: 'Varieties of Democracy · V-Dem',
    openalexId: 'W2076539161',
    sIndex: 422,
    domain: 'Social Sciences',
    doi: '10.1353/jod.2014.0040',
    summary:
      'Country-year indicators measuring multiple dimensions of democracy with expert-coded data.',
  },
  {
    title: 'MNIST',
    openalexId: 'W2112796928',
    sIndex: 37745,
    domain: 'Unclassified',
    doi: '10.1109/5.726791',
    summary:
      'Handwritten digits used for decades as an accessible benchmark for image classification.',
    staticSnapshot: true,
  },
  {
    title: 'Paleobiology Database',
    openalexId: 'W2208810939',
    sIndex: 538,
    domain: 'Life Sciences',
    doi: '10.1017/pab.2015.39',
    summary:
      'Community-curated fossil occurrences, taxonomy, stratigraphy, and geological context.',
  },
  {
    title: 'GenBank',
    openalexId: 'W4236611442',
    sIndex: 1088,
    domain: 'Life Sciences',
    doi: '10.1093/nar/26.1.1',
    summary: 'A public archive of annotated nucleotide sequences and associated metadata.',
  },
];
