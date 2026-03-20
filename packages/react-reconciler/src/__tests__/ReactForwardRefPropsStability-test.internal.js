/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @emails react-core
 * @jest-environment node
 */

'use strict';

let React;
let ReactNoop;
let act;

describe('ReactForwardRefPropsStability', () => {
  beforeEach(() => {
    jest.resetModules();

    React = require('react');
    ReactNoop = require('react-noop-renderer');
    act = require('internal-test-utils').act;
  });

  it('reuses props object across state updates when a ref is present', async () => {
    const log = [];

    const Forwarded = React.forwardRef((props, ref) => {
      const prevPropsRef = React.useRef();
      log.push(prevPropsRef.current === props);
      prevPropsRef.current = props;

      const [count, setCount] = React.useState(0);
      React.useEffect(() => {
        setCount(1);
      }, []);

      return <span ref={ref}>{count}</span>;
    });

    const root = ReactNoop.createRoot();
    const ref = React.createRef();

    await act(() => {
      root.render(<Forwarded ref={ref} value="hello" />);
    });

    // Flush passive effects and the resulting state update.
    await act(() => {});

    expect(log).toEqual([false, true]);
  });
});
