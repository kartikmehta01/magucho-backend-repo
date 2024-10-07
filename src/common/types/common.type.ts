export type KeysOfType<T, U> = {
  [K in keyof T]: T[K] extends U ? K : never;
}[keyof T];

export type ClassProperty<T> = KeysOfType<T, any>[];

export type ListItem<T extends string> = {
  value: T;
  label: string;
};

export type ValueLabelPair<T> = {
  value: string;
  label: string;
};

export interface EncryptedDataType {
  encrypted: string;
  iv: string;
  authTag: string;
  hmac: string;
}

export type PartialWithEncrypted<T> = {
  [K in keyof T]: T[K];
} & { encryptedData?: EncryptedDataType };
