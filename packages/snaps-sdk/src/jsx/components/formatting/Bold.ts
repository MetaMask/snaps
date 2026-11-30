import type { JsonObject, SnapElement, SnapsChildren } from '../../component';
import { createSnapComponent } from '../../component';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Text } from '../Text';

/**
 * The children of the {@link Bold} component.
 */
export type BoldChildren = SnapsChildren<
  | string
  // We have to specify the type here to avoid a circular reference.
  | SnapElement<JsonObject, 'Italic'>
  | SnapElement<JsonObject, 'Strikethrough'>
>;

/**
 * The props of the {@link Bold} component.
 *
 * @property children - The text to display in bold.
 * @category Component Props
 */
export type BoldProps = {
  children: BoldChildren;
};

const TYPE = 'Bold';

/**
 * A bold component, which is used to display text in bold. This component can
 * only be used as a child of the {@link Text} component.
 *
 * @param props - The props of the component.
 * @param props.children - The text to display in bold.
 * @returns A bold element.
 * @example
 * <Text>
 *   Hello <Bold>world</Bold>!
 * </Text>
 * @category Components
 */
export const Bold = createSnapComponent<BoldProps, typeof TYPE>(TYPE);

/**
 * A bold element.
 *
 * @see {@link Bold}
 * @category Elements
 */
export type BoldElement = ReturnType<typeof Bold>;
