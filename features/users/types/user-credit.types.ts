export interface UserCreditDto {
  balance: number;
  totalPurchased: number;
}

export interface AddUserCreditDto {
  userId: number;
  operation: number;
  amount: number;
}

export interface DeductUserCreditDto {
  userId: number;
  operation: number;
  amount: number;
}
