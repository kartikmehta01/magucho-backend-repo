export enum UploadType {
  IMAGE = 'IMAGE',
  DOCUMENT = 'DOCUMENT',
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO',
}

export const ALLOWED_ASSET_TYPES = Object.keys(UploadType).map(
  (key) => UploadType[key],
) as UploadType[];
