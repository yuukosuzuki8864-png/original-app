import { prisma } from "../prisma";

/**物件１件の１年分の収入・支出を取得する。自分の物件でなければnull */
export async function getPropertyYearRecords(userId:string,propertyId:bigint,year:number){
  // ➀物件をidとuserIdの両方で探し、変数propertyに入れる
  const property=await prisma.property.findFirst({
    //Prisma定義のidがpropertyIdと同じということ
    where:{id:propertyId,userId},
  });
  //➁propertyがなければnullを返す
  if(!property){
    return null;
  }

  //その年の1月1日をstartに入れる
  const start=new Date(Date.UTC(year,0,1));
  // ➂その年の12月31日をendに入れる
  const end=new Date(Date.UTC(year,11,31));

  const[incomes,payments]=await Promise.all([
    //➃prisma.income.findManyで収入を取る
    prisma.income.findMany({
      where:{propertyId,userId,targetMonth:{gte:start,lte:end}}
    }),
    // ➄ prisma.payment.findMany で支出を取る
    prisma.payment.findMany({
      where:{propertyId,userId,targetMonth:{gte:start,lte:end}}
    })
  ]);
  return {property,incomes,payments};
}


//取得：Prismaで収入・支出を取得
//advisor-context.ts参考

// import { connection } from "next/server";
// import { getCurrentUserId } from "../auth/session";
// import { monthRange } from "../format";

// //income と payment を userId・（propertyId・targetMonth） の範囲で取得
// export async function getPropertyMonthly(month?:string) {
//   await connection();
//   const userId = await getCurrentUserId();

//   // month は "2026-12" の形式。未指定なら今月
//   const targetDate = month ? new Date(`${month}-01T00:00:00`) : new Date();
//   const { start, end } = monthRange(targetDate);

    

//   //その月の1日～月末までの範囲
//   //(targetMonth の範囲で取得の方法確認)

//   const [monthIncomes,monthPayments]=await Promise.all([
//     prisma.income.findMany({
//         where:{userId,targetMonth:{gte:start,lte:end}},
//         include:{property:true}
//     }),
//     prisma.payment.findMany({
//         where:{userId,targetMonth:{gte:start,lte:end}},
//         include:{property:true}
//     }),
//   ]);

//   const incomeTotal=monthIncomes.reduce((s,i)=>s+i.amount,0);
//   const expenseTotal=monthPayments.reduce((s,p)=>s+p.amount,0);
  
// }
