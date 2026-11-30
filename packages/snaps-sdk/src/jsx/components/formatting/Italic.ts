import type { JsonObject, SnapElement, SnapsChildren } from '../../component';
import { createSnapComponent } from '../../component';

/**
 * The children of the {@link Italic} component.
 */
export type ItalicChildren = SnapsChildren<
  | string
  // We have to specify the type here to avoid a circular reference.
  | SnapElement<JsonObject, 'Bold'>
  | SnapElement<JsonObject, 'Strikethrough'>
>;

/**
 * The props of the {@link Italic} component.
 *
 * @property children - The text to display in italic. This should be a string
 * or an array of strings.
 * @category Component Props
 */
export type ItalicProps = {
  children: ItalicChildren;
};

const TYPE = 'Italic';

/**
 * An italic component, which is used to display text in italic. This component
 * can only be used as a child of the {@link Text} component.
 *
 * @param props - The props of the component.
 * @param props.children - The text to display in italic. This should be a
 * string or an array of strings.
 * @returns An italic element.
 * @example
 * <Text>
 *   Hello <Italic>world</Italic>!
 * </Text>
 * @category Components
 */
export const Italic = createSnapComponent<ItalicProps, typeof TYPE>(TYPE);

/**
 * An italic element.
 *
 * @see {@link Italic}
 * @category Elements
 */
export type ItalicElement = ReturnType<typeof Italic>;
