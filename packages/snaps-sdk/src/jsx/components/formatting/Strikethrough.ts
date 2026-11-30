import type { JsonObject, SnapElement, SnapsChildren } from '../../component';
import { createSnapComponent } from '../../component';

/**
 * The children of the {@link Strikethrough} component.
 */
export type StrikethroughChildren = SnapsChildren<
  | string
  // We have to specify the type here to avoid a circular reference.
  | SnapElement<JsonObject, 'Bold'>
  | SnapElement<JsonObject, 'Italic'>
>;

/**
 * The props of the {@link Strikethrough} component.
 *
 * @property children - The text to display with a strikethrough. This should
 * be a string or an array of strings.
 * @category Component Props
 */
export type StrikethroughProps = {
  children: StrikethroughChildren;
};

const TYPE = 'Strikethrough';

/**
 * A strikethrough component, which is used to display text with a line
 * through it. This component can only be used as a child of the
 * {@link Text} component.
 *
 * @param props - The props of the component.
 * @param props.children - The text to display with a strikethrough. This
 * should be a string or an array of strings.
 * @returns A strikethrough element.
 * @example
 * <Text>
 *   <Strikethrough>0.0001 SOL</Strikethrough> Free
 * </Text>
 * @category Components
 */
export const Strikethrough = createSnapComponent<
  StrikethroughProps,
  typeof TYPE
>(TYPE);

/**
 * A strikethrough element.
 *
 * @see {@link Strikethrough}
 * @category Elements
 */
export type StrikethroughElement = ReturnType<typeof Strikethrough>;
