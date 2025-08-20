import React from 'react';
import { cn } from '../../ui/utils';

interface FlexItemProps {
  children: React.ReactNode;
  flex?: string | number;
  grow?: number;
  shrink?: number;
  basis?: string;
  align?: 'stretch' | 'start' | 'end' | 'center' | 'baseline';
  className?: string;
}

export const FlexItem: React.FC<FlexItemProps> = ({
  children,
  flex,
  grow,
  shrink,
  basis,
  align,
  className
}) => {
  const styles: React.CSSProperties = {};
  
  if (flex !== undefined) styles.flex = flex;
  if (grow !== undefined) styles.flexGrow = grow;
  if (shrink !== undefined) styles.flexShrink = shrink;
  if (basis !== undefined) styles.flexBasis = basis;
  if (align) styles.alignSelf = align;

  return (
    <div className={className} style={styles}>
      {children}
    </div>
  );
};

interface FlexContainerProps {
  children: React.ReactNode;
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  justify?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
  align?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
  gap?: string | number;
  className?: string;
}

export const FlexContainer: React.FC<FlexContainerProps> = ({
  children,
  direction = 'row',
  wrap = 'nowrap',
  justify = 'start',
  align = 'stretch',
  gap = 0,
  className
}) => {
  const directionClasses = {
    'row': 'flex-row',
    'column': 'flex-col',
    'row-reverse': 'flex-row-reverse',
    'column-reverse': 'flex-col-reverse'
  };

  const wrapClasses = {
    'nowrap': 'flex-nowrap',
    'wrap': 'flex-wrap',
    'wrap-reverse': 'flex-wrap-reverse'
  };

  const justifyClasses = {
    'start': 'justify-start',
    'end': 'justify-end',
    'center': 'justify-center',
    'between': 'justify-between',
    'around': 'justify-around',
    'evenly': 'justify-evenly'
  };

  const alignClasses = {
    'start': 'items-start',
    'end': 'items-end',
    'center': 'items-center',
    'baseline': 'items-baseline',
    'stretch': 'items-stretch'
  };

  const gapClass = typeof gap === 'number' ? `gap-${gap}` : '';

  return (
    <div 
      className={cn(
        'flex',
        directionClasses[direction],
        wrapClasses[wrap],
        justifyClasses[justify],
        alignClasses[align],
        gapClass,
        className
      )}
      style={typeof gap === 'string' ? { gap } : {}}
    >
      {children}
    </div>
  );
};

// Preset layouts
interface HeaderLayoutProps {
  logo?: React.ReactNode;
  navigation?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const HeaderLayout: React.FC<HeaderLayoutProps> = ({
  logo,
  navigation,
  actions,
  className
}) => (
  <FlexContainer justify="between" align="center" className={cn("px-6 py-4", className)}>
    <FlexItem className="flex items-center space-x-4">
      {logo}
      {navigation}
    </FlexItem>
    {actions && <FlexItem>{actions}</FlexItem>}
  </FlexContainer>
);

interface SidebarLayoutProps {
  sidebar: React.ReactNode;
  main: React.ReactNode;
  sidebarWidth?: string;
  className?: string;
}

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  sidebar,
  main,
  sidebarWidth = '256px',
  className
}) => (
  <FlexContainer className={cn("h-full", className)}>
    <FlexItem basis={sidebarWidth} className="bg-gray-50 border-r overflow-auto">
      {sidebar}
    </FlexItem>
    <FlexItem grow={1} className="overflow-auto">
      {main}
    </FlexItem>
  </FlexContainer>
);

interface CardLayoutProps {
  header?: React.ReactNode;
  body: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const CardLayout: React.FC<CardLayoutProps> = ({
  header,
  body,
  footer,
  className
}) => (
  <FlexContainer direction="column" className={cn("bg-white rounded-lg border shadow-sm", className)}>
    {header && (
      <FlexItem className="px-6 py-4 border-b bg-gray-50 rounded-t-lg">
        {header}
      </FlexItem>
    )}
    <FlexItem grow={1} className="px-6 py-4">
      {body}
    </FlexItem>
    {footer && (
      <FlexItem className="px-6 py-4 border-t bg-gray-50 rounded-b-lg">
        {footer}
      </FlexItem>
    )}
  </FlexContainer>
);