import { Strikethrough } from './Strikethrough';

describe('Strikethrough', () => {
  it('returns a strikethrough element', () => {
    const result = <Strikethrough>foo</Strikethrough>;

    expect(result).toStrictEqual({
      type: 'Strikethrough',
      props: {
        children: 'foo',
      },
      key: null,
    });
  });

  it('returns a strikethrough element with nested children', () => {
    const result = <Strikethrough>foo {'bar'}</Strikethrough>;

    expect(result).toStrictEqual({
      type: 'Strikethrough',
      props: {
        children: ['foo ', 'bar'],
      },
      key: null,
    });
  });

  it('returns a strikethrough element with a conditional value', () => {
    const result = (
      <Strikethrough>
        Hello
        {/* eslint-disable-next-line no-constant-binary-expression */}
        {false && 'world'}
      </Strikethrough>
    );

    expect(result).toStrictEqual({
      type: 'Strikethrough',
      props: {
        children: ['Hello', false],
      },
      key: null,
    });
  });
});
