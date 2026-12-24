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

export namespace stopContributingNow {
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
   * Nothing new is taken and what runs ends at once. Needs no passkey.
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<HatarakuNode>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Nothing new is taken and what runs ends at once. Needs no passkey.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: stopContributingNow.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<stopContributingNow.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Nothing new is taken and what runs ends at once. Needs no passkey.
 * @param {ActionParam.ObjectType<HatarakuNode>} objectToModifyParameter
 */
export interface stopContributingNow extends ActionDefinition<stopContributingNow.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'stopContributingNow';
    description: 'Nothing new is taken and what runs ends at once. Needs no passkey.';
    displayName: 'Stop Contributing Now';
    modifiedEntities: {
      HatarakuNode: {
        created: false;
        modified: true;
      };
    };
    parameters: stopContributingNow.ParamsDefinition;
    rid: 'ri.action.stop-contributing-now';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'stop-contributing-now';

    signatures: stopContributingNow.Signatures;
  };
  apiName: 'stopContributingNow';
  type: 'action';
  unsanitizedApiName: 'stop-contributing-now';
  osdkMetadata: typeof $osdkMetadata;
}

export const stopContributingNow: stopContributingNow = {
  apiName: 'stopContributingNow',
  type: 'action',
  unsanitizedApiName: 'stop-contributing-now',
  osdkMetadata: $osdkMetadata,
};
