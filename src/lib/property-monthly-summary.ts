//2.集計の関数を作る
//advisor-context.ts参考

import { getPropertyMonthly } from "./queries/property-monthly-summary";

export async function getPropertyMonthlySummary(){
const MonthlySummary= await getPropertyMonthly();


}


