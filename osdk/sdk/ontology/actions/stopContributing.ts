import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { HatarakuNode } from '../objects/HatarakuNode.js';

export namespace stopContributing {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<HatarakuNode>;
    };
  };

  /**
   * Nothing new is taken; what runs goes to its end. Needs no passkey.
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<HatarakuNode>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Nothing new is taken; what runs goes to its end. Needs no passkey.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: stopContributing.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<stopContributing.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Nothing new is taken; what runs goes to its end. Needs no passkey.
 * @param {ActionParam.ObjectType<HatarakuNode>} objectToModifyParameter
 */
export interface stopContributing extends ActionDefinition<stopContributing.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'stopContributing';
    description: 'Nothing new is taken; what runs goes to its end. Needs no passkey.';
    displayName: 'Stop Contributing';
    modifiedEntities: {
      HatarakuNode: {
        created: false;
        modified: true;
      };
    };
    parameters: stopContributing.ParamsDefinition;
    rid: 'ri.action.stop-contributing';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'stop-contributing';

    signatures: stopContributing.Signatures;
  };
  apiName: 'stopContributing';
  type: 'action';
  unsanitizedApiName: 'stop-contributing';
  osdkMetadata: typeof $osdkMetadata;
}

export const stopContributing: stopContributing = {
  apiName: 'stopContributing',
  type: 'action',
  unsanitizedApiName: 'stop-contributing',
  osdkMetadata: $osdkMetadata,
};
