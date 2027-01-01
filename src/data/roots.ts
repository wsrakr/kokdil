import data from './roots.json'

export type PartType = 'prefix' | 'root' | 'suffix'

export interface Part {
  text: string
  type: PartType
  meaningTr: string
}

export interface Word {
  word: string
  parts: Part[]
  meaningTr: string
  hintTr: string
  example: string
  exampleTr: string
}

export interface Root {
  id: string
  root: string
  origin: string
  meaningTr: string
  words: Word[]
}

export const roots = data as Root[]
export const words = roots.flatMap((root) => root.words)
export const wordIds = words.map(({ word }) => word)
