import { getSessionUserId } from "@/lib/auth/session";
import { getPropertyYearRecords } from "@/lib/queries/property-monthly-summary";
import { NextResponse } from "next/server";

//params...URLから届いた動的な値をまとめたオブジェクト。フォルダが [id]/[year] のように複数あると{ id: "67", year: "2026" }
//id...その中のidという名前の値{id: "67"}
type Context = { params: Promise<{ id: string }> };

// export async function GET(req: Request, { params }: Context) {
//   const { id } = await params;
//   //JavaScript のオブジェクトを JSON という文字列にする
//   return NextResponse.json({ id });
// }

export async function GET(req:Request,{params}:Context){
    // ①ログイン中のユーザーIDを取り出し、なければ401を返す
    const userId=await getSessionUserId();
    if(!userId) return NextResponse.json({error:"ログインが必要です"},{status:401});

    const year=Number(new URL(req.url).searchParams.get("year"));
     // ② year が整数でない、または 2000〜2100 の外なら 400 を返す
    if(!Number.isInteger(year)||year<2000||2100<year){
        return NextResponse.json({error:"yearが不正です"},{status:400});
    }
    const{id}=await params;
    if(!/^\d{1,18}$/.test(id)){
        return NextResponse.json({error:"物件が見つかりません"},{status:404})
    }

    const records=await getPropertyYearRecords(userId,BigInt(id),year);
    //➀recordsがnullなら404を返す
    if(!records){
        return NextResponse.json({error:"レコードが存在しません"},{status:404})
    }

    return NextResponse.json({
        name:records.property.name,
        income:records.incomes.length,
        payment:records.payments.length,
    });
}