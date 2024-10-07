export enum ReviewType {
  REVIEW = 'REVIEW',
  FEEDBACK = 'FEEDBACK',
  COMMENT = 'COMMENT',
}

export const ALLOWED_REVIEW_TYPE = Object.keys(ReviewType).map(
  (action) => ReviewType[action],
) as ReviewType[];
