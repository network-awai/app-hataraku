import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { HatarakuProposal } from '../objects/HatarakuProposal.js';

export namespace answerProposal {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    answer: {
      displayName: 'Answer';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<HatarakuProposal>;
    };
  };

  /**
   * "no" keeps the same proposal away for 7 days. "yes" changes nothing by itself: the passkey still has to sign.
   */
  export interface Params {
    readonly answer: ActionParam.PrimitiveType<'string'>;

    readonly objectToModifyParameter: ActionParam.ObjectType<HatarakuProposal>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * "no" keeps the same proposal away for 7 days. "yes" changes nothing by itself: the passkey still has to sign.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: answerProposal.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<answerProposal.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * "no" keeps the same proposal away for 7 days. "yes" changes nothing by itself: the passkey still has to sign.
 * @param {ActionParam.PrimitiveType<"string">} answer
 * @param {ActionParam.ObjectType<HatarakuProposal>} objectToModifyParameter
 */
export interface answerProposal extends ActionDefinition<answerProposal.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'answerProposal';
    description: '"no" keeps the same proposal away for 7 days. "yes" changes nothing by itself: the passkey still has to sign.';
    displayName: 'Answer Proposal';
    modifiedEntities: {
      HatarakuProposal: {
        created: false;
        modified: true;
      };
    };
    parameters: answerProposal.ParamsDefinition;
    rid: 'ri.action.answer-proposal';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'answer-proposal';

    signatures: answerProposal.Signatures;
  };
  apiName: 'answerProposal';
  type: 'action';
  unsanitizedApiName: 'answer-proposal';
  osdkMetadata: typeof $osdkMetadata;
}

export const answerProposal: answerProposal = {
  apiName: 'answerProposal',
  type: 'action',
  unsanitizedApiName: 'answer-proposal',
  osdkMetadata: $osdkMetadata,
};
