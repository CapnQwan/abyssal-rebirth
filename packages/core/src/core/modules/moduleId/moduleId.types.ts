import type { Brand } from '@cult-frog/types';

/**
 * A branded module id, preventing miss use of the type and helping narrow types.
 */
export type ModuleId = Brand<string, 'ModuleId'>;
