import { InputType, NodeType } from '@metamask/snaps-sdk';
import {
  AssetSelector,
  Address,
  Bold,
  Box,
  Button,
  Card,
  Copyable,
  Divider,
  Field,
  Form,
  Heading,
  Image,
  Input,
  Italic,
  type JSXElement,
  Link,
  Row,
  Spinner,
  Text,
  Value,
} from '@metamask/snaps-sdk/jsx';

import {
  getTotalTextLength,
  hasChildren,
  getJsxElementFromComponent,
  getTextChildren,
  validateTextLinks,
  walkJsx,
  getJsxChildren,
  serialiseJsx,
  validateLink,
  validateJsxElements,
  validateAssetSelector,
} from './ui';

describe('getTextChildren', () => {
  it('returns the JSX children for a markdown string with bold text', () => {
    expect(getTextChildren('Hello, **world**!')).toStrictEqual([
      'Hello, ',
      <Bold>world</Bold>,
      '!',
    ]);
  });

  it('returns the JSX children for a markdown string with italic text', () => {
    expect(getTextChildren('Hello, *world*!')).toStrictEqual([
      'Hello, ',
      <Italic>world</Italic>,
      '!',
    ]);
  });

  it('returns the JSX children for a markdown string with a link', () => {
    expect(getTextChildren('Hello, [world](https://foo.bar)!')).toStrictEqual([
      'Hello, ',
      <Link href="https://foo.bar">world</Link>,
      '!',
    ]);
  });

  it('returns the JSX children for a markdown string with a mailto link', () => {
    expect(
      getTextChildren('Hello, [world](mailto:foo@example.com)!'),
    ).toStrictEqual([
      'Hello, ',
      <Link href="mailto:foo@example.com">world</Link>,
      '!',
    ]);
  });

  it('returns the JSX children for a markdown string with a link without text', () => {
    expect(getTextChildren('Hello, <https://world.com>!')).toStrictEqual([
      'Hello, ',
      <Link href="https://world.com">https://world.com</Link>,
      '!',
    ]);

    expect(getTextChildren('Hello, [](https://world.com)!')).toStrictEqual([
      'Hello, ',
      <Link href="https://world.com">https://world.com</Link>,
      '!',
    ]);
  });

  it('returns the JSX children for a link with nested brackets', () => {
    expect(getTextChildren('Hello, [[world]](https://foo.bar)!')).toStrictEqual(
      ['Hello, ', <Link href="https://foo.bar">[world]</Link>, '!'],
    );
  });

  it('returns the JSX children for a link with a title', () => {
    expect(
      getTextChildren('Hello, [world](https://foo.bar "foo bar baz")!'),
    ).toStrictEqual([
      'Hello, ',
      <Link href="https://foo.bar">world</Link>,
      '!',
    ]);
  });

  it('returns the JSX children for a link with references', () => {
    expect(
      getTextChildren(
        `[foo][1]

[1]: https://foo.bar`,
      ),
    ).toStrictEqual([<Link href="https://foo.bar">foo</Link>]);
  });

  it('returns the JSX children for a link with references and a title', () => {
    expect(
      getTextChildren(
        `[foo][1]

[1]: https://foo.bar "foo bar baz"`,
      ),
    ).toStrictEqual([<Link href="https://foo.bar">foo</Link>]);
  });

  it('returns the JSX children for a markdown string with a link and bold text', () => {
    expect(
      getTextChildren('Hello, [**world**](https://foo.bar)!'),
    ).toStrictEqual([
      'Hello, ',
      <Link href="https://foo.bar">
        <Bold>world</Bold>
      </Link>,
      '!',
    ]);
  });

  it('returns the JSX children for a markdown string with a link and italic text', () => {
    expect(getTextChildren('Hello, [*world*](https://foo.bar)!')).toStrictEqual(
      [
        'Hello, ',
        <Link href="https://foo.bar">
          <Italic>world</Italic>
        </Link>,
        '!',
      ],
    );
  });

  it('returns the JSX children for a markdown string with a link and bold italic text', () => {
    expect(
      getTextChildren('Hello, [_**world**_](https://foo.bar)!'),
    ).toStrictEqual([
      'Hello, ',
      <Link href="https://foo.bar">
        <Italic>
          <Bold>world</Bold>
        </Italic>
      </Link>,
      '!',
    ]);
  });

  it('returns the JSX children for a markdown string with a link and italic bold text', () => {
    expect(
      getTextChildren('Hello, [**_world_**](https://foo.bar)!'),
    ).toStrictEqual([
      'Hello, ',
      <Link href="https://foo.bar">
        <Bold>
          <Italic>world</Italic>
        </Bold>
      </Link>,
      '!',
    ]);
  });

  it('returns the JSX children for a markdown string with multiple paragraphs', () => {
    expect(
      getTextChildren(
        'Hello world!\n\nThis is a second paragraph.\n\nThis is a third paragraph.',
      ),
    ).toStrictEqual([
      'Hello world!',
      '\n\n',
      'This is a second paragraph.',
      '\n\n',
      'This is a third paragraph.',
    ]);
  });

  it('returns the JSX children for a complex markdown string', () => {
    expect(
      getTextChildren(
        'Hello, [**world**](https://foo.bar)!\n\nThis is a second paragraph with _formatting_ **elements**.\n\nThis is a third paragraph.',
      ),
    ).toStrictEqual([
      'Hello, ',
      <Link href="https://foo.bar">
        <Bold>world</Bold>
      </Link>,
      '!',
      '\n\n',
      'This is a second paragraph with ',
      <Italic>formatting</Italic>,
      ' ',
      <Bold>elements</Bold>,
      '.',
      '\n\n',
      'This is a third paragraph.',
    ]);
  });

  it('strips unsupported markdown elements', () => {
    expect(
      getTextChildren('## Heading\n\nParagraph with `code`.\n\n---'),
    ).toStrictEqual(['Paragraph with ', '.']);
  });
});

