declare module "react-test-renderer" {
  import type { ReactElement } from "react";

  export interface ReactTestRenderer {
    unmount: () => void;
  }

  export function create(element: ReactElement): ReactTestRenderer;
  export function act(callback: () => void): void;

  const TestRenderer: {
    create: typeof create;
    act: typeof act;
  };
  export default TestRenderer;
}
