import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RerankListProps = {
  queries?: unknown[];
  chunks?: unknown[];
  model?: unknown;
  topK?: number;
  autoPlay?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function RerankList(props: RerankListProps) {
  return (
    <FamilyView
      name="Rerank List"
      slug="rerank-list"
      family="panel"
      summary="What a search found for a question and what a reranker kept \u2013 each chunk with its similarity and relevance, and a line that cuts off what goes into the prompt"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RerankList;