describe('getJsxElementFromComponent', () => {
  it('returns the JSX element for an address component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Address as const,
        value: '0x4bbeeb066ed09b7aed07bf39eee0460dfa261520',
      }),
    ).toStrictEqual(
      <Address address="0x4bbeeb066ed09b7aed07bf39eee0460dfa261520" />,
    );
  });

  it('returns the JSX element for a button component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Button as const,
        variant: 'primary',
        name: 'foo',
        value: 'foo',
      }),
    ).toStrictEqual(
      <Button name="foo" variant="primary">
        foo
      </Button>,
    );
  });

  it('returns the JSX element for a button component with a secondary variant', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Button as const,
        variant: 'secondary',
        name: 'bar',
        value: 'bar',
      }),
    ).toStrictEqual(
      <Button name="bar" variant="destructive">
        bar
      </Button>,
    );
  });

  it('returns the JSX element for a button component with a type', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Button as const,
        buttonType: 'submit',
        name: 'bar',
        value: 'bar',
      }),
    ).toStrictEqual(
      <Button name="bar" type="submit">
        bar
      </Button>,
    );
  });

  it('returns the JSX element for a copyable component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Copyable as const,
        value: 'foo',
        sensitive: true,
      }),
    ).toStrictEqual(<Copyable value="foo" sensitive />);
  });

  it('returns the JSX element for a divider component', () => {
    expect(
      getJsxElementFromComponent({ type: NodeType.Divider as const }),
    ).toStrictEqual(<Divider />);
  });

  it('returns the JSX element for a form component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Form as const,
        name: 'foo',
        children: [
          { type: NodeType.Input as const, label: 'bar', name: 'baz' },
          { type: NodeType.Button as const, value: 'button' },
        ],
      }),
    ).toStrictEqual(
      <Form name="foo">
        <Field label="bar">
          <Input
            name="baz"
            value={undefined}
            placeholder={undefined}
            type={InputType.Text}
          />
        </Field>
        <Button name={undefined} variant={undefined}>
          button
        </Button>
      </Form>,
    );
  });

  it('returns the JSX element for a heading component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Heading as const,
        value: 'foo',
      }),
    ).toStrictEqual(<Heading>foo</Heading>);
  });

  it('returns the JSX element for an image component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Image as const,
        value: '<svg />',
      }),
    ).toStrictEqual(<Image src="<svg />" />);
  });

  it('returns the JSX element for an input component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Input as const,
        name: 'foo',
      }),
    ).toStrictEqual(
      <Field label={undefined}>
        <Input
          name="foo"
          value={undefined}
          placeholder={undefined}
          type={InputType.Text}
        />
      </Field>,
    );
  });

  it('returns the JSX element for an input component with a label and error', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Input as const,
        name: 'foo',
        label: 'bar',
        error: 'baz',
      }),
    ).toStrictEqual(
      <Field label="bar" error="baz">
        <Input
          name="foo"
          value={undefined}
          placeholder={undefined}
          type={InputType.Text}
        />
      </Field>,
    );
  });

  it('returns the JSX element for a panel component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Panel as const,
        children: [
          { type: NodeType.Text as const, value: 'foo' },
          { type: NodeType.Text as const, value: 'bar' },
        ],
      }),
    ).toStrictEqual(
      <Box>
        <Text>foo</Text>
        <Text>bar</Text>
      </Box>,
    );
  });

  it('returns the JSX element for a row component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Row as const,
        label: 'foo',
        value: { type: NodeType.Text as const, value: 'bar' },
      }),
    ).toStrictEqual(
      <Row label="foo">
        <Text>bar</Text>
      </Row>,
    );
  });

  it('returns the JSX element for a row component with a variant', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Row as const,
        label: 'foo',
        value: { type: NodeType.Text as const, value: 'bar' },
        variant: 'critical',
      }),
    ).toStrictEqual(
      <Row label="foo" variant="critical">
        <Text>bar</Text>
      </Row>,
    );
  });

  it('returns the JSX element for a row component with an address component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Row as const,
        label: 'foo',
        value: {
          type: NodeType.Address as const,
          value: '0x4bbeeb066ed09b7aed07bf39eee0460dfa261520',
        },
      }),
    ).toStrictEqual(
      <Row label="foo">
        <Address address="0x4bbeeb066ed09b7aed07bf39eee0460dfa261520" />
      </Row>,
    );
  });

  it('returns the JSX element for a spinner component', () => {
    expect(
      getJsxElementFromComponent({ type: NodeType.Spinner as const }),
    ).toStrictEqual(<Spinner />);
  });

  it('returns the JSX element for a text component', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Text as const,
        value: 'foo',
      }),
    ).toStrictEqual(<Text>foo</Text>);
  });

  it('returns the JSX element for a text component with bold text', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Text as const,
        value: 'Hello, **world**!',
      }),
    ).toStrictEqual(
      <Text>
        Hello, <Bold>world</Bold>!
      </Text>,
    );
  });

  it('returns the JSX element for a text component with italic text', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Text as const,
        value: 'Hello, *world*!',
      }),
    ).toStrictEqual(
      <Text>
        Hello, <Italic>world</Italic>!
      </Text>,
    );
  });

  it('returns the JSX element for a text component with a link', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Text as const,
        value: 'Hello, [world](https://foo.bar)!',
      }),
    ).toStrictEqual(
      <Text>
        Hello, <Link href="https://foo.bar">world</Link>!
      </Text>,
    );
  });

  it('returns the JSX element for a deeply nested component tree', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Panel as const,
        children: [
          { type: NodeType.Text as const, value: 'foo' },
          {
            type: NodeType.Panel as const,
            children: [
              { type: NodeType.Text as const, value: 'bar' },
              {
                type: NodeType.Panel as const,
                children: [
                  { type: NodeType.Text as const, value: 'baz' },
                  {
                    type: NodeType.Panel as const,
                    children: [
                      { type: NodeType.Text as const, value: 'qux' },
                      {
                        type: NodeType.Panel as const,
                        children: [
                          { type: NodeType.Text as const, value: 'quux' },
                          {
                            type: NodeType.Panel as const,
                            children: [
                              {
                                type: NodeType.Text as const,
                                value: 'corge',
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ).toStrictEqual(
      <Box>
        <Text>foo</Text>
        <Box>
          <Text>bar</Text>
          <Box>
            <Text>baz</Text>
            <Box>
              <Text>qux</Text>
              <Box>
                <Text>quux</Text>
                <Box>
                  <Text>corge</Text>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>,
    );
  });

  it('returns the JSX element for a complex component tree', () => {
    expect(
      getJsxElementFromComponent({
        type: NodeType.Panel as const,
        children: [
          { type: NodeType.Text as const, value: 'foo' },
          {
            type: NodeType.Row as const,
            label: 'bar',
            value: { type: NodeType.Text as const, value: 'baz' },
          },
          {
            type: NodeType.Panel as const,
            children: [
              { type: NodeType.Text as const, value: 'qux' },
              {
                type: NodeType.Row as const,
                label: 'quux',
                value: { type: NodeType.Image as const, value: '<svg />' },
              },
              {
                type: NodeType.Panel as const,
                children: [
                  {
                    type: NodeType.Text as const,
                    value:
                      'Here are some _formatting_ **elements**.\n\nAnd a [link](https://foo.bar).',
                  },
                  {
                    type: NodeType.Form as const,
                    name: 'foo',
                    children: [
                      {
                        type: NodeType.Input as const,
                        label: 'bar',
                        name: 'baz',
                      },
                      { type: NodeType.Button as const, value: 'button' },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ).toStrictEqual(
      <Box>
        <Text>foo</Text>
        <Row label="bar">
          <Text>baz</Text>
        </Row>
        <Box>
          <Text>qux</Text>
          <Row label="quux">
            <Image src="<svg />" />
          </Row>
          <Box>
            <Text>
              Here are some <Italic>formatting</Italic> <Bold>elements</Bold>.
              {'\n\n'}
              And a <Link href="https://foo.bar">link</Link>.
            </Text>
            <Form name="foo">
              <Field label="bar">
                <Input
                  name="baz"
                  value={undefined}
                  placeholder={undefined}
                  type={InputType.Text}
                />
              </Field>
              <Button name={undefined} variant={undefined}>
                button
              </Button>
            </Form>
          </Box>
        </Box>
      </Box>,
    );
  });
});

describe('validateLink', () => {
  it('passes for a valid link', () => {
    const fn = jest.fn().mockReturnValue(false);

    expect(() => validateLink('https://foo.bar', fn, fn)).not.toThrow();
    expect(() => validateLink('mailto:foo@bar.com', fn, fn)).not.toThrow();

    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenCalledWith('https://foo.bar/');
    expect(fn).toHaveBeenCalledWith('https://bar.com');
  });

  it('passes for a valid list of emails', () => {
    const fn = jest.fn().mockReturnValue(false);
    const getSnap = jest.fn();

    expect(() =>
      validateLink('mailto:foo@bar.com,bar@baz.com,baz@qux.com', fn, getSnap),
    ).not.toThrow();

    expect(fn).toHaveBeenCalledTimes(3);
    expect(fn).toHaveBeenCalledWith('https://bar.com');
    expect(fn).toHaveBeenCalledWith('https://baz.com');
    expect(fn).toHaveBeenCalledWith('https://qux.com');
  });

  it('passes for a valid email with a parameter', () => {
    const fn = jest.fn().mockReturnValue(false);
    const getSnap = jest.fn();

    expect(() =>
      validateLink('mailto:foo@bar.com?subject=Subject', fn, getSnap),
    ).not.toThrow();

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('https://bar.com');
  });

  it('throws an error for an invalid protocol', () => {
    const fn = jest.fn().mockReturnValue(false);
    const getSnap = jest.fn();

    expect(() => validateLink('http://foo.bar', fn, getSnap)).toThrow(
      'Invalid URL: Protocol must be one of: https:, mailto:, metamask:.',
    );

    expect(fn).not.toHaveBeenCalled();
  });

  it('throws an error if the snap being navigated to is not installed', () => {
    const fn = jest.fn().mockReturnValue(false);

    expect(() =>
      validateLink(
        'metamask://snap/npm:@metamask/examplesnap/home',
        fn,
        jest.fn().mockReturnValue(false),
      ),
    ).toThrow('Invalid URL: The Snap being navigated to is not installed.');

    expect(fn).not.toHaveBeenCalled();
  });

  it('throws an error for an invalid URL', () => {
    const fn = jest.fn().mockReturnValue(false);

    expect(() => validateLink('foo.bar', fn, fn)).toThrow(
      'Invalid URL: Unable to parse URL.',
    );

    expect(fn).not.toHaveBeenCalled();
  });

  it('throws an error for a phishing link', () => {
    const fn = jest.fn().mockReturnValue(true);

    expect(() =>
      validateLink('https://test.metamask-phishing.io', fn, fn),
    ).toThrow('Invalid URL: The specified URL is not allowed.');

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('https://test.metamask-phishing.io/');
  });

  it('throws an error for a phishing email', () => {
    const fn = jest.fn().mockReturnValue(true);

    expect(() =>
      validateLink('mailto:foo@test.metamask-phishing.io', fn, fn),
    ).toThrow('Invalid URL: The specified URL is not allowed.');

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('https://test.metamask-phishing.io');
  });

  it('throws an error for a phishing email when using multiple emails', () => {
    const fn = jest.fn().mockImplementation((email) => {
      if (email === 'https://test.metamask-phishing.io') {
        return true;
      }

      return false;
    });
    const getSnap = jest.fn();

    expect(() =>
      validateLink(
        'mailto:foo@test.metamask-phishing.io,foo@bar.com',
        fn,
        getSnap,
      ),
    ).toThrow('Invalid URL: The specified URL is not allowed.');

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('https://test.metamask-phishing.io');
  });

  it('throws an error for an email containing more than one "@" symbol', () => {
    const fn = jest.fn().mockReturnValue(false);
    const getSnap = jest.fn();

    expect(() =>
      validateLink('mailto:foo@bar.com@baz.com', fn, getSnap),
    ).toThrow(
      'Invalid URL: Unable to parse email address "foo@bar.com@baz.com".',
    );

    expect(fn).not.toHaveBeenCalled();
  });

  it('throws an error for a phishing email when using parameters', () => {
    const fn = jest.fn().mockImplementation((email) => {
      if (email === 'https://test.metamask-phishing.io') {
        return true;
      }

      return false;
    });
    const getSnap = jest.fn();

    expect(() =>
      validateLink(
        'mailto:foo@bar.com,foo@test.metamask-phishing.io?subject=Subject',
        fn,
        getSnap,
      ),
    ).toThrow('Invalid URL: The specified URL is not allowed.');

    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenCalledWith('https://bar.com');
    expect(fn).toHaveBeenCalledWith('https://test.metamask-phishing.io');
  });
});

describe('validateTextLinks', () => {
  it('passes for valid links', () => {
    expect(() =>
      validateTextLinks('[test](https://foo.bar)', () => false, jest.fn()),
    ).not.toThrow();

    expect(() =>
      validateTextLinks('[test](mailto:foo@bar.baz)', () => false, jest.fn()),
    ).not.toThrow();

    expect(() =>
      validateTextLinks('[](https://foo.bar)', () => false, jest.fn()),
    ).not.toThrow();

    expect(() =>
      validateTextLinks('[[test]](https://foo.bar)', () => false, jest.fn()),
    ).not.toThrow();

    expect(() =>
      validateTextLinks(
        '[test](https://foo.bar "foo bar baz")',
        () => false,
        jest.fn(),
      ),
    ).not.toThrow();

    expect(() =>
      validateTextLinks('<https://foo.bar>', () => false, jest.fn()),
    ).not.toThrow();

    expect(() =>
      validateTextLinks(
        `[foo][1]
         [1]: https://foo.bar`,
        () => false,
        jest.fn(),
      ),
    ).not.toThrow();

    expect(() =>
      validateTextLinks(
        `[foo][1]
         [1]: https://foo.bar "foo bar baz"`,
        () => false,
        jest.fn(),
      ),
    ).not.toThrow();
  });

  it('passes for non-links', () => {
    expect(() =>
      validateTextLinks(
        'Hello **http://localhost:3000**',
        () => false,
        jest.fn(),
      ),
    ).not.toThrow();
  });

  it('throws an error if an invalid link is found in text', () => {
    expect(() =>
      validateTextLinks('[test](http://foo.bar)', () => false, jest.fn()),
    ).toThrow(
      'Invalid URL: Protocol must be one of: https:, mailto:, metamask:.',
    );

    expect(() =>
      validateTextLinks('[[test]](http://foo.bar)', () => false, jest.fn()),
    ).toThrow(
      'Invalid URL: Protocol must be one of: https:, mailto:, metamask:.',
    );

    expect(() =>
      validateTextLinks('<http://foo.bar>', () => false, jest.fn()),
    ).toThrow(
      'Invalid URL: Protocol must be one of: https:, mailto:, metamask:.',
    );

    expect(() =>
      validateTextLinks(
        '[test](http://foo.bar "foo bar baz")',
        () => false,
        jest.fn(),
      ),
    ).toThrow(
      'Invalid URL: Protocol must be one of: https:, mailto:, metamask:.',
    );

    expect(() =>
      validateTextLinks(
        '[foo][1]\n\n[1]: http://foo.bar',
        () => false,
        jest.fn(),
      ),
    ).toThrow(
      'Invalid URL: Protocol must be one of: https:, mailto:, metamask:.',
    );

    expect(() =>
      validateTextLinks(
        `[foo][1]\n\n[1]: http://foo.bar "foo bar baz"`,
        () => false,
        jest.fn(),
      ),
    ).toThrow(
      'Invalid URL: Protocol must be one of: https:, mailto:, metamask:.',
    );

    expect(() =>
      validateTextLinks('[test](#code)', () => false, jest.fn()),
    ).toThrow('Invalid URL: Unable to parse URL.');

    expect(() =>
      validateTextLinks('[test](foo.bar)', () => false, jest.fn()),
    ).toThrow('Invalid URL: Unable to parse URL.');
  });

  it.each([
    ['https://www&#46;metamask.lt', 'https://www.metamask.lt/'],
    ['https://www&#x2e;metamask.lt', 'https://www.metamask.lt/'],
    ['https://www&period;metamask.lt', 'https://www.metamask.lt/'],
    ['https://www%2Emetamask%2Elt', 'https://www.metamask.lt/'],
    ['https&#58;//www.metamask.lt', 'https://www.metamask.lt/'],
    ['https://www.metamask.lt&#47;path', 'https://www.metamask.lt/path'],
    [
      'https://www.metamask.lt/?a=1&amp;b=2',
      'https://www.metamask.lt/?a=1&b=2',
    ],
    ['https://www.metamask.lt/?a&#61;1', 'https://www.metamask.lt/?a=1'],
    ['&#104;ttps://&#119;ww&#46;metamask&#46;lt', 'https://www.metamask.lt/'],
  ])('supports encoded URLs: %s', (encodedUrl, decodedUrl) => {
    const isOnPhishingList = jest.fn().mockReturnValue(true);

    expect(() =>
      validateTextLinks(`[test](${encodedUrl})`, isOnPhishingList, jest.fn()),
    ).toThrow('Invalid URL: The specified URL is not allowed.');

    expect(isOnPhishingList).toHaveBeenCalledWith(decodedUrl);
  });
});

describe('validateAssetSelector', () => {
  it('passes if the address is available in the client', () => {
    const getAccountByAddress = jest.fn().mockReturnValue({
      id: 'foo',
    });

    expect(() =>
      validateAssetSelector(
        'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp:7S3P4HxJpyyigGzodYwHtCxZyUQe9JiBMHyRWXArAaKv',
        getAccountByAddress,
      ),
    ).not.toThrow();
  });

  it('throws if the address is not available in the client', () => {
    const getAccountByAddress = jest.fn().mockReturnValue(undefined);

    expect(() =>
      validateAssetSelector(
        'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp:7S3P4HxJpyyigGzodYwHtCxZyUQe9JiBMHyRWXArAaKv',
        getAccountByAddress,
      ),
    ).toThrow(
      `Could not find account for address: solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp:7S3P4HxJpyyigGzodYwHtCxZyUQe9JiBMHyRWXArAaKv`,
    );
  });
});

describe('validateJsxElements', () => {
  it.each([
    <Link href="mailto:foo@bar.com">Foo</Link>,
    <Text>
      <Link href="https://foo.bar">Foo</Link>
    </Text>,
    <Box>
      <Text>Foo</Text>
      <Text>
        <Link href="https://foo.bar">Bar</Link>
      </Text>
    </Box>,
    <Image src="https://metamask.io/foo.png" />,
    <Card image="https://metamask.io/foo.png" title="foo" value="bar" />,
  ])('does not throw for a safe JSX component', async (element) => {
    const isOnPhishingList = () => false;

    expect(() =>
      validateJsxElements(element, {
        isOnPhishingList,
        getSnap: jest.fn(),
        getAccountByAddress: jest.fn(),
        hasPermission: jest.fn().mockReturnValue(true),
      }),
    ).not.toThrow();
  });

  it('does not throw for a JSX component with a link outside of a Link component', async () => {
    const isOnPhishingList = () => true;

    expect(() =>
      validateJsxElements(
        <Box>
          <Text>Foo</Text>
          <Text>https://foo.bar</Text>
        </Box>,
        {
          isOnPhishingList,
          getSnap: jest.fn(),
          getAccountByAddress: jest.fn(),
          hasPermission: jest.fn(),
        },
      ),
    ).not.toThrow();
  });

  it.each([
    <Link href="mailto:foo@bar.com">Foo</Link>,
    <Text>
      <Link href="https://foo.bar">Foo</Link>
    </Text>,
    <Box>
      <Text>Foo</Text>
      <Text>
        <Link href="https://foo.bar">Bar</Link>
      </Text>
    </Box>,
  ])('throws for an unsafe JSX text component', async (element) => {
    const isOnPhishingList = () => true;

    expect(() =>
      validateJsxElements(element, {
        isOnPhishingList,
        getSnap: jest.fn(),
        getAccountByAddress: jest.fn(),
        hasPermission: jest.fn(),
      }),
    ).toThrow('Invalid URL: The specified URL is not allowed.');
  });

  it('throws if the protocol is not allowed', () => {
    const isOnPhishingList = () => false;

    expect(() =>
      validateJsxElements(<Link href="ftp://foo.bar">Foo</Link>, {
        isOnPhishingList,
        getSnap: jest.fn(),
        getAccountByAddress: jest.fn(),
        hasPermission: jest.fn(),
      }),
    ).toThrow(
      'Invalid URL: Protocol must be one of: https:, mailto:, metamask:.',
    );
  });

  it('throws if the URL cannot be parsed', () => {
    const isOnPhishingList = () => false;

    expect(() =>
      validateJsxElements(<Link href="#foo">Foo</Link>, {
        isOnPhishingList,
        getSnap: jest.fn(),
        getAccountByAddress: jest.fn(),
        hasPermission: jest.fn(),
      }),
    ).toThrow('Invalid URL: Unable to parse URL.');
  });

  it('passes for a valid AssetSelector', () => {
    const getAccountByAddress = jest.fn().mockReturnValue({
      id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    });

    expect(() =>
      validateJsxElements(
        <AssetSelector
          name="bar"
          addresses={[
            'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp:7S3P4HxJpyyigGzodYwHtCxZyUQe9JiBMHyRWXArAaKv',
          ]}
        />,
        {
          getAccountByAddress,
          isOnPhishingList: jest.fn(),
          getSnap: jest.fn(),
          hasPermission: jest.fn(),
        },
      ),
    ).not.toThrow();
  });

  it('throws for an invalid AssetSelector', () => {
    const getAccountByAddress = jest.fn().mockReturnValue(undefined);

    expect(() =>
      validateJsxElements(
        <AssetSelector
          name="bar"
          addresses={[
            'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp:7S3P4HxJpyyigGzodYwHtCxZyUQe9JiBMHyRWXArAaKv',
          ]}
        />,
        {
          getAccountByAddress,
          isOnPhishingList: jest.fn(),
          getSnap: jest.fn(),
          hasPermission: jest.fn(),
        },
      ),
    ).toThrow(
      'Could not find account for address: solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp:7S3P4HxJpyyigGzodYwHtCxZyUQe9JiBMHyRWXArAaKv',
    );
  });

  it('throws if the Snap tries to use external images without permission', () => {
    expect(() =>
      validateJsxElements(<Image src="https://metamask.io/foo.png" />, {
        getAccountByAddress: jest.fn(),
        isOnPhishingList: jest.fn(),
        getSnap: jest.fn(),
        hasPermission: jest.fn().mockReturnValue(false),
      }),
    ).toThrow(
      'Using external images is only permitted with the `endowment:network-access` permission.',
    );
  });

  it('throws if the Snap tries to use external Card images without permission', () => {
    expect(() =>
      validateJsxElements(
        <Card
          image="https://metamask.io/foo.png"
          title="Title"
          value="$1200"
        />,
        {
          getAccountByAddress: jest.fn(),
          isOnPhishingList: jest.fn(),
          getSnap: jest.fn(),
          hasPermission: jest.fn().mockReturnValue(false),
        },
      ),
    ).toThrow(
      'Using external images is only permitted with the `endowment:network-access` permission.',
    );
  });
});

describe('getTotalTextLength', () => {
  it('calculates total length', () => {
    expect(
      getTotalTextLength({ type: NodeType.Text as const, value: 'foo' }),
    ).toBe(3);
  });

  it('calculates total length for nested text', () => {
    expect(
      getTotalTextLength({
        type: NodeType.Panel as const,
        children: [
          { type: NodeType.Text as const, value: 'foo' },
          {
            type: NodeType.Panel as const,
            children: [
              { type: NodeType.Text as const, value: 'bar' },
              { type: NodeType.Text as const, value: 'baz' },
            ],
          },
        ],
      }),
    ).toBe(9);
  });

  it('calculates total length for nested text in rows', () => {
    expect(
      getTotalTextLength({
        type: NodeType.Panel as const,
        children: [
          {
            type: NodeType.Row as const,
            label: '1',
            value: { type: NodeType.Text as const, value: 'foo' },
          },
          {
            type: NodeType.Row as const,
            label: '2',
            value: { type: NodeType.Text as const, value: 'bar' },
          },
        ],
      }),
    ).toBe(6);
  });

  it('ignores non text components', () => {
    expect(
      getTotalTextLength({
        type: NodeType.Panel as const,
        children: [
          { type: NodeType.Text as const, value: 'foo' },
          { type: NodeType.Image as const, value: '<svg />' },
        ],
      }),
    ).toBe(3);
  });
});

describe('hasChildren', () => {
  it.each([
    <Text>Foo</Text>,
    <Box>
      <Text>Foo</Text>
    </Box>,
  ])('returns true if the node has children', (value) => {
    expect(hasChildren(value)).toBe(true);
  });

  it('returns false if the node does not have children', () => {
    // @ts-expect-error - `children` is required.
    expect(hasChildren(<Box />)).toBe(false);
  });
});

describe('getJsxChildren', () => {
  it('returns the children of a JSX element', () => {
    const element = (
      <Box>
        <Text>Foo</Text>
        <Text>Bar</Text>
      </Box>
    );

    expect(getJsxChildren(element)).toStrictEqual(element.props.children);
  });

  it('returns the children of a JSX element with one child', () => {
    const element = (
      <Box>
        <Text>Foo</Text>
      </Box>
    );

    expect(getJsxChildren(element)).toStrictEqual([element.props.children]);
  });

  it('returns an empty array if the JSX element does not have children', () => {
    // @ts-expect-error - `children` is required.
    const element = <Box />;

    expect(getJsxChildren(element)).toStrictEqual([]);
  });

  it('returns an empty array if the child is null', () => {
    const element = <Box>{null}</Box>;

    expect(getJsxChildren(element)).toStrictEqual([]);
  });

  it('removes null children from the array', () => {
    const element = (
      <Box>
        <Text>Hello</Text>
        {null}
        <Text>World</Text>
      </Box>
    );

    expect(getJsxChildren(element)).toStrictEqual([
      <Text>Hello</Text>,
      <Text>World</Text>,
    ]);
  });

  it('removes falsy children from the array', () => {
    const element = (
      <Box>
        <Text>Hello</Text>
        {/* eslint-disable-next-line no-constant-binary-expression */}
        {false && <Text>Foo</Text>}
        <Text>World</Text>
      </Box>
    );

    expect(getJsxChildren(element)).toStrictEqual([
      <Text>Hello</Text>,
      <Text>World</Text>,
    ]);
  });

  it('removes falsy children from a text element', () => {
    const element = (
      <Text>
        Hello
        {/* eslint-disable-next-line no-constant-binary-expression */}
        {false && 'Foo'}
        World
      </Text>
    );

    expect(getJsxChildren(element)).toStrictEqual(['Hello', 'World']);
  });

  it('removes `true` children from the array', () => {
    const element = (
      <Text>
        Hello
        {true}
        World
      </Text>
    );

    expect(getJsxChildren(element)).toStrictEqual(['Hello', 'World']);
  });

  it('flattens the children array', () => {
    const element = (
      <Box>
        <Text>Hello</Text>
        {[1, 2, 3].map((value) => (
          <Text>{value.toString()}</Text>
        ))}
        <Text>World</Text>
      </Box>
    );

    const children = getJsxChildren(element);

    expect(element.props.children).toHaveLength(3);
    expect(children).toHaveLength(5);
    expect(children).toStrictEqual([
      <Text>Hello</Text>,
      <Text>1</Text>,
      <Text>2</Text>,
      <Text>3</Text>,
      <Text>World</Text>,
    ]);
  });
});

describe('walkJsx', () => {
  it('calls the callback on each node', () => {
    const tree = (
      <Box>
        <Row label="row">
          <Text>Hello</Text>
        </Row>
        <Image src="<svg />" />
      </Box>
    );

    const callback = jest.fn();
    walkJsx(tree, callback);

    expect(callback).toHaveBeenCalledTimes(4);
    expect(callback).toHaveBeenCalledWith(tree, 0);
    expect(callback).toHaveBeenCalledWith(tree.props.children[0], 1);
    expect(callback).toHaveBeenCalledWith(
      tree.props.children[0].props.children,
      2,
    );
    expect(callback).toHaveBeenCalledWith(tree.props.children[1], 1);
  });

  it('calls the callback on components passed as props', () => {
    const link = <Link href="https://metamask.io">Link</Link>;
    const value = <Text>{link}</Text>;
    const tree = (
      <Box>
        <Value value={value} extra="Extra" />
      </Box>
    );

    const callback = jest.fn();
    walkJsx(tree, callback);

    expect(callback).toHaveBeenCalledTimes(4);
    expect(callback).toHaveBeenCalledWith(value, 2);
    expect(callback).toHaveBeenCalledWith(link, 3);
  });

  it('calls the callback on each node in an array of nodes', () => {
    const tree = [
      <Box>
        <Row label="row">
          <Text>Hello</Text>
        </Row>
        <Image src="<svg />" />
      </Box>,
      <Text>World</Text>,
    ];

    const callback = jest.fn();
    walkJsx(tree, callback);

    expect(callback).toHaveBeenCalledTimes(5);
    expect(callback).toHaveBeenCalledWith(tree[0], 0);
    expect(callback).toHaveBeenCalledWith(tree[0].props.children[0], 1);
    expect(callback).toHaveBeenCalledWith(
      tree[0].props.children[0].props.children,
      2,
    );
    expect(callback).toHaveBeenCalledWith(tree[0].props.children[1], 1);
    expect(callback).toHaveBeenCalledWith(tree[1], 0);
  });

  it("returns the result of the callback if it's not undefined", () => {
    const tree = (
      <Box>
        <Row label="row">
          <Text>Hello</Text>
        </Row>
        <Image src="<svg />" />
      </Box>
    );

    const callback = jest.fn((element: JSXElement) => {
      if (element.type === 'Text') {
        return element.props.children;
      }

      return undefined;
    });

    const result = walkJsx(tree, callback);
    expect(result).toBe('Hello');
  });

  it('returns the result of the callback if it is not undefined for a component passed as a prop', () => {
    const tree = (
      <Box>
        <Value value={<Text>Hello</Text>} extra="Extra" />
      </Box>
    );

    const result = walkJsx(tree, (element: JSXElement) =>
      element.type === 'Text' ? element.props.children : undefined,
    );

    expect(result).toBe('Hello');
  });

  it('returns the result of the callback if it is not undefined in an array of nodes', () => {
    const tree = [
      <Box>
        <Row label="row">
          <Text>Hello</Text>
        </Row>
        <Image src="<svg />" />
      </Box>,
      <Text>World</Text>,
    ];

    const callback = jest.fn((element: JSXElement) => {
      if (element.type === 'Text') {
        return element.props.children;
      }

      return undefined;
    });

    const result = walkJsx(tree, callback);
    expect(result).toBe('Hello');
  });

  it('returns undefined if the callback never returns a value', () => {
    const tree = (
      <Box>
        <Row label="row">
          <Text>Hello</Text>
        </Row>
        <Image src="<svg />" />
      </Box>
    );

    const callback = jest.fn();
    const result = walkJsx(tree, callback);
    expect(result).toBeUndefined();
  });
});

describe('serialiseJsx', () => {
  it('serialises a JSX element', () => {
    expect(
      serialiseJsx(
        <Box>
          <Text>Hello</Text>
        </Box>,
        0,
      ),
    ).toMatchInlineSnapshot(`
      "<Box>
        <Text>
          Hello
        </Text>
      </Box>"
    `);
  });

  it('serialises a JSX element with props', () => {
    expect(
      serialiseJsx(
        <Form name="foo">
          <Field label="Foo">
            <Input name="input" type="text" />
            <Button variant="primary">Primary button</Button>
          </Field>
          <Field label="Bar">
            <Input name="input" type="text" />
            <Button variant="destructive">Secondary button</Button>
          </Field>
        </Form>,
        0,
      ),
    ).toMatchInlineSnapshot(`
      "<Form name="foo">
        <Field label="Foo">
          <Input name="input" type="text" />
          <Button variant="primary">
            Primary button
          </Button>
        </Field>
        <Field label="Bar">
          <Input name="input" type="text" />
          <Button variant="destructive">
            Secondary button
          </Button>
        </Field>
      </Form>"
    `);
  });

  it('serialises a JSX element with non-string props', () => {
    expect(
      serialiseJsx(
        // @ts-expect-error - Invalid prop.
        <Box foo={0} />,
      ),
    ).toMatchInlineSnapshot(`"<Box foo={0} />"`);
  });

  it('serialises a JSX element with null children', () => {
    expect(serialiseJsx(<Box>{null}</Box>)).toMatchInlineSnapshot(`
      "<Box>
      </Box>"
    `);
  });
});
