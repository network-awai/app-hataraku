import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace delegateResources {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    cpuPercent: {
      displayName: 'CpuPercent';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    days: {
      description: 'How long it holds. For VALIDATE_ONLY.';
      displayName: 'Days';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    diskPercent: {
      displayName: 'DiskPercent';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    nodeDid: {
      displayName: 'NodeDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ramPercent: {
      displayName: 'RamPercent';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    scope: {
      displayName: 'Scope';
      multiplicity: true;
      nullable: false;
      type: 'string';
    };
    signedDelegation: {
      description: "JSON of the prepared body with the passkey's assertion. For VALIDATE_AND_EXECUTE.";
      displayName: 'SignedDelegation';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    transferGBMonth: {
      displayName: 'TransferGBMonth';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
  };

  /**
   * VALIDATE_ONLY returns the exact text to sign (`prepare`). VALIDATE_AND_EXECUTE hands the node the signed delegation.
   */
  export interface Params {
    readonly cpuPercent: ActionParam.PrimitiveType<'integer'>;
    /**
     * How long it holds. For VALIDATE_ONLY.
     */
    readonly days?: ActionParam.PrimitiveType<'integer'> | null;

    readonly diskPercent: ActionParam.PrimitiveType<'integer'>;

    readonly nodeDid: ActionParam.PrimitiveType<'string'>;

    readonly ramPercent: ActionParam.PrimitiveType<'integer'>;

    readonly scope: ReadonlyArray<ActionParam.PrimitiveType<'string'>>;
    /**
     * JSON of the prepared body with the passkey's assertion. For VALIDATE_AND_EXECUTE.
     */
    readonly signedDelegation?: ActionParam.PrimitiveType<'string'> | null;

    readonly transferGBMonth: ActionParam.PrimitiveType<'integer'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * VALIDATE_ONLY returns the exact text to sign (`prepare`). VALIDATE_AND_EXECUTE hands the node the signed delegation.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: delegateResources.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<delegateResources.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * VALIDATE_ONLY returns the exact text to sign (`prepare`). VALIDATE_AND_EXECUTE hands the node the signed delegation.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} cpuPercent
 * @param {ActionParam.PrimitiveType<"integer">} [days] How long it holds. For VALIDATE_ONLY.
 * @param {ActionParam.PrimitiveType<"integer">} diskPercent
 * @param {ActionParam.PrimitiveType<"string">} nodeDid
 * @param {ActionParam.PrimitiveType<"integer">} ramPercent
 * @param {ActionParam.PrimitiveType<"string">} scope
 * @param {ActionParam.PrimitiveType<"string">} [signedDelegation] JSON of the prepared body with the passkey's assertion. For VALIDATE_AND_EXECUTE.
 * @param {ActionParam.PrimitiveType<"integer">} transferGBMonth
 */
export interface delegateResources extends ActionDefinition<delegateResources.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'delegateResources';
    description: 'VALIDATE_ONLY returns the exact text to sign (`prepare`). VALIDATE_AND_EXECUTE hands the node the signed delegation.';
    displayName: 'Delegate Resources';
    modifiedEntities: {
      ResourceDelegation: {
        created: true;
        modified: false;
      };
    };
    parameters: delegateResources.ParamsDefinition;
    rid: 'ri.action.delegate-resources';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delegate-resources';

    signatures: delegateResources.Signatures;
  };
  apiName: 'delegateResources';
  type: 'action';
  unsanitizedApiName: 'delegate-resources';
  osdkMetadata: typeof $osdkMetadata;
}

export const delegateResources: delegateResources = {
  apiName: 'delegateResources',
  type: 'action',
  unsanitizedApiName: 'delegate-resources',
  osdkMetadata: $osdkMetadata,
};
