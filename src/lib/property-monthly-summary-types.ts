// 型:APIが返すJSONの形を決める
/**１か月分の収支 */

export type MonthlyRow={
    month: string;
    // ①income,expense,balanceを書く
    income:number;
    expense:number;
    balance:number;
};

// ** GET/api/properties/{id}/monthly-summaryが返すJSON*/
export type PropertyMonthlySummary={
    propertyId:string;
  // ② propertyName・year を書く
    propertyName:string;
    year:number;
    month:MonthlyRow[];
    total:{income:number;expense:number;balance:number};
};
