//取得：Prismaで収入・支出を取得
//advisor-context.ts参考

import { connection } from "next/server";
import { getCurrentUserId } from "../auth/session";
import { monthRange } from "../format";
import { prisma } from "../prisma";

//income と payment を userId・（propertyId・targetMonth） の範囲で取得
export async function getPropertyMonthly(month?:string) {
  await connection();
  const userId = await getCurrentUserId();

    // month は "2026-12" の形式。未指定なら今月
    const targetDate = month ? new Date(`${month}-01T00:00:00`) : new Date();
    const { start, end } = monthRange(targetDate);

  

  //その月の1日～月末までの範囲
  //(targetMonth の範囲で取得の方法確認)

  const [monthIncomes,monthPayments]=await Promise.all([
    prisma.income.findMany({
        where:{userId,targetMonth:{gte:start,lte:end}},
        include:{property:true}
    }),
    prisma.payment.findMany({
        where:{userId,targetMonth:{gte:start,lte:end}},
        include:{property:true}
    }),
  ]);

  const incomeTotal=monthIncomes.reduce((s,i)=>s+i.amount,0);
  const expenseTotal=monthPayments.reduce((s,p)=>s+p.amount,0);
  
}
