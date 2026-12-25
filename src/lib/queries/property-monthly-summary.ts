//取得：Prismaで収入・支出を取得

import { connection } from "next/server";
import { getCurrentUserId } from "../auth/session";
import { monthRange } from "../format";
import { listProperties } from "./properties";
import { prisma } from "../prisma";

export async function getPropertyMonthly() {
  await connection();
  const userId = await getCurrentUserId();
  const now = new Date();
  //その月の1日～月末までの範囲
  const { start, end } = monthRange(now);
  const [monthIncomes,monthPayments]=await Promise.all([listProperties(),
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

  console.log({ start, end });
  console.log(`今月は${now.getMonth() + 1}月`);
}
