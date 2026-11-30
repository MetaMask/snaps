import type { BoldElement } from './Bold';
import type { ItalicElement } from './Italic';
import type { StrikethroughElement } from './Strikethrough';

export * from './Bold';
export * from './Italic';
export * from './Strikethrough';

export type StandardFormattingElement =
  | BoldElement
  | ItalicElement
  | StrikethroughElement;
