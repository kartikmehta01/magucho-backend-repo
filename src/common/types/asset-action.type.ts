export enum AssetActionType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

export const ALLOWED_ASSET_ACTION_TYPE = Object.keys(AssetActionType).map(
  (action) => AssetActionType[action],
) as AssetActionType[];
