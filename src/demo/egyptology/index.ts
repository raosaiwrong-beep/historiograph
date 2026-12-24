import type { ProjectData, SourceText } from '../../domain/types';

/**
 * The nine Egyptology projects. The files are generated from content/egyptology by
 * scripts/build-projects.mjs, which refuses to write a file whose quotations it cannot
 * find in the source texts. Each file is loaded only when its project is opened.
 */
export const EGYPTOLOGY_PROJECTS: { key: string; id: string; title: string; question: string; load: () => Promise<{ default: unknown }> }[] = [
  { key: 'maths', id: 'pmtdemo', title: "Was Egyptian mathematics only practical?", question: "Did Egyptian scribes reason about numbers and figures for their own sake, or only to solve the problems of administration?", load: () => import('./maths.json') },
  { key: 'greeks', id: 'pgkdemo', title: "What did the Greeks learn in Egypt?", question: "Which parts of Greek philosophy, mathematics and medicine can be traced to Egypt, and on what evidence?", load: () => import('./greeks.json') },
  { key: 'maat', id: 'pmmdemo', title: "Maat: truth, justice and the balance", question: "Is the balance a figure of speech for justice in Egyptian texts, or does the idea of Maat rest on the practice of measuring?", load: () => import('./maat.json') },
  { key: 'writing', id: 'pwrdemo', title: "How did hieroglyphic writing begin?", question: "Was writing invented in Egypt for administration, for royal display, or out of older signs, and how has the answer changed with new evidence?", load: () => import('./writing.json') },
  { key: 'religion', id: 'prldemo', title: "One god or many? Gods whose roles changed", question: "How did the roles of individual Egyptian deities change, and do those changes amount to a history of monotheism?", load: () => import('./religion.json') },
  { key: 'deirelmedina', id: 'pdmdemo', title: "The workmen of Deir el-Medina", question: "What can the texts and houses of one unusual village tell us about work, kinship and hardship in ancient Egypt?", load: () => import('./deirelmedina.json') },
  { key: 'chronology', id: 'pcndemo', title: "Which year was it? Competing chronologies of ancient Egypt", question: "How were absolute dates won for ancient Egypt, and where do the methods still disagree?", load: () => import('./chronology.json') },
  { key: 'exchange', id: 'pexdemo', title: "Egypt and its neighbours: Nubia, Mesopotamia and the Mediterranean", question: "How did Egypt and its neighbours shape each other, and how have scholars described the direction of influence?", load: () => import('./exchange.json') },
  { key: 'historiography', id: 'phgdemo', title: "Who made Egyptology? Rival schools, methods and aims", question: "How did competing scholarly traditions shape what Egyptology studies, and what did they leave out?", load: () => import('./historiography.json') },
];
export const loadEgyptologyProject = async (key: string): Promise<{ data: ProjectData; texts: SourceText[] }> => (await EGYPTOLOGY_PROJECTS.find((p) => p.key === key)!.load()).default as { data: ProjectData; texts: SourceText[] };
