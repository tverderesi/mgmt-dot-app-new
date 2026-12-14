import * as Primitive from '@radix-ui/react-tooltip';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

export function TooltipProvider({ children }: { children: ReactNode }) {
  return <Primitive.Provider delayDuration={350}>{children}</Primitive.Provider>;
}

type TooltipProps = {
  title: string;
  body: string;
  children: ReactElement;
  side?: ComponentProps<typeof Primitive.Content>['side'];
};

export function Tooltip({ title, body, children, side = 'top' }: TooltipProps) {
  return (
    <Primitive.Root>
      <Primitive.Trigger asChild>{children}</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content className="design-tooltip" side={side} sideOffset={8} collisionPadding={12}>
          <strong>{title}</strong>
          <span>{body}</span>
          <Primitive.Arrow className="design-tooltip-arrow" />
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
