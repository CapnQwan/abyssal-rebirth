import { describe, expect, it } from 'vitest';

import { ModuleGraph } from '../moduleGraph.js';

describe('moduleGraph', () => {
  const graph = new ModuleGraph();

  it('should create a new graph', () => {
    expect(graph).toBeDefined();
  });
});
